import { ExercicePrevu, Finition } from './formats';

// 22.5 -> "22,5 kg". Sans charge prévue -> "à caler"
export function ecrireKg(kg: number | null): string {
  return kg === null ? 'à caler' : `${String(kg).replace('.', ',')} kg`;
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
