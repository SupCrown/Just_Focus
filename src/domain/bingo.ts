import { Bilan } from './bouffe';
import { JourResume, remplissage } from './jours';
import { graine } from './hasard';
import { compter } from './textes';

// Le bingo de la semaine : 9 cases, une nouvelle grille chaque lundi, et elle se coche toute seule.
// Comme à la maison de retraite, mais avec des squats.

type Case = {
  nom: string;
  gagnee: (semaine: JourResume[], objectif: Bilan) => boolean;
};

export type CaseDeBingo = { nom: string; gagnee: boolean };

// Combien de jours de la semaine passent le test
const jours = (semaine: JourResume[], test: (jour: JourResume) => boolean) =>
  semaine.filter(test).length;
const somme = (semaine: JourResume[], lire: (jour: JourResume) => number) =>
  semaine.reduce((total, jour) => total + lire(jour), 0);

const CASES: Case[] = [
  { nom: '3 séances', gagnee: (s) => jours(s, (j) => j.seance !== null) >= 3 },
  { nom: 'Un record battu', gagnee: (s) => somme(s, (j) => j.records) >= 1 },
  { nom: '4 gourdes, 5 jours', gagnee: (s) => jours(s, (j) => j.gourdes >= 4) >= 5 },
  { nom: '3 nuits de 8 h', gagnee: (s) => jours(s, (j) => (j.sommeil ?? 0) >= 8) >= 3 },
  {
    nom: 'Protéines OK 4 jours',
    gagnee: (s, but) => jours(s, (j) => j.proteines >= but.proteines - 5) >= 4,
  },
  { nom: '5 check-ins', gagnee: (s) => jours(s, (j) => j.checkIn) >= 5 },
  { nom: '10 000 pas en un jour', gagnee: (s) => jours(s, (j) => j.pas >= 10000) >= 1 },
  { nom: '3 jours de gainage', gagnee: (s) => jours(s, (j) => j.gainage) >= 3 },
  { nom: '40 min de cardio', gagnee: (s) => somme(s, (j) => j.cardio) >= 40 },
  { nom: 'Créatine 7 sur 7', gagnee: (s) => jours(s, (j) => j.creatine) >= 7 },
  { nom: 'Séance le week-end', gagnee: (s) => s.slice(5).some((j) => j.seance !== null) },
  { nom: 'Séance le lundi', gagnee: (s) => s[0].seance !== null },
  { nom: 'Moral à 5/5', gagnee: (s) => s.some((j) => j.moral === 5) },
  { nom: 'Énergie à 5/5', gagnee: (s) => s.some((j) => j.energie === 5) },
  { nom: '8 tonnes en tout', gagnee: (s) => somme(s, (j) => j.tonnage) >= 8000 },
  {
    nom: 'Calories pile 3 jours',
    gagnee: (s, but) => jours(s, (j) => Math.abs(j.kcal - but.kcal) <= but.kcal * 0.1) >= 3,
  },
  { nom: 'Bouffe notée 6 jours', gagnee: (s) => jours(s, (j) => j.kcal > 0) >= 6 },
  { nom: '50 séries en tout', gagnee: (s) => somme(s, (j) => j.series) >= 50 },
  { nom: 'Un jour rempli à 90 %', gagnee: (s, but) => s.some((j) => remplissage(j, but) >= 90) },
  { nom: '20 gourdes en tout', gagnee: (s) => somme(s, (j) => j.gourdes) >= 20 },
];

const CASE_CADEAU: CaseDeBingo = { nom: 'Ouvrir l’app (cadeau)', gagnee: true };

// La semaine doit avoir ses 7 jours, du lundi au dimanche
export function tirerLaGrille(semaine: JourResume[], objectif: Bilan): CaseDeBingo[] {
  const lundi = semaine[0].date;
  // On mélange toujours pareil pour la même semaine, sinon je relancerais jusqu'à gagner
  const melange = CASES.map((c) => ({ ...c, ordre: graine(`${lundi}-${c.nom}`) }))
    .sort((a, b) => a.ordre - b.ordre)
    .slice(0, 8)
    .map(({ nom, gagnee }) => ({ nom, gagnee: gagnee(semaine, objectif) }));

  // La case du milieu est offerte. Tradition.
  return [...melange.slice(0, 4), CASE_CADEAU, ...melange.slice(4)];
}

const LIGNES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

// Les cases qui font partie d'une ligne gagnée
export function trouverLesLignes(grille: CaseDeBingo[]): number[][] {
  return LIGNES.filter((ligne) => ligne.every((numero) => grille[numero].gagnee));
}

export function annoncer(lignes: number, gagnees: number): string {
  if (gagnees === 9) return 'Carton plein. Il n’y a rien à gagner, mais quel panache.';
  if (lignes > 1) return `${lignes} lignes. Bingo, rebingo.`;
  if (lignes === 1) return 'Bingo ! Tu peux le crier, mais pas dans le bus.';
  return `${compter(gagnees, 'case')} sur 9. Une ligne complète et c’est bingo.`;
}
