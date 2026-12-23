import { z } from 'zod';
import fr from 'zod/v4/locales/fr.js';

import { jourDeLaSemaine, JOURS } from './dates';

// Le format des fichiers qui entrent et qui sortent de l'app.
// Les noms sont en anglais parce que c'est le format décidé au départ.
// Le reste du code est en français. Oui, ça fait bizarre. On s'habitue.

// Messages d'erreur en français
z.config(fr());

// abort : si la date est illisible, pas la peine de vérifier en plus si c'est un lundi
const date = z.iso.date({ error: 'la date doit être écrite AAAA-MM-JJ', abort: true });
const texte = z.string().min(1, 'ne doit pas être vide');
const entierPositif = z.number().int().min(0);

const objectifs = z.object({
  kcal: z.number().positive(),
  proteinG: z.number().positive(),
});

// "12", "6-8", ou série par série : "6/6/9"
const reps = z.string().regex(/^\d+(-\d+|(\/\d+)+)?$/, 'écris "12", "6-8" ou "6/6/9"');

// ---------- Le plan (IA -> app) ----------

const exercicePrevu = z.object({
  name: texte,
  sets: z.number().int().min(1).max(20),
  reps,
  // null = charge à caler, je la trouve moi-même à la première séance
  kg: z.number().min(0).nullable(),
  restSec: entierPositif,
  rir: z.string().default('2-3'),
  allowFailureLastSet: z.boolean().default(false),
  note: z.string().default(''),
});

// Le gainage se compte en secondes et le cardio en minutes, donc presque tout est optionnel
const finition = z.object({
  name: texte,
  sets: z.number().int().min(1).optional(),
  durationSec: entierPositif.optional(),
  restSec: entierPositif.optional(),
  durationMin: entierPositif.optional(),
  note: z.string().default(''),
});

const jourPrevu = z.object({
  weekday: z.enum(JOURS),
  session: texte,
  exercises: z.array(exercicePrevu),
  finishers: z.array(finition).default([]),
});

export const formatPlan = z.object({
  schemaVersion: z.literal(1),
  type: z.literal('plan'),
  // Personne n'aime le lundi, mais il faut bien que la semaine commence quelque part
  weekStart: date.refine(
    (lundiOuPas) => jourDeLaSemaine(lundiOuPas) === 'monday',
    'la semaine doit commencer un lundi'
  ),
  targets: objectifs,
  days: z
    .array(jourPrevu)
    .min(1)
    .refine(
      (jours) => new Set(jours.map((j) => j.weekday)).size === jours.length,
      'le même jour est écrit deux fois'
    ),
  coachNotes: z.string().default(''),
});

// ---------- L'export (app -> IA) ----------

const serieFaite = z.object({
  kg: z.number().min(0),
  reps: entierPositif,
});

const exerciceFait = z.object({
  name: texte,
  target: z.object({
    sets: z.number().int().min(1),
    reps,
    kg: z.number().min(0).nullable(),
  }),
  sets: z.array(serieFaite),
  skipped: z.boolean(),
  comment: z.string().default(''),
});

const seanceFaite = z.object({
  date,
  session: texte,
  exercises: z.array(exerciceFait),
  feeling: z.string(),
  pain: z.object({
    has: z.boolean(),
    zone: z.string(),
    note: z.string(),
  }),
});

export const TYPES_DE_REPAS = ['petit-dej', 'midi', 'collation', 'soir', 'autre'] as const;
export const UNITES = ['g', 'ml', 'unité', 'tranche'] as const;

const repas = z.object({
  date,
  type: z.enum(TYPES_DE_REPAS),
  items: z.array(
    z.object({
      food: texte,
      qty: z.number().positive(),
      unit: z.enum(UNITES),
    })
  ),
  kcal: z.number().min(0),
  proteinG: z.number().min(0),
  validated: z.boolean(),
});

// null = pas rempli ce jour-là. Un 0 voudrait dire "zéro pas", et là il faut s'inquiéter.
const journee = z.object({
  date,
  steps: entierPositif.nullable(),
  waterBottles: entierPositif,
  creatine: z.boolean(),
  cardioMin: entierPositif.nullable(),
  sleepH: z.number().min(0).max(24).nullable(),
  energy: z.number().int().min(1).max(5).nullable(),
  mood: z.number().int().min(1).max(5).nullable(),
  note: z.string(),
});

export const formatExport = z.object({
  schemaVersion: z.literal(1),
  type: z.literal('export'),
  user: z.object({
    name: texte,
    age: z.number().int().positive(),
    heightCm: z.number().positive(),
  }),
  period: z.object({ from: date, to: date }),
  targets: objectifs,
  bodyweight: z.array(z.object({ date, kg: z.number().positive() })),
  workouts: z.array(seanceFaite),
  meals: z.array(repas),
  daily: z.array(journee),
});

// Zod fabrique les types tout seul. Je ne le remercierai jamais assez.
export type CoachPlan = z.infer<typeof formatPlan>;
export type CoachExport = z.infer<typeof formatExport>;
export type JourPrevu = CoachPlan['days'][number];
export type ExercicePrevu = JourPrevu['exercises'][number];
export type Finition = JourPrevu['finishers'][number];

// Un jour avec juste du cardio n'est PAS un jour de repos. Désolé.
export function estUnJourDeRepos(jour: JourPrevu): boolean {
  return jour.exercises.length === 0 && jour.finishers.length === 0;
}
