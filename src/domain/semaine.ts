import { Bilan } from './bouffe';
import { checkInFait, JourResume, remplissage } from './jours';

// Une semaine entière, réduite à ce qui tient dans quatre cases
export type SemaineResumee = {
  seances: number;
  series: number;
  tonnage: number;
  records: number;
  gourdes: number;
  checkIns: number;
  // Les moyennes ne comptent que les jours remplis. null = rien de noté.
  kcal: number | null;
  proteines: number | null;
  sommeil: number | null;
  energie: number | null;
  moral: number | null;
  // La moyenne des journées, de 0 à 100
  remplie: number;
};

export function moyenneDe(valeurs: (number | null)[]): number | null {
  const gardees = valeurs.filter((v) => v !== null);
  if (gardees.length === 0) return null;
  return gardees.reduce((total, v) => total + v, 0) / gardees.length;
}

export function resumerSemaine(jours: JourResume[], objectif: Bilan): SemaineResumee {
  const somme = (lire: (jour: JourResume) => number) =>
    jours.reduce((total, jour) => total + lire(jour), 0);
  // Un jour sans repas noté, c'est un oubli. Personne ne mange 0 kcal, surtout pas moi.
  const joursManges = jours.filter((jour) => jour.kcal > 0);

  return {
    seances: jours.filter((jour) => jour.seance).length,
    series: somme((jour) => jour.series),
    tonnage: somme((jour) => jour.tonnage),
    records: somme((jour) => jour.records),
    gourdes: somme((jour) => jour.gourdes),
    checkIns: jours.filter(checkInFait).length,
    kcal: moyenneDe(joursManges.map((jour) => jour.kcal)),
    proteines: moyenneDe(joursManges.map((jour) => jour.proteines)),
    sommeil: moyenneDe(jours.map((jour) => jour.sommeil)),
    energie: moyenneDe(jours.map((jour) => jour.energie)),
    moral: moyenneDe(jours.map((jour) => jour.moral)),
    remplie: Math.round(moyenneDe(jours.map((jour) => remplissage(jour, objectif))) ?? 0),
  };
}
