import { additionner, Aliment, chercher, repasProbable, resservir, servir } from '../bouffe';

const riz: Aliment = {
  id: 1,
  nom: 'Riz cuit',
  quantite: 100,
  unite: 'g',
  kcal: 130,
  proteines: 2.7,
  glucides: null,
  lipides: null,
};

const oeuf: Aliment = { ...riz, id: 2, nom: 'Œuf', quantite: 1, unite: 'unité', kcal: 75, proteines: 6.5 };

describe('calories', () => {
  test('400 g de riz', () => {
    const assiette = servir(riz, 400);
    expect(assiette.kcal).toBeCloseTo(520);
    expect(assiette.proteines).toBeCloseTo(10.8);
  });

  test('2 œufs', () => {
    expect(servir(oeuf, 2).kcal).toBeCloseTo(150);
  });

  test('changer la quantité recalcule tout', () => {
    expect(resservir(servir(riz, 400), 100).kcal).toBeCloseTo(130);
  });

  test('le total du repas', () => {
    expect(additionner([servir(riz, 400), servir(oeuf, 2)]).kcal).toBeCloseTo(670);
    expect(additionner([])).toEqual({ kcal: 0, proteines: 0 });
  });
});

describe('recherche', () => {
  test('sans accents et sans majuscules', () => {
    expect(chercher([riz, oeuf], 'oeuf')).toEqual([oeuf]);
    expect(chercher([riz, oeuf], 'RIZ')).toEqual([riz]);
  });

  test('recherche vide : tout le monde est là', () => {
    expect(chercher([riz, oeuf], '')).toHaveLength(2);
  });
});

test('devine le repas selon l’heure', () => {
  expect(repasProbable(8)).toBe('petit-dej');
  expect(repasProbable(12)).toBe('midi');
  expect(repasProbable(16)).toBe('collation');
  expect(repasProbable(20)).toBe('soir');
  expect(repasProbable(2)).toBe('autre');
});
