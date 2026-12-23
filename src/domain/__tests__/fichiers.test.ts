import exempleExport from '../../../examples/export_2026-12-20.json';
import exemplePlan from '../../../examples/plan_2026-12-21.json';
import planDeDepart from '../../data/planDeDepart.json';
import { resumerPlan } from '../comparerPlans';
import { formatExport } from '../formats';
import { lirePlan } from '../lirePlan';

// Une copie du plan d'exemple, qu'on peut abîmer tranquillement
function planAbime(abimer: (plan: any) => void) {
  const plan = JSON.parse(JSON.stringify(exemplePlan));
  abimer(plan);
  return plan;
}

describe('fichiers valides', () => {
  test('les exemples et le plan de départ passent', () => {
    expect(() => lirePlan(exemplePlan)).not.toThrow();
    expect(() => lirePlan(planDeDepart)).not.toThrow();
    expect(() => formatExport.parse(exempleExport)).not.toThrow();
  });

  test('ce qui manque prend une valeur par défaut', () => {
    const plan = lirePlan(planAbime((p) => delete p.days[0].exercises[0].note));
    expect(plan.days[0].exercises[0].note).toBe('');
  });
});

describe('fichiers cassés', () => {
  test('une charge écrite en texte', () => {
    const plan = planAbime((p) => (p.days[0].exercises[0].kg = '100'));
    expect(() => lirePlan(plan)).toThrow('days 1 > exercises 1 > kg');
  });

  test('une semaine qui commence un mardi', () => {
    const plan = planAbime((p) => (p.weekStart = '2026-12-22'));
    expect(() => lirePlan(plan)).toThrow('la semaine doit commencer un lundi');
  });

  test('une date à la française', () => {
    const plan = planAbime((p) => (p.weekStart = '21/12/2026'));
    expect(() => lirePlan(plan)).toThrow('AAAA-MM-JJ');
  });

  test('deux lundis dans la semaine (l’horreur)', () => {
    const plan = planAbime((p) => (p.days[1].weekday = 'monday'));
    expect(() => lirePlan(plan)).toThrow('deux fois');
  });

  test('des reps série par série, c’est permis', () => {
    const plan = planAbime((p) => (p.days[0].exercises[0].reps = '6/6/9'));
    expect(() => lirePlan(plan)).not.toThrow();
  });

  test('des reps incompréhensibles', () => {
    const plan = planAbime((p) => (p.days[0].exercises[0].reps = 'beaucoup'));
    expect(() => lirePlan(plan)).toThrow('écris "12", "6-8" ou "6/6/9"');
  });

  test('un export à la place d’un plan, ou rien du tout', () => {
    expect(() => lirePlan(exempleExport)).toThrow('plan valide');
    expect(() => lirePlan(null)).toThrow('plan valide');
  });
});

describe('résumé avant import', () => {
  const actuel = lirePlan(planDeDepart);

  test('compte les séances et les charges qui montent', () => {
    const nouveau = lirePlan(planDeDepart);
    nouveau.weekStart = '2026-12-21';
    nouveau.days[0].exercises[0].kg = 105;
    nouveau.days[1].exercises[0].kg = 67.5;
    expect(resumerPlan(nouveau, actuel)).toBe(
      'Semaine du 21/12 : 5 séances, 2 charges en hausse'
    );
  });

  test('un jour de cardio compte comme une séance', () => {
    const nouveau = lirePlan(planDeDepart);
    nouveau.days[3].finishers = [{ name: 'Vélo', durationMin: 30, note: '' }];
    expect(resumerPlan(nouveau, actuel)).toBe('Semaine du 14/12 : 6 séances, mêmes charges');
  });

  test('rien n’a changé', () => {
    expect(resumerPlan(actuel, actuel)).toBe('Semaine du 14/12 : 5 séances, mêmes charges');
  });
});
