import { CoachProvider } from '../../domain/coach';
import { CoachExport, CoachPlan } from '../../domain/formats';

// Vide pour l'instant, c'est normal. Un jour : envoyer l'export à une API et recevoir le plan.
// Si une clé API arrive ici, elle ira dans expo-secure-store. JAMAIS dans le code.
// (Je me connais, alors je l'écris en majuscules.)
export class ApiCoachProvider implements CoachProvider {
  async exportWeek(): Promise<CoachExport> {
    throw new Error("Le mode API n'existe pas encore.");
  }

  async importPlan(): Promise<CoachPlan> {
    throw new Error("Le mode API n'existe pas encore.");
  }
}
