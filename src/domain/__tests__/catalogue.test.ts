import planDeDepart from '../../data/planDeDepart.json';
import { CATALOGUE, MUSCLES, trouverEquivalents, trouverExo } from '../catalogue';
import { DESSINS, Dessin } from '../dessins';
import { seFaitALaBarre } from '../disques';
import { augmentation } from '../progression';

test('aucun exercice en double', () => {
  const noms = CATALOGUE.map((exo) => exo.nom);
  expect(new Set(noms).size).toBe(noms.length);
});

test('chaque muscle a au moins 4 exercices', () => {
  for (const muscle of MUSCLES) {
    expect(CATALOGUE.filter((exo) => exo.muscle === muscle).length).toBeGreaterThanOrEqual(4);
  }
});

test('tous les exos de mon programme sont dans le catalogue', () => {
  const inconnus = planDeDepart.days
    .flatMap((jour) => jour.exercises.map((exo) => exo.name))
    .filter((nom) => !trouverExo(nom));
  expect(inconnus).toEqual([]);
});

test('tous les dessins servent, et aucun bonhomme ne sort du cadre', () => {
  const utilises = new Set(CATALOGUE.map((exo) => exo.dessin));
  expect(Object.keys(DESSINS).filter((nom) => !utilises.has(nom as never))).toEqual([]);

  for (const { poses } of Object.values(DESSINS) as Dessin[]) {
    for (const pose of poses) {
      for (const [x, y] of [pose.tete, ...pose.membres.flat()]) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(100);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(96);
      }
    }
  }
});

describe('remplacer', () => {
  test('un curl par un autre curl', () => {
    const noms = trouverEquivalents('Curl haltères').map((exo) => exo.nom);
    expect(noms).toEqual(expect.arrayContaining(['Curl barre', 'Curl assis', 'Curl pupitre']));
    expect(noms).not.toContain('Curl haltères');
    expect(noms).not.toContain('Leg curl');
  });

  test('un gros exo d’abord par un gros exo', () => {
    expect(trouverEquivalents('Squat')[0].type).toBe('gros');
  });

  test('un exo inventé n’a pas d’équivalent', () => {
    expect(trouverEquivalents('Lancer de patate')).toEqual([]);
  });
});

test('le catalogue sait ce qui monte de 5 kg et ce qui se fait à la barre', () => {
  expect(augmentation('Hack squat')).toBe(5);
  expect(augmentation('Curl barre')).toBe(2.5);
  expect(augmentation('Un truc aux mollets')).toBe(5);
  expect(seFaitALaBarre('Curl barre EZ')).toBe(false);
  expect(seFaitALaBarre('Rowing barre')).toBe(true);
});
