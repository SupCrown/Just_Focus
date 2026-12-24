import Anthropic from '@anthropic-ai/sdk';
import { betaZodTool } from '@anthropic-ai/sdk/helpers/beta/zod';
import { SQLiteDatabase } from 'expo-sqlite';
import { z } from 'zod';

import { MessageCoach, Modele, ReglagesCoach } from '../../domain/coach';
import { ajouterJours, lundiDe } from '../../domain/dates';
import { garderLesBons, ModeleOpenRouter, REPONSE_MAX } from '../../domain/modelesDuCoach';
import { changerObjectifs, changerSeance, formatObjectifs, formatSeance } from './changements';
import { estOpenRouter } from './cle';
import { CONSIGNES_DU_CHAT, CONSIGNES_DU_SOIR } from './consignes';
import { raconterMaVie, raconterPeriode } from './contexte';
import { FileCoachProvider } from './FileCoachProvider';

// OpenRouter parle la même langue que l'API d'Anthropic. Il n'y a que l'adresse qui change.
const ADRESSE_OPENROUTER = 'https://openrouter.ai/api';
// Le nombre d'allers-retours avec ses outils avant qu'on lui dise stop
const MAX_ALLERS_RETOURS = 6;
// Certains modèles prennent leur temps. Ceux qui dépassent, on les laisse à leur méditation.
const DEUX_MINUTES = 120_000;

export type Reponse = { texte: string; changements: string[] };

// Le coach branché. Il sait faire la même chose que celui des fichiers, plus : parler.
export class ApiCoachProvider extends FileCoachProvider {
  reglages: ReglagesCoach;
  client: Anthropic;

  constructor(db: SQLiteDatabase, cle: string, reglages: ReglagesCoach) {
    super(db);
    this.reglages = reglages;
    this.client = brancher(cle);
  }

  // Le message de fin de journée. Pas d'outils ici : il parle, il ne touche à rien.
  async ecrireMotDuSoir(date: string): Promise<string> {
    const reponse = await this.client.messages.create({
      model: this.reglages.modele.id,
      max_tokens: REPONSE_MAX,
      ...this.effort('low'),
      system: CONSIGNES_DU_SOIR,
      messages: [
        {
          role: 'user',
          content: `Mes données :\n${await raconterMaVie(this.db, date, this.reglages.acces)}\n\nÉcris le mot du soir pour le ${date}.`,
        },
      ],
    });
    return lireTexte(reponse.content, reponse.stop_reason);
  }

  // Une question, une réponse. L'historique est celui de la semaine en cours.
  async discuter(date: string, historique: MessageCoach[], question: string): Promise<Reponse> {
    const changements: string[] = [];
    const { acces, modele } = this.reglages;

    // Note ce qui a changé pour l'afficher sous la réponse
    const noter = async (travail: Promise<string>) => {
      const phrase = await travail;
      changements.push(phrase);
      return `C'est fait : ${phrase}`;
    };

    const seance = betaZodTool({
      name: 'changer_seance',
      description:
        'Remplace toute la séance d’un jour de la semaine dans le programme. À utiliser seulement si la personne a expliqué que son programme ne lui convient pas.',
      inputSchema: formatSeance,
      run: (demande) => noter(changerSeance(this.db, date, demande)),
    });
    const objectifs = betaZodTool({
      name: 'changer_objectifs',
      description:
        'Change les calories et les protéines à viser chaque jour. À utiliser seulement si la personne a expliqué que ses objectifs ne lui conviennent pas.',
      inputSchema: formatObjectifs,
      run: (demande) => noter(changerObjectifs(this.db, date, demande)),
    });
    const relire = betaZodTool({
      name: 'relire_une_semaine',
      description:
        'Donne le détail d’une ancienne semaine (seulement ce que la personne a accepté de partager).',
      inputSchema: z.object({
        lundi: z.iso.date().describe('Le lundi de la semaine, AAAA-MM-JJ'),
      }),
      run: async ({ lundi }) => {
        const debut = lundiDe(lundi);
        const semaine = await raconterPeriode(this.db, debut, ajouterJours(debut, 6), acces);
        return JSON.stringify(semaine);
      },
    });

    try {
      const final = await this.client.beta.messages.toolRunner({
        model: modele.id,
        max_tokens: REPONSE_MAX,
        max_iterations: MAX_ALLERS_RETOURS,
        // On renvoie toute la conversation à chaque fois, rien n'est gardé de leur côté pour ça
        thread: false,
        ...this.effort('medium'),
        system: [
          // Cette partie ne change jamais : elle est mise en cache, donc moins chère
          { type: 'text', text: CONSIGNES_DU_CHAT, cache_control: { type: 'ephemeral' } },
          { type: 'text', text: `Données :\n${await raconterMaVie(this.db, date, acces)}` },
        ],
        // Pas le droit de voir le programme = pas le droit d'y toucher
        tools: acces.includes('programme') ? [relire, seance, objectifs] : [relire],
        messages: [
          ...historique.map((m) => ({
            role: m.role === 'moi' ? ('user' as const) : ('assistant' as const),
            content: m.texte,
          })),
          { role: 'user' as const, content: question },
        ],
      });

      return { texte: lireTexte(final.content, final.stop_reason), changements };
    } catch (erreur) {
      // Coupé en plein milieu alors qu'il avait déjà changé un truc : il faut que ça se voie,
      // sinon je découvre ma nouvelle séance de jambes le matin même
      if (changements.length === 0) throw erreur;
      return { texte: 'J’ai fait le changement, mais j’ai été coupé avant de finir.', changements };
    }
  }

  private effort(niveau: 'low' | 'medium') {
    const { effort, effortMoyen = true } = this.reglages.modele;
    if (!effort) return {};
    return { output_config: { effort: effortMoyen ? niveau : ('low' as const) } };
  }
}

function brancher(cle: string): Anthropic {
  return new Anthropic({
    apiKey: cle,
    // null = l'adresse habituelle
    baseURL: estOpenRouter(cle) ? ADRESSE_OPENROUTER : null,
    timeout: DEUX_MINUTES,
    maxRetries: 1,
  });
}

// La liste des modèles à laquelle cette clé a droit. Sert aussi à vérifier que la clé marche.
export async function listerModeles(cle: string): Promise<Modele[]> {
  const client = brancher(cle);
  if (estOpenRouter(cle)) {
    const { data } = await client.get<{ data: ModeleOpenRouter[] }>('/v1/models/user', {
      query: { sort: 'most-popular' },
    });
    return garderLesBons(data);
  }

  const modeles: Modele[] = [];
  for await (const m of client.models.list()) {
    modeles.push({
      id: m.id,
      nom: m.display_name,
      effort: m.capabilities?.effort?.low?.supported === true,
    });
  }
  return modeles;
}

function lireTexte(blocs: { type: string; text?: string }[], arret: string | null): string {
  if (arret === 'refusal') throw new Error('Le coach a refusé de répondre à ça.');

  const texte = blocs
    .filter((bloc) => bloc.type === 'text')
    .map((bloc) => bloc.text)
    .join('\n')
    .trim();
  if (texte === '') throw new Error('Le coach n’a rien répondu. Réessaie.');
  return texte;
}

// Les erreurs de l'API, traduites en humain
export function expliquerErreur(erreur: unknown): string {
  if (erreur instanceof Anthropic.AuthenticationError) {
    return 'La clé API est refusée. Vérifie-la dans les réglages.';
  }
  if (erreur instanceof Anthropic.PermissionDeniedError) {
    return 'Cette clé n’a pas le droit d’utiliser ce modèle, ou sa limite de dépense est atteinte.';
  }
  if (erreur instanceof Anthropic.NotFoundError) {
    return 'Ce modèle n’est pas disponible avec ta clé. Choisis-en un autre dans les réglages.';
  }
  if (erreur instanceof Anthropic.RateLimitError) {
    return 'Trop de demandes. Attends une minute (les modèles gratuits ont aussi une limite par jour).';
  }
  // Ces deux-là doivent rester dans cet ordre et avant APIError : chacune fait partie de la suivante
  if (erreur instanceof Anthropic.APIConnectionTimeoutError) {
    return 'Le modèle met trop de temps à répondre. Réessaie, ou choisis-en un plus rapide.';
  }
  if (erreur instanceof Anthropic.APIConnectionError) {
    return 'Pas de connexion. Le coach a besoin d’internet, lui.';
  }
  if (erreur instanceof Anthropic.APIError && erreur.status === 402) {
    return 'Plus assez de crédit sur ton compte. Recharge-le, ou prends un modèle moins cher.';
  }
  if (erreur instanceof Anthropic.APIError) {
    return `L’API a répondu : ${erreur.message}`;
  }
  // Une réponse tellement bizarre que mon code s'est pris les pieds dedans
  if (erreur instanceof TypeError) {
    return 'Le modèle a répondu n’importe quoi. Réessaie, ou choisis-en un autre dans les réglages.';
  }
  return erreur instanceof Error ? erreur.message : String(erreur);
}
