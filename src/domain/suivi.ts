import { ajouterJours, joursEntre } from './dates';

// Une valeur un certain jour : un poids, une nuit de sommeil, une meilleure série...
export type Point = { date: string; valeur: number };

// Moyenne des valeurs entre deux dates (incluses), ou null s'il n'y en a aucune
export function moyenne(points: Point[], du: string, au: string): number | null {
  const gardes = points.filter((p) => p.date >= du && p.date <= au);
  if (gardes.length === 0) return null;
  return gardes.reduce((somme, p) => somme + p.valeur, 0) / gardes.length;
}

// Le poids bouge de 2 kg selon l'heure, le sel et l'humeur de la balance.
// La moyenne sur 7 jours, elle, ne ment pas. C'est bien le problème.
export function moyenneSur7Jours(points: Point[], date: string): number | null {
  return moyenne(points, ajouterJours(date, -6), date);
}

// Différence entre les 7 derniers jours et les 7 d'avant
export function tendanceDeLaSemaine(points: Point[], date: string): number | null {
  const maintenant = moyenneSur7Jours(points, date);
  const avant = moyenneSur7Jours(points, ajouterJours(date, -7));
  return maintenant === null || avant === null ? null : maintenant - avant;
}

export type Bornes = { min: number; max: number };

// Le bas et le haut du graphique. "ecartMini" évite qu'une variation de 100 g
// ressemble à une chute du haut d'une falaise.
export function calculerBornes(points: Point[], ecartMini: number): Bornes {
  const valeurs = points.map((p) => p.valeur);
  const min = Math.min(...valeurs);
  const max = Math.max(...valeurs);
  const manque = Math.max(0, ecartMini - (max - min)) / 2;
  return { min: Math.max(0, min - manque), max: max + manque };
}

// Transforme les points en pixels. y = 0 est en haut, parce que les informaticiens.
export function placerPoints(
  points: Point[],
  bornes: Bornes,
  largeur: number,
  hauteur: number
): { x: number; y: number }[] {
  if (points.length === 0) return [];

  const debut = points[0].date;
  const duree = joursEntre(debut, points[points.length - 1].date);

  return points.map((p) => ({
    // Un seul jour : on met le point au milieu, sinon on divise par zéro et tout explose
    x: duree === 0 ? largeur / 2 : (joursEntre(debut, p.date) / duree) * largeur,
    y: hauteur - ((p.valeur - bornes.min) / (bornes.max - bornes.min)) * hauteur,
  }));
}

// Garde seulement les jours où la valeur a été remplie
export function enPoints<T extends { date: string }>(
  lignes: T[],
  lire: (ligne: T) => number | null
): Point[] {
  return lignes.flatMap((ligne) => {
    const valeur = lire(ligne);
    return valeur === null ? [] : [{ date: ligne.date, valeur }];
  });
}
