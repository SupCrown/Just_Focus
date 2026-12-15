import { ExercicePrevu, Finition } from './formats';

// Un espace qui ne se coupe pas en fin de ligne. Invisible, mais je sais qu'il est là.
const ESPACE_COLLANT = '\u00a0';

// 22.5 -> "22,5 kg". Sans charge prévue -> "à caler"
export function ecrireKg(kg: number | null): string {
  return kg === null ? 'à caler' : `${String(kg).replace('.', ',')}${ESPACE_COLLANT}kg`;
}

// "3 × 6-8 · 100 kg"
export function resumerExercice(exo: ExercicePrevu): string {
  return `${exo.sets} × ${exo.reps} · ${ecrireKg(exo.kg)}`;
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
