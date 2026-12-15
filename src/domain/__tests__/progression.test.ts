import { calculerEchauffement, meriteUnEchauffement } from '../echauffement';
import { ExercicePrevu } from '../formats';
import {
  chargeHabituelle,
  chargeVisee,
  estUnRecord,
  hautDeFourchette,
  meilleureSerie,
  progresser,
} from '../progression';

const squat: ExercicePrevu = {
  name: 'Squat',
  sets: 3,
  reps: '6-8',
  kg: 100,
  restSec: 120,
  rir: '2-3',
  allowFailureLastSet: false,
  note: '',
};

const couche: ExercicePrevu = { ...squat, name: 'Développé couché', reps: '8', kg: 65 };

// series(100, 8, 8, 7) = trois séries à 100 kg
function series(kg: number, ...reps: number[]) {
  return reps.map((r) => ({ kg, reps: r }));
}

describe('double progression', () => {
  test('toutes les séries réussies : +5 kg en bas, +2,5 kg en haut', () => {
    expect(progresser(squat, series(100, 8, 8, 8))).toBe(105);
    expect(progresser(couche, series(65, 8, 8, 9))).toBe(67.5);
  });

  test('une rep qui manque : on garde la même charge (même si ça fait mal au coeur)', () => {
    expect(progresser(squat, series(100, 8, 8, 7))).toBe(100);
  });

  test('une série qui manque : pas de triche, même charge', () => {
    expect(progresser(squat, series(100, 8, 8))).toBe(100);
  });

  test('le haut de la fourchette', () => {
    expect(hautDeFourchette('6-8')).toBe(8);
    expect(hautDeFourchette('12')).toBe(12);
  });

  test('la charge habituelle ignore la série de frimeur', () => {
    expect(chargeHabituelle([...series(110, 3), ...series(100, 8, 8)])).toBe(100);
  });
});

describe('charge du jour', () => {
  const lundi = '2026-12-14';
  const reussie = series(100, 8, 8, 8);

  test('pendant la semaine du plan, le plan décide', () => {
    expect(chargeVisee(squat, lundi, '2026-12-19', reussie, reussie)).toBe(100);
  });

  test('la semaine suivante sans nouveau plan, la charge monte', () => {
    expect(chargeVisee(squat, lundi, '2026-12-21', reussie, reussie)).toBe(105);
  });

  test('charge à caler : on reprend la dernière utilisée', () => {
    const aCaler = { ...squat, kg: null };
    expect(chargeVisee(aCaler, lundi, '2026-12-15', [], series(80, 8))).toBe(80);
    expect(chargeVisee(aCaler, lundi, '2026-12-15', [], [])).toBeNull();
  });
});

describe('records', () => {
  test('il faut battre le meilleur score, pas juste l’égaler', () => {
    expect(estUnRecord({ kg: 100, reps: 8 }, 800)).toBe(false);
    expect(estUnRecord({ kg: 100, reps: 9 }, 800)).toBe(true);
  });

  test('la première fois ne compte pas', () => {
    expect(estUnRecord({ kg: 100, reps: 8 }, null)).toBe(false);
  });

  test('la meilleure série', () => {
    expect(meilleureSerie([{ kg: 100, reps: 5 }, { kg: 80, reps: 8 }])).toEqual({ kg: 80, reps: 8 });
  });
});

describe('échauffement', () => {
  test('barre vide puis 50, 70 et 85 %', () => {
    expect(calculerEchauffement(100).map((s) => s.kg)).toEqual([20, 50, 70, 85]);
  });

  test('avec une charge légère, on ne propose pas plus léger que la barre', () => {
    expect(calculerEchauffement(30).map((s) => s.kg)).toEqual([20, 25]);
  });

  test('seulement pour les gros exos', () => {
    expect(meriteUnEchauffement('Squat')).toBe(true);
    expect(meriteUnEchauffement('Développé incliné haltères')).toBe(false);
  });
});
