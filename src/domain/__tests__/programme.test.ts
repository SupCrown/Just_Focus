import { trouverExo } from '../catalogue';
import { calculerDiete } from '../diete';
import { formatPlan } from '../formats';
import {
  But,
  fabriquerPlan,
  Focus,
  Lieu,
  Niveau,
  NOMBRES_DE_SEANCES,
  Reponses,
  seriesParMuscle,
} from '../programme';

const LUNDI = '2026-12-21';
const BASE: Reponses = {
  but: 'muscle',
  seances: 4,
  focus: 'équilibré',
  lieu: 'salle',
  niveau: 'habitué',
};
const fabriquer = (changements: Partial<Reponses>) =>
  fabriquerPlan({ ...BASE, ...changements }, LUNDI, { kcal: 2400, proteines: 150 });
const tousLesExos = (plan: ReturnType<typeof fabriquer>) => plan.days.flatMap((j) => j.exercises);

test('toutes les combinaisons donnent un programme valide', () => {
  const buts: But[] = ['muscle', 'force', 'seche', 'forme'];
  const focus: Focus[] = ['équilibré', 'pecs', 'dos', 'épaules', 'bras', 'jambes', 'fessiers', 'abdos'];
  const lieux: Lieu[] = ['salle', 'haltères', 'corps'];
  const niveaux: Niveau[] = ['débutant', 'habitué'];
  let combien = 0;

  for (const but of buts)
    for (const f of focus)
      for (const lieu of lieux)
        for (const niveau of niveaux)
          for (const seances of NOMBRES_DE_SEANCES) {
            const plan = fabriquer({ but, focus: f, lieu, niveau, seances });
            expect(formatPlan.safeParse(plan).success).toBe(true);

            const jours = plan.days.filter((j) => j.exercises.length > 0);
            expect(jours).toHaveLength(seances);
            for (const jour of jours) {
              const noms = jour.exercises.map((e) => e.name);
              expect(noms.length).toBeGreaterThanOrEqual(3);
              expect(new Set(noms).size).toBe(noms.length);
              expect(noms.every((nom) => trouverExo(nom))).toBe(true);
            }
            combien++;
          }

  expect(combien).toBe(4 * 8 * 3 * 2 * 5);
});

test('à la maison, pas de machine', () => {
  const materiels = tousLesExos(fabriquer({ lieu: 'corps', seances: 6 })).map(
    (e) => trouverExo(e.name)!.materiel
  );
  expect(new Set(materiels)).toEqual(new Set(['corps']));
});

test('la dernière série est toujours plus longue', () => {
  for (const exo of tousLesExos(fabriquer({}))) {
    const reps = exo.reps.split('/').map(Number);
    expect(reps).toHaveLength(exo.sets);
    expect(reps[reps.length - 1]).toBeGreaterThan(reps[0]);
  }
});

test('le focus ajoute vraiment du travail', () => {
  const bras = seriesParMuscle(tousLesExos(fabriquer({ focus: 'bras' })));
  const normal = seriesParMuscle(tousLesExos(fabriquer({})));
  expect(bras.biceps + bras.triceps).toBeGreaterThan(normal.biceps + normal.triceps);
});

test('en 4 séances, les gros muscles ont assez de séries', () => {
  const series = seriesParMuscle(tousLesExos(fabriquer({})));
  for (const muscle of ['pecs', 'dos', 'épaules', 'quadriceps', 'ischios'] as const) {
    expect(series[muscle]).toBeGreaterThanOrEqual(8);
  }
});

describe('calories', () => {
  const corps = { sexe: 'homme', age: 25, tailleCm: 180, poidsKg: 80 } as const;

  test('sèche < forme < muscle', () => {
    const [seche, forme, muscle] = (['seche', 'forme', 'muscle'] as const).map(
      (but) => calculerDiete(corps, but, 4).kcal
    );
    expect(seche).toBeLessThan(forme);
    expect(forme).toBeLessThan(muscle);
    expect(forme).toBe(2900);
  });

  test('pas de sèche avant 18 ans ni quand on est déjà mince', () => {
    const ado = calculerDiete({ ...corps, age: 16 }, 'seche', 4);
    expect(ado.kcal).toBe(calculerDiete({ ...corps, age: 16 }, 'forme', 4).kcal);
    expect(ado.attention).toContain('18 ans');
    expect(calculerDiete({ ...corps, poidsKg: 60 }, 'seche', 4).attention).toContain('médecin');
  });
});
