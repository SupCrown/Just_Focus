import { CATALOGUE, Muscle } from '../catalogue';
import { direLesOublies, niveauDuMuscle } from '../muscles';
import { seriesParMuscle } from '../programme';

test('la couleur suit le nombre de séries', () => {
  expect([0, 0.5, 4.5, 5, 9.5, 10, 25].map(niveauDuMuscle)).toEqual([0, 1, 1, 2, 2, 3, 3]);
});

test('les oubliés sont dénoncés', () => {
  expect(direLesOublies(seriesParMuscle([]))).toContain('Aucune séance');

  const squat = seriesParMuscle([{ name: 'Squat', sets: 4 }]);
  expect(squat).toMatchObject({ quadriceps: 4, fessiers: 2, pecs: 0 } as Record<Muscle, number>);
  expect(direLesOublies(squat)).toContain('pecs, dos');

  const tout = seriesParMuscle(CATALOGUE.map((exo) => ({ name: exo.nom, sets: 1 })));
  expect(direLesOublies(tout)).toContain('Tout le monde');
});
