import { dateEnTexte } from './dates';

// Tout ce que la montre sait sur moi. C'est beaucoup. Elle, au moins, elle écoute.

export type CleSante =
  | 'pas'
  | 'sommeil'
  | 'calories'
  | 'coeur'
  | 'actives'
  | 'distance'
  | 'etages'
  | 'sport'
  | 'profond'
  | 'paradoxal'
  | 'repos'
  | 'coeurMin'
  | 'coeurMax'
  | 'vfc'
  | 'oxygene'
  | 'respiration'
  | 'temperature'
  | 'tensionHaute'
  | 'tensionBasse'
  | 'vo2max';

export type Constante = {
  cle: CleSante;
  nom: string;
  unite: string;
  icone: string;
  // Un chiffre après la virgule
  precis?: boolean;
};

// Les quatre premières sont affichées en gros, les autres quand on déplie
export const CONSTANTES: Constante[] = [
  { cle: 'pas', nom: 'Pas', unite: '', icone: 'shoe-print' },
  { cle: 'sommeil', nom: 'Sommeil', unite: 'h', icone: 'sleep', precis: true },
  { cle: 'calories', nom: 'Dépensé', unite: 'kcal', icone: 'fire' },
  { cle: 'coeur', nom: 'Cœur moyen', unite: 'bpm', icone: 'heart-pulse' },
  { cle: 'actives', nom: 'Dépensé en bougeant', unite: 'kcal', icone: 'run-fast' },
  { cle: 'distance', nom: 'Distance', unite: 'km', icone: 'map-marker-distance', precis: true },
  { cle: 'etages', nom: 'Étages montés', unite: '', icone: 'stairs' },
  { cle: 'sport', nom: 'Sport vu par la montre', unite: 'min', icone: 'dumbbell' },
  { cle: 'profond', nom: 'Sommeil profond', unite: 'h', icone: 'sleep', precis: true },
  { cle: 'paradoxal', nom: 'Sommeil paradoxal', unite: 'h', icone: 'sleep', precis: true },
  { cle: 'repos', nom: 'Cœur au repos', unite: 'bpm', icone: 'heart' },
  { cle: 'coeurMin', nom: 'Cœur, le plus bas', unite: 'bpm', icone: 'heart-pulse' },
  { cle: 'coeurMax', nom: 'Cœur, le plus haut', unite: 'bpm', icone: 'heart-pulse' },
  { cle: 'vfc', nom: 'Variabilité du cœur', unite: 'ms', icone: 'heart-pulse' },
  { cle: 'oxygene', nom: 'Oxygène dans le sang', unite: '%', icone: 'water-percent', precis: true },
  { cle: 'respiration', nom: 'Respirations par minute', unite: '', icone: 'lungs', precis: true },
  { cle: 'temperature', nom: 'Température', unite: '°C', icone: 'thermometer', precis: true },
  { cle: 'tensionHaute', nom: 'Tension, chiffre haut', unite: 'mmHg', icone: 'heart' },
  { cle: 'tensionBasse', nom: 'Tension, chiffre bas', unite: 'mmHg', icone: 'heart' },
  { cle: 'vo2max', nom: 'VO2 max', unite: 'ml/kg/min', icone: 'lungs', precis: true },
];

export const EN_GROS = 4;

// Les constantes d'une journée. Celles que la montre n'a pas données ne sont pas dedans.
export type Mesures = Partial<Record<CleSante, number>>;

// Arrondit, et jette les zéros : un cœur à 0 bpm, c'est une montre posée sur la table. J'espère.
export function nettoyer(brutes: Mesures): Mesures {
  const propres: Mesures = {};
  for (const { cle, precis } of CONSTANTES) {
    const valeur = brutes[cle];
    if (valeur === undefined || !(valeur > 0)) continue;
    propres[cle] = precis ? Math.round(valeur * 10) / 10 : Math.round(valeur);
  }
  return propres;
}

export function moyenneSimple(valeurs: number[]): number {
  return valeurs.length === 0 ? 0 : valeurs.reduce((a, b) => a + b, 0) / valeurs.length;
}

// ---------- Les nuits ----------

export type Etape = { type: number; debut: string; fin: string };
// L'appli qui raconte la nuit, et ce qu'elle en dit
export type Nuit = { appli: string; debut: string; fin: string; etapes: Etape[] };

// Les numéros de Health Connect
const REVEILLE = [1, 3, 7]; // éveillé, carrément debout, ou en train de fixer le plafond
const PROFOND = [5];
const PARADOXAL = [6];

const heures = (debut: string, fin: string) => (Date.parse(fin) - Date.parse(debut)) / 3_600_000;

function compterEtapes(nuits: Nuit[], types: number[]): number {
  return nuits
    .flatMap((nuit) => nuit.etapes)
    .filter((etape) => types.includes(etape.type))
    .reduce((total, etape) => total + heures(etape.debut, etape.fin), 0);
}

// Une nuit compte pour le jour où on se réveille, même si le réveil était à 14 h.
export function compterSommeil(nuits: Nuit[], date: string): Mesures {
  const duJour = nuits.filter((nuit) => dateEnTexte(new Date(nuit.fin)) === date);
  let meilleur: Mesures = {};

  // Si deux applis racontent la même nuit, on garde celle qui en a vu le plus.
  // Les additionner donnerait 16 h de sommeil. J'aimerais bien.
  for (const appli of new Set(duJour.map((nuit) => nuit.appli))) {
    const siennes = duJour.filter((nuit) => nuit.appli === appli);
    const auLit = siennes.reduce((total, nuit) => total + heures(nuit.debut, nuit.fin), 0);
    const sommeil = auLit - compterEtapes(siennes, REVEILLE);

    if (sommeil > (meilleur.sommeil ?? 0)) {
      meilleur = {
        sommeil,
        profond: compterEtapes(siennes, PROFOND),
        paradoxal: compterEtapes(siennes, PARADOXAL),
      };
    }
  }
  return meilleur;
}

// ---------- Pour l'affichage ----------

// "14:32", ou "23/12 à 14:32" si c'était un autre jour
export function ecrireMoment(moment: number, aujourdhui: string): string {
  const quand = new Date(moment);
  const heure = `${quand.getHours()}:${String(quand.getMinutes()).padStart(2, '0')}`;
  const date = dateEnTexte(quand);
  return date === aujourdhui ? heure : `${date.slice(8)}/${date.slice(5, 7)} à ${heure}`;
}
