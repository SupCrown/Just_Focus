import { CoachExport, CoachPlan } from './formats';

// Celui qui lit mes semaines et prépare la suivante.
// Aujourd'hui on lui parle par fichiers. Un jour, peut-être, par API.
// Le reste de l'app s'en fiche : elle connaît seulement ces deux fonctions.
export interface CoachProvider {
  // weekId = la date du lundi, "AAAA-MM-JJ"
  exportWeek(weekId: string): Promise<CoachExport>;
  importPlan(input: unknown): Promise<CoachPlan>;
}
