import { SQLiteDatabase } from 'expo-sqlite';
import { z } from 'zod';

import { trouverExo } from '../../domain/catalogue';
import { JOURS, NOMS_DES_JOURS } from '../../domain/dates';
import { metabolismeAuRepos } from '../../domain/diete';
import { lirePlan } from '../../domain/lirePlan';
import { ecrireKcal } from '../../domain/textes';
import { programmerRappels } from '../notifications';
import { enregistrerPlan, trouverPlan } from '../plans';
import { lireReponses } from '../programmes';
import { ecrireObjectif, lireObjectif, oublierObjectif } from '../reglages';

// Ce que le coach a le droit de toucher : une séance, ou les calories. C'est tout.
// Chaque fonction répond une phrase, pour lui et pour moi.

export const formatSeance = z.object({
  jour: z.enum(JOURS).describe('Le jour de la semaine à remplacer'),
  nom: z.string().min(1).describe('Le nom de la séance, ou "Repos"'),
  exercices: z
    .array(
      z.object({
        nom: z.string().describe('Un nom exact du catalogue'),
        reps: z
          .string()
          .regex(/^\d+(\/\d+){1,5}$/)
          .describe('Les reps de chaque série séparées par /, par exemple "6/6/9" pour 3 séries'),
        reposSecondes: z.number().int().describe('Le repos entre les séries, de 30 à 240'),
        note: z.string().describe('Une consigne courte, ou une chaîne vide'),
      })
    )
    .describe('La séance complète dans l’ordre. Vide pour un jour de repos.'),
});

export const formatObjectifs = z.object({
  kcal: z.number().int().describe('Calories par jour'),
  proteines: z.number().int().describe('Grammes de protéines par jour'),
});

export async function changerSeance(
  db: SQLiteDatabase,
  date: string,
  demande: z.infer<typeof formatSeance>
): Promise<string> {
  const plan = await trouverPlan(db, date);
  if (!plan) throw new Error("Il n'y a pas encore de programme.");

  const inconnus = demande.exercices.filter((exo) => !trouverExo(exo.nom)).map((exo) => exo.nom);
  if (inconnus.length > 0) {
    throw new Error(`Pas dans le catalogue : ${inconnus.join(', ')}. Choisis dans la liste.`);
  }

  const avant = plan.days.find((jour) => jour.weekday === demande.jour);
  const seance = {
    weekday: demande.jour,
    session: demande.nom,
    exercises: demande.exercices.map((exo) => {
      const deja = avant?.exercises.find((e) => e.name === exo.nom);
      return {
        name: trouverExo(exo.nom)!.nom,
        sets: exo.reps.split('/').length,
        reps: exo.reps,
        // S'il était déjà là on garde sa charge, sinon l'app la trouvera
        kg: deja?.kg ?? null,
        restSec: Math.min(240, Math.max(30, exo.reposSecondes)),
        allowFailureLastSet: trouverExo(exo.nom)!.type === 'isolation',
        note: exo.note,
      };
    }),
    finishers: demande.exercices.length > 0 ? (avant?.finishers ?? []) : [],
  };

  const jours = JOURS.flatMap((jour) => {
    if (jour === demande.jour) return [seance];
    return plan.days.filter((j) => j.weekday === jour);
  });

  // Le coach passe la douane comme tout le monde : si le plan est bancal, il est refusé
  await enregistrerPlan(db, lirePlan({ ...plan, days: jours }));
  await programmerRappels(db);
  return `${NOMS_DES_JOURS[demande.jour]} : ${demande.nom}`;
}

const KCAL_MAX = 6000;
const PLANCHER_PAR_DEFAUT = 1500;

export async function changerObjectifs(
  db: SQLiteDatabase,
  date: string,
  { kcal, proteines }: z.infer<typeof formatObjectifs>
): Promise<string> {
  const plan = await trouverPlan(db, date);
  if (!plan) throw new Error("Il n'y a pas encore de programme.");

  // Jamais sous ce que le corps brûle au repos, même si on insiste
  const corps = (await lireReponses(db))?.corps;
  const plancher = corps ? Math.round(metabolismeAuRepos(corps)) : PLANCHER_PAR_DEFAUT;
  if (kcal < plancher || kcal > KCAL_MAX) {
    throw new Error(`Les calories doivent rester entre ${plancher} et ${KCAL_MAX}.`);
  }
  if (proteines < 40 || proteines > 350) {
    throw new Error('Les protéines doivent rester entre 40 et 350 g.');
  }

  await ecrireObjectif(db, plan, { kcal, proteines });
  return `${ecrireKcal(kcal)} et ${proteines} g de protéines par jour`;
}

// ---------- Annuler ----------

export type Avant = { plan: unknown; objectif: { kcal: number; proteines: number } };

// Une photo de l'état d'avant, prise juste avant de laisser le coach travailler
export async function photographier(db: SQLiteDatabase, date: string): Promise<Avant | null> {
  const plan = await trouverPlan(db, date);
  return plan && { plan, objectif: await lireObjectif(db, plan) };
}

export async function revenirEnArriere(db: SQLiteDatabase, avant: Avant) {
  const plan = lirePlan(avant.plan);
  await enregistrerPlan(db, plan);
  await oublierObjectif(db);
  await ecrireObjectif(db, plan, avant.objectif);
  await programmerRappels(db);
}
