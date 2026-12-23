import Anthropic from '@anthropic-ai/sdk';
import { betaZodTool } from '@anthropic-ai/sdk/helpers/beta/zod';
import { SQLiteDatabase } from 'expo-sqlite';
import { z } from 'zod';

import { MessageCoach, Modele, ReglagesCoach } from '../../domain/coach';
import { ajouterJours, lundiDe } from '../../domain/dates';
import { changerObjectifs, changerSeance, formatObjectifs, formatSeance } from './changements';
import { CONSIGNES_DU_CHAT, CONSIGNES_DU_SOIR } from './consignes';
import { raconterMaVie, raconterPeriode } from './contexte';
import { FileCoachProvider } from './FileCoachProvider';

const MAX_TOKENS = 16000;
// Le nombre d'allers-retours avec ses outils avant qu'on lui dise stop
const MAX_ALLERS_RETOURS = 6;
const UNE_MINUTE_ET_DEMIE = 90_000;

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
      max_tokens: MAX_TOKENS,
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
        max_tokens: MAX_TOKENS,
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
    return this.reglages.modele.effort ? { output_config: { effort: niveau } } : {};
  }
}

function brancher(cle: string): Anthropic {
  return new Anthropic({ apiKey: cle, timeout: UNE_MINUTE_ET_DEMIE, maxRetries: 1 });
}

// La liste des modèles à laquelle cette clé a droit. Sert aussi à vérifier que la clé marche.
export async function listerModeles(cle: string): Promise<Modele[]> {
  const modeles: Modele[] = [];
  for await (const m of brancher(cle).models.list()) {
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
    return 'Cette clé n’a pas le droit d’utiliser ce modèle.';
  }
  if (erreur instanceof Anthropic.NotFoundError) {
    return 'Ce modèle n’existe plus. Choisis-en un autre dans les réglages.';
  }
  if (erreur instanceof Anthropic.RateLimitError) {
    return 'Trop de demandes d’un coup. Attends une minute.';
  }
  // Celle-ci doit rester avant APIError, elle en fait partie
  if (erreur instanceof Anthropic.APIConnectionError) {
    return 'Pas de connexion. Le coach a besoin d’internet, lui.';
  }
  if (erreur instanceof Anthropic.APIError) {
    return `L’API a répondu : ${erreur.message}`;
  }
  return erreur instanceof Error ? erreur.message : String(erreur);
}
