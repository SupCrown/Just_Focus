import { CoachExport, CoachPlan } from './formats';

// Celui qui lit mes semaines et prépare la suivante.
// On peut lui parler par fichiers, ou le brancher directement avec une clé API.
// Le reste de l'app s'en fiche : elle connaît seulement ces deux fonctions.
export interface CoachProvider {
  // weekId = la date du lundi, "AAAA-MM-JJ"
  exportWeek(weekId: string): Promise<CoachExport>;
  importPlan(input: unknown): Promise<CoachPlan>;
}

// ---------- Ce que le coach a le droit de voir ----------

export type Acces =
  | 'profil'
  | 'programme'
  | 'seances'
  | 'commentaires'
  | 'douleurs'
  | 'repas'
  | 'poids'
  | 'checkins'
  | 'suivi'
  | 'sante'
  | 'badges';

export const ACCES: { cle: Acces; nom: string }[] = [
  { cle: 'profil', nom: 'Mon profil et mon but' },
  { cle: 'programme', nom: 'Mon programme et mes calories cibles' },
  { cle: 'seances', nom: 'Mes séances et mes charges' },
  { cle: 'commentaires', nom: 'Mes notes sur les exos et mes ressentis' },
  { cle: 'douleurs', nom: 'Mes douleurs' },
  { cle: 'repas', nom: 'Mes repas' },
  { cle: 'poids', nom: 'Mon poids et mon tour de taille' },
  { cle: 'checkins', nom: 'Mon sommeil, mon énergie et mon moral' },
  { cle: 'suivi', nom: 'Eau, pas, créatine, cardio' },
  { cle: 'sante', nom: 'Ce que mesure ma montre (cœur, calories dépensées...)' },
  { cle: 'badges', nom: 'Mes badges et mes quêtes' },
];

// Au départ, le minimum pour être utile. Le reste, c'est à moi de décider de le raconter.
export const ACCES_DE_BASE: Acces[] = ['profil', 'programme', 'seances'];

export type Modele = {
  id: string;
  nom: string;
  // Certains vieux modèles ne savent pas régler leur effort, et ils se vexent si on demande
  effort: boolean;
  // false = il ne connaît que "doucement" ou "à fond", rien entre les deux. Je connais des gens comme ça.
  effortMoyen?: boolean;
  // Une estimation, seulement pour ceux d'OpenRouter
  prix?: string;
};

export type ReglagesCoach = {
  modele: Modele;
  acces: Acces[];
};

// Un message de la discussion de la semaine
export type MessageCoach = {
  id: number;
  role: 'moi' | 'coach';
  texte: string;
  // Rempli si le coach a changé quelque chose avec ce message
  changements: string;
  annule: number;
};
