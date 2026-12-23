import { trouverExo } from './catalogue';
import { ExercicePrevu } from './formats';
import { augmentation, chargeHabituelle, Serie } from './progression';

// Le cerveau de la séance. Il regarde ce que je viens de faire et choisit la suite.
// J'ai lu pas mal d'études pour ça. En résumé : la forme des séries compte peu,
// ce qui marche c'est de finir près de l'échec, avec une charge adaptée au jour.
// Tout ça pour me dire "force bien et ne triche pas". Merci la science.

// Combien de reps à chaque série :
// "6/6/9" = écrit série par série
// "6-8"   = 6 partout et 8 sur la dernière
// "12"    = 12 partout et 2 de plus sur la dernière, celle où on se donne
export function repsParSerie(reps: string, series: number): number[] {
  if (reps.includes('/')) {
    const liste = reps.split('/').map(Number);
    return Array.from({ length: series }, (_, i) => liste[Math.min(i, liste.length - 1)]);
  }

  const [bas, haut] = reps.split('-').map(Number);
  const derniere = haut ?? bas + 2;
  return Array.from({ length: series }, (_, i) => (i > 0 && i === series - 1 ? derniere : bas));
}

// Les haltères vont de 2 en 2, le reste de 2,5 en 2,5
function pasDeCharge(nomExo: string): number {
  return trouverExo(nomExo)?.materiel === 'haltères' ? 2 : 2.5;
}

export function arrondir(kg: number, nomExo: string): number {
  const pas = pasDeCharge(nomExo);
  return Math.max(0, Math.round(kg / pas) * pas);
}

// Si je fais "reps" avec "kg", combien mettre pour faire "voulues" ?
// C'est la formule d'Epley : une rep de plus = environ 3 % de charge en moins.
function convertir(kg: number, reps: number, voulues: number): number {
  return (kg * (30 + reps)) / (30 + voulues);
}

export type Suite = {
  kg: number | null;
  reps: number;
  // Pourquoi la charge a changé. Vide si tout se passe comme prévu.
  raison: string;
};

// À une rep près, c'est réussi. Au-delà, la charge n'était pas la bonne.
const TOLERANCE = 1;
// Jamais plus de 20 % d'un coup, même si je viens de découvrir que je suis Hulk
const HAUSSE_MAX = 1.2;

export function serieSuivante(
  nomExo: string,
  cibles: number[],
  faites: Serie[],
  kgDeDepart: number | null
): Suite {
  const numero = faites.length;
  const reps = cibles[Math.min(numero, cibles.length - 1)];

  if (numero === 0) {
    // Une traction, c'est 0 kg sur la barre. Enfin, 0 kg en plus de moi.
    const auPoidsDuCorps = trouverExo(nomExo)?.materiel === 'corps';
    return { kg: kgDeDepart ?? (auPoidsDuCorps ? 0 : null), reps, raison: '' };
  }

  const derniere = faites[numero - 1];
  const cible = cibles[Math.min(numero - 1, cibles.length - 1)];
  const ecart = derniere.reps - cible;

  // Ce qu'on mettrait si la série d'avant était pile dans la cible
  const commePrevu = arrondir(convertir(derniere.kg, cible, reps), nomExo);
  // Au poids du corps il n'y a rien à monter ni à baisser
  if (derniere.kg === 0 || Math.abs(ecart) <= TOLERANCE) {
    return { kg: commePrevu, reps, raison: '' };
  }

  const pas = pasDeCharge(nomExo);
  const ajuste = arrondir(convertir(derniere.kg, derniere.reps, reps), nomExo);

  if (ecart > 0) {
    const plafond = arrondir(derniere.kg * HAUSSE_MAX, nomExo);
    const kg = Math.max(commePrevu + pas, Math.min(ajuste, plafond));
    return { kg, reps, raison: `${ecart} reps de plus que prévu : on monte.` };
  }

  const kg = Math.max(0, Math.min(commePrevu - pas, ajuste));
  return { kg, reps, raison: `Il manquait ${-ecart} reps : on allège.` };
}

// reps et sets = ce qui était demandé ce jour-là, pas ce qui est demandé aujourd'hui
export type DerniereFois = { date: string; reps: string; sets: number; series: Serie[] };

// La charge pour commencer la prochaine séance, d'après la dernière fois
export function chargeSuivante(
  exo: Pick<ExercicePrevu, 'name' | 'sets' | 'reps'>,
  derniere: DerniereFois
): number {
  // Chaque séance est jugée avec SES objectifs. Sinon un mardi réussi devenait un samedi raté.
  const ciblesDAlors = repsParSerie(derniere.reps, derniere.sets);
  const cibleDe = (i: number) => ciblesDAlors[Math.min(i, ciblesDAlors.length - 1)];
  const [premiereCible] = repsParSerie(exo.reps, exo.sets);
  const ecarts = derniere.series.map((s, i) => s.reps - cibleDe(i));

  // Chaque série ramenée à la première d'aujourd'hui, puis on prend la charge la plus fréquente
  const kg = chargeHabituelle(
    derniere.series.map((s, i) => ({
      kg: arrondir(convertir(s.kg, cibleDe(i), premiereCible), exo.name),
      reps: s.reps,
    }))
  );

  // Au poids du corps, on progresse en reps, pas en kilos
  if (kg === 0) return 0;

  const toutReussi = derniere.series.length >= derniere.sets && ecarts.every((e) => e >= 0);
  if (toutReussi) return kg + augmentation(exo.name);

  const moyenne = ecarts.reduce((total, e) => total + e, 0) / ecarts.length;
  return moyenne <= -2 ? Math.max(0, kg - pasDeCharge(exo.name)) : kg;
}

// Qui décide de la charge du jour ?
// - un nouveau plan qui donne une charge : c'est lui, pour la première séance
// - sinon c'est moi, enfin ce que j'ai fait la dernière fois
// - et si je n'ai jamais fait l'exo : à caler (null)
export function chargeDuJour(
  exo: ExercicePrevu,
  debutDuPlan: string,
  derniere: DerniereFois | null
): number | null {
  if (!derniere) return exo.kg;
  if (exo.kg !== null && derniere.date < debutDuPlan) return exo.kg;
  return chargeSuivante(exo, derniere);
}
