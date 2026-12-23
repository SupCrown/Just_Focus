import { ajouterJours, Jour, JOURS } from './dates';
import { CoachPlan, estUnJourDeRepos } from './formats';
import { queteDuJour } from './quetes';

export type CleRappel =
  | 'gourde1'
  | 'gourde2'
  | 'gourde3'
  | 'collation'
  | 'salle'
  | 'soir'
  | 'demain'
  | 'quete';

export type Rappel = { actif: boolean; heure: number; minute: number };
export type Rappels = Record<CleRappel, Rappel>;

export const RAPPELS_DE_BASE: Rappels = {
  gourde1: { actif: true, heure: 10, minute: 30 },
  gourde2: { actif: true, heure: 12, minute: 30 },
  gourde3: { actif: true, heure: 15, minute: 0 },
  collation: { actif: true, heure: 16, minute: 0 },
  salle: { actif: true, heure: 17, minute: 15 },
  soir: { actif: true, heure: 21, minute: 30 },
  demain: { actif: true, heure: 22, minute: 0 },
  quete: { actif: true, heure: 12, minute: 0 },
};

export const NOMS_DES_RAPPELS: Record<CleRappel, string> = {
  gourde1: 'Gourde 1',
  gourde2: 'Gourde 2',
  gourde3: 'Gourde 3',
  collation: 'Collation',
  salle: 'Salle (jours de séance)',
  soir: 'Créatine et check-in',
  demain: 'Préparer demain',
  quete: 'Quête surprise',
};

// Le téléphone ne sait pas si j'ai bu. Les rappels de gourde sont donc programmés
// jour par jour, et retirés dès que la gourde est cochée.
const JOURS_D_AVANCE = 14;

// Une notification à programmer. "quand" dit si elle revient tous les jours,
// toutes les semaines, ou une seule fois.
export type Notif = {
  id: string;
  texte: string;
  heure: number;
  minute: number;
  quand: { chaque: 'jour' } | { chaque: 'semaine'; jour: Jour } | { date: string };
};

// Un téléphone qui me rappelle de boire de l'eau. Voilà où on en est, en tant qu'espèce.
export function prevoirNotifs(
  rappels: Rappels,
  plan: CoachPlan | null,
  date: string,
  gourdesBues: number
): Notif[] {
  const notifs: Notif[] = [];

  function tousLesJours(cle: CleRappel, texte: string) {
    const { actif, heure, minute } = rappels[cle];
    if (actif) notifs.push({ id: cle, texte, heure, minute, quand: { chaque: 'jour' } });
  }

  tousLesJours('collation', 'Collation : skyr + fruit');
  tousLesJours('soir', 'Créatine + check-in du soir');
  tousLesJours('demain', 'Prépare ton petit-déj et ta boîte de demain');

  if (rappels.salle.actif && plan) {
    const { heure, minute } = rappels.salle;
    for (const jour of plan.days) {
      if (estUnJourDeRepos(jour)) continue;
      notifs.push({
        id: `salle-${jour.weekday}`,
        texte: `Salle : ${jour.session}`,
        heure,
        minute,
        quand: { chaque: 'semaine', jour: jour.weekday },
      });
    }
  }

  if (rappels.quete.actif) {
    const { heure, minute } = rappels.quete;
    for (let i = 0; i < JOURS_D_AVANCE; i++) {
      const jour = ajouterJours(date, i);
      // Pas de titre dans la notif : c'est une surprise, il faut ouvrir l'app
      if (queteDuJour(jour)) {
        const texte = 'Une quête surprise vient d’apparaître !';
        notifs.push({ id: `quete-${jour}`, texte, heure, minute, quand: { date: jour } });
      }
    }
  }

  for (const numero of [1, 2, 3] as const) {
    const { actif, heure, minute } = rappels[`gourde${numero}`];
    if (!actif) continue;

    for (let i = 0; i < JOURS_D_AVANCE; i++) {
      const dejaBue = i === 0 && gourdesBues >= numero;
      if (dejaBue) continue;

      const jour = ajouterJours(date, i);
      notifs.push({
        id: `gourde${numero}-${jour}`,
        texte: `Gourde ${numero} : elle est vide ?`,
        heure,
        minute,
        quand: { date: jour },
      });
    }
  }

  return notifs;
}

// Pour Expo, dimanche = 1 et lundi = 2. Pour JavaScript, dimanche = 0. Pour moi, dimanche = dodo.
export function numeroDuJour(jour: Jour): number {
  return ((JOURS.indexOf(jour) + 1) % 7) + 1;
}

// Avance ou recule l'heure, en faisant le tour à minuit
export function decalerHeure(rappel: Rappel, minutes: number): Rappel {
  const UNE_JOURNEE = 24 * 60;
  const total = (rappel.heure * 60 + rappel.minute + minutes + UNE_JOURNEE) % UNE_JOURNEE;
  return { ...rappel, heure: Math.floor(total / 60), minute: total % 60 };
}

// "16h00"
export function ecrireHeure({ heure, minute }: Rappel): string {
  return `${heure}h${String(minute).padStart(2, '0')}`;
}
