import { Modele } from './coach';
import { ecrireQuantite } from './textes';

// OpenRouter donne accès à des centaines de modèles avec une seule clé.
// Il en propose tellement que choisir un cerveau prend plus de temps que choisir un film.

// Ce qu'il raconte sur chacun (seulement les morceaux qui me servent)
export type ModeleOpenRouter = {
  id: string;
  name: string;
  endpoints?: string[] | null;
  supported_parameters?: string[] | null;
  top_provider?: { max_completion_tokens?: number | null } | null;
  // En dollars par token, écrits en texte. -1 = ça dépend.
  pricing: { prompt: string; completion: string };
  reasoning?: { supported_efforts?: string[] | null } | null;
};

const NOTRE_FORMAT = '/api/v1/messages';
// En dessous, une réponse longue serait coupée au milieu d'une phrase
export const REPONSE_MAX = 16000;

// Garde les modèles capables de faire le coach : ils parlent notre format et savent se servir d'outils
export function garderLesBons(liste: ModeleOpenRouter[]): Modele[] {
  return liste
    .filter(
      (m) =>
        // Les "~" sont des doublons qui pointent vers le dernier modèle d'une marque
        !m.id.startsWith('~') &&
        (m.endpoints ?? [NOTRE_FORMAT]).includes(NOTRE_FORMAT) &&
        (m.supported_parameters ?? []).includes('tools') &&
        (m.top_provider?.max_completion_tokens ?? REPONSE_MAX) >= REPONSE_MAX
    )
    .map((m) => {
      const efforts = m.reasoning?.supported_efforts ?? [];
      return {
        id: m.id,
        nom: m.name,
        effort: efforts.includes('low'),
        effortMoyen: efforts.includes('medium'),
        prix: estimerPrix(Number(m.pricing.prompt), Number(m.pricing.completion)),
      };
    });
}

// Un message au coach, à la louche : tout ce qu'il relit avant de parler, puis sa réponse
const TOKENS_LUS = 8000;
const TOKENS_ECRITS = 1000;

export function estimerPrix(lire: number, ecrire: number): string {
  if (lire < 0 || ecrire < 0) return 'prix variable';
  if (lire === 0 && ecrire === 0) return 'gratuit';

  const centMessages = 100 * (lire * TOKENS_LUS + ecrire * TOKENS_ECRITS);
  if (centMessages < 0.1) return 'moins de 0,1 $ les 100 messages';
  return `environ ${ecrireQuantite(centMessages)} $ les 100 messages`;
}

// "gemma gratuit" -> tous les modèles qui ont ces deux mots quelque part
export function chercherModeles(modeles: Modele[], recherche: string): Modele[] {
  const mots = recherche.toLowerCase().split(/\s+/);
  return modeles.filter((m) => {
    const fiche = `${m.nom} ${m.id} ${m.prix ?? ''}`.toLowerCase();
    return mots.every((mot) => fiche.includes(mot));
  });
}
