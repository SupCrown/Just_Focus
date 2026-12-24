import { repsParSerie } from './adaptatif';
import { ExercicePrevu, Finition } from './formats';

// Un espace qui ne se coupe pas en fin de ligne. Invisible, mais je sais qu'il est là.
const ESPACE_COLLANT = '\u00a0';

// 22.5 -> "22,5 kg". Sans charge prévue -> "à caler"
export function ecrireKg(kg: number | null): string {
  return kg === null ? 'à caler' : `${String(kg).replace('.', ',')}${ESPACE_COLLANT}kg`;
}

// "6/6/8 · 100 kg"
export function resumerExercice(exo: ExercicePrevu): string {
  return `${ecrireReps(exo.reps, exo.sets)} · ${ecrireKg(exo.kg)}`;
}

// "6-8" sur 3 séries -> "6/6/8"
export function ecrireReps(reps: string, series: number): string {
  return repsParSerie(reps, series).join('/');
}

// "3 × 30 s" pour le gainage, "15 min" pour le cardio
export function resumerFinition(supplice: Finition): string {
  if (supplice.durationMin) {
    return `${supplice.durationMin} min`;
  }
  return `${supplice.sets ?? 1} × ${supplice.durationSec ?? 0} s`;
}

// 2350 -> "2 350"
export function ecrireNombre(nombre: number): string {
  return String(Math.round(nombre)).replace(/\B(?=(\d{3})+$)/g, ESPACE_COLLANT);
}

// 120 -> "2 min", 90 -> "1 min 30", 45 -> "45 s"
export function ecrireDuree(secondes: number): string {
  const minutes = Math.floor(secondes / 60);
  const reste = secondes % 60;

  if (minutes === 0) return `${reste} s`;
  return reste === 0 ? `${minutes} min` : `${minutes} min ${String(reste).padStart(2, '0')}`;
}

// 92 -> "1:32"
export function ecrireChrono(secondes: number): string {
  return `${Math.floor(secondes / 60)}:${String(secondes % 60).padStart(2, '0')}`;
}

// "22,5" ou "22.5" -> 22.5, et n'importe quoi d'autre -> null
export function lireNombre(saisie: string): number | null {
  const propre = saisie.trim().replace(',', '.');
  return /^\d+(\.\d+)?$/.test(propre) ? Number(propre) : null;
}

// Ne garde que les chiffres. "8 200 pas" -> 8200
export function lireEntier(saisie: string): number | null {
  const chiffres = saisie.replace(/\D/g, '');
  return chiffres === '' ? null : Number(chiffres);
}

// 19.75 -> "19,8" et 20 -> "20"
export function ecrireQuantite(nombre: number): string {
  return String(Math.round(nombre * 10) / 10).replace('.', ',');
}

// Pour les graphiques, où un poids et des calories passent au même endroit : 80.25 -> "80,3", 2737 -> "2 737"
export function ecrireValeur(nombre: number): string {
  return nombre >= 1000 ? ecrireNombre(nombre) : ecrireQuantite(nombre);
}

// Pour remplir un champ : 22.5 -> "22,5", et rien du tout -> ""
export function enSaisie(nombre: number | null): string {
  return nombre === null ? '' : String(nombre).replace('.', ',');
}

// "400 g", "1 unité", "2 tranches"
export function ecrirePortion(quantite: number, unite: string): string {
  const pluriel = quantite >= 2 && (unite === 'unité' || unite === 'tranche') ? 's' : '';
  return `${ecrireQuantite(quantite)}${ESPACE_COLLANT}${unite}${pluriel}`;
}

// "1 687 kcal"
export function ecrireKcal(kcal: number): string {
  return `${ecrireNombre(kcal)}${ESPACE_COLLANT}kcal`;
}

// compter(1, 'série') -> "1 série", compter(3, 'série') -> "3 séries"
export function compter(nombre: number, mot: string): string {
  return `${nombre} ${mot}${nombre > 1 ? 's' : ''}`;
}
