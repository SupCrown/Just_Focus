import { calculerEchauffement, meriteUnEchauffement } from '../echauffement';
import { ExercicePrevu } from '../formats';
import { chargeDuJour, chargeSuivante, repsParSerie, serieSuivante } from '../adaptatif';
import { chargeHabituelle, estUnRecord, meilleureSerie } from '../progression';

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

// Une séance passée, avec ce qui était demandé ce jour-là
function fait(series: { kg: number; reps: number }[], reps = '6-8', sets = 3, date = '2026-12-15') {
  return { date, reps, sets, series };
}

// series(100, 8, 8, 7) = trois séries à 100 kg
function series(kg: number, ...reps: number[]) {
  return reps.map((r) => ({ kg, reps: r }));
}

describe('reps de chaque série', () => {
  test('la dernière est plus longue', () => {
    expect(repsParSerie('12', 3)).toEqual([12, 12, 14]);
    expect(repsParSerie('6-8', 3)).toEqual([6, 6, 8]);
  });

  test('ou écrit série par série', () => {
    expect(repsParSerie('6/6/9', 3)).toEqual([6, 6, 9]);
    expect(repsParSerie('6/6/9', 4)).toEqual([6, 6, 9, 9]);
  });

  test('une seule série reste comme prévu', () => {
    expect(repsParSerie('10', 1)).toEqual([10]);
  });
});

describe('la série suivante s’adapte', () => {
  const cibles = [12, 12, 14];
  const suite = (faites: { kg: number; reps: number }[]) =>
    serieSuivante('Pec fly', cibles, faites, 40);

  test('dans la cible : même charge, un peu moins sur la dernière', () => {
    expect(suite([])).toEqual({ kg: 40, reps: 12, raison: '' });
    expect(suite(series(40, 12))).toEqual({ kg: 40, reps: 12, raison: '' });
    expect(suite(series(40, 12, 11))).toEqual({ kg: 37.5, reps: 14, raison: '' });
  });

  test('trop facile : on monte', () => {
    const { kg, raison } = suite(series(40, 16));
    expect(kg).toBe(45);
    expect(raison).toContain('4 reps de plus');
  });

  test('beaucoup trop facile : on monte, mais pas de folie', () => {
    expect(suite(series(40, 40)).kg).toBe(47.5);
  });

  test('trop dur : on allège', () => {
    const { kg, raison } = suite(series(40, 8));
    expect(kg).toBe(35);
    expect(raison).toContain('manquait 4');
  });

  test('si je change la charge moi-même, il repart de la mienne', () => {
    expect(suite(series(50, 12)).kg).toBe(50);
  });

  test('les haltères vont de 2 en 2', () => {
    expect(serieSuivante('Curl haltères', [12, 12, 14], series(10, 16), 10).kg).toBe(12);
  });

  test('au poids du corps, 0 kg reste 0 kg', () => {
    expect(serieSuivante('Tractions', [8, 8, 10], [], null).kg).toBe(0);
    expect(serieSuivante('Tractions', [8, 8, 10], series(0, 15), 0).kg).toBe(0);
  });

  test('première fois : pas de charge inventée', () => {
    expect(serieSuivante('Pec fly', cibles, [], null).kg).toBeNull();
  });
});

describe('la prochaine séance', () => {
  test('tout réussi : on monte', () => {
    expect(chargeSuivante(squat, fait([...series(100, 6, 6), ...series(95, 8)]))).toBe(105);
    const curl = { name: 'Curl haltères', sets: 2, reps: '12' };
    expect(chargeSuivante(curl, fait(series(10, 12, 14), '12', 2))).toBe(12);
  });

  test('raté de peu : même charge (même si ça fait mal au coeur)', () => {
    expect(chargeSuivante(squat, fait([...series(100, 6, 5), ...series(95, 8)]))).toBe(100);
  });

  test('raté de beaucoup : on baisse', () => {
    expect(chargeSuivante(squat, fait(series(100, 4, 3, 4)))).toBe(97.5);
  });

  test('une série qui manque : pas de triche, même charge', () => {
    expect(chargeSuivante(squat, fait(series(100, 6, 6)))).toBe(100);
  });

  test('le poids trouvé en cours de séance devient le point de départ', () => {
    const exo = { name: 'Curl haltères', sets: 3, reps: '12' };
    // 10 kg trop léger, puis 12 kg pile bon
    const seance = [...series(10, 20), ...series(12, 12), ...series(12, 14)];
    expect(chargeSuivante(exo, fait(seance, '12'))).toBe(14);
  });

  test('le mardi en 4 séries compte aussi pour le samedi en 3', () => {
    const samedi = { name: 'Développé couché', sets: 3, reps: '8' };
    const mardi = fait(series(65, 8, 8, 8, 10), '8', 4);
    expect(chargeSuivante(samedi, mardi)).toBe(67.5);
  });

  test('moins de reps demandées : plus lourd', () => {
    const force = { name: 'Développé couché', sets: 3, reps: '5/5/5' };
    const avant = fait(series(60, 12, 12, 13), '12');
    expect(chargeSuivante(force, avant)).toBe(72.5);
  });
});

describe('qui décide de la charge', () => {
  const reussi = [...series(100, 6, 6), ...series(95, 8)];
  const lundi = '2026-12-21';

  test('un nouveau plan, la première fois', () => {
    const derniere = fait(reussi);
    expect(chargeDuJour({ ...squat, kg: 110 }, lundi, derniere)).toBe(110);
  });

  test('ensuite, ce que j’ai vraiment fait', () => {
    const derniere = fait(reussi, '6-8', 3, '2026-12-22');
    expect(chargeDuJour({ ...squat, kg: 110 }, lundi, derniere)).toBe(105);
  });

  test('charge à caler : on part de mon historique, même d’avant le plan', () => {
    const derniere = fait(reussi);
    expect(chargeDuJour({ ...squat, kg: null }, lundi, derniere)).toBe(105);
    expect(chargeDuJour({ ...squat, kg: null }, lundi, null)).toBeNull();
  });
});

test('la charge habituelle ignore la série de frimeur', () => {
  expect(chargeHabituelle([...series(110, 3), ...series(100, 8, 8)])).toBe(100);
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
