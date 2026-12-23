import { alleger, conseilDeForme, raccourcir } from '../adapter';
import { JourPrevu } from '../formats';
import { affronter } from '../fantome';
import { estimerMinutes } from '../seance';

function exo(name: string, sets: number, reps: string, restSec = 90, kg: number | null = 60) {
  return { name, sets, reps, kg, restSec, rir: '', allowFailureLastSet: true, note: '' };
}

const JAMBES: JourPrevu = {
  weekday: 'wednesday',
  session: 'Jambes',
  exercises: [
    exo('Squat', 4, '6/6/6/9', 180),
    exo('Presse', 4, '8-10', 150),
    exo('Leg curl', 3, '12'),
    exo('Leg extension', 3, '12'),
    exo('Mollets debout', 4, '15', 60),
  ],
  finishers: [{ name: 'Marche', durationMin: 15, note: '' }],
};

test('rien ne change quand il y a le temps', () => {
  expect(raccourcir(JAMBES, 120)).toBe(JAMBES);
});

test.each([45, 30, 20])('la séance rentre dans %i minutes et garde le squat', (minutes) => {
  const court = raccourcir(JAMBES, minutes);
  expect(estimerMinutes(court)).toBeLessThanOrEqual(minutes);
  expect(court.exercises[0].name).toBe('Squat');
  expect(court.exercises.every((e) => e.sets >= 2)).toBe(true);
  expect(court.finishers).toEqual([]);
});

test('un temps impossible ne fait pas tourner en rond', () => {
  expect(raccourcir(JAMBES, 1).exercises).toHaveLength(2);
});

test('en enlevant une série, on garde la dernière, la plus longue', () => {
  expect(alleger(JAMBES).exercises[0]).toMatchObject({ sets: 3, reps: '6/6/9', kg: 55 });
});

test('un superset coupé en deux récupère son repos', () => {
  const bras: JourPrevu = {
    ...JAMBES,
    exercises: [
      exo('Développé couché', 4, '8', 150),
      exo('Rowing barre', 4, '8', 150),
      exo('Dips', 3, '10', 0),
      exo('Curl haltères', 3, '12', 75),
    ],
  };
  const dips = raccourcir(bras, 25).exercises.find((e) => e.name === 'Dips');
  expect(dips?.restSec).toBe(75);
});

test('le conseil parle seulement quand il y a un souci', () => {
  expect(conseilDeForme(8, 4, null)).toBe('');
  expect(conseilDeForme(null, null, null)).toBe('');
  expect(conseilDeForme(4.5, 2, null)).toContain('4,5 h de sommeil, énergie à 2/5');
  expect(conseilDeForme(8, 4, 'genou')).toContain('médecin');
});

test('le fantôme se compare au même nombre de séries', () => {
  const lui = [
    { kg: 100, reps: 10 },
    { kg: 100, reps: 10 },
  ];
  expect(affronter([{ kg: 110, reps: 10 }], lui)).toEqual({ moi: 1100, lui: 1000, sonTotal: 2000 });
  expect(affronter([], lui).lui).toBe(0);
});
