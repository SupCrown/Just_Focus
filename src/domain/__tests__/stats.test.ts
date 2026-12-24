import { annoncer, tirerLaGrille, trouverLesLignes } from '../bingo';
import { ajouterJours, changerDeMois, ecrireMois, finDuMois } from '../dates';
import { enqueter } from '../enquete';
import { ecrireLaUne } from '../journal';
import { JourResume, niveauDeChaleur } from '../jours';
import { comparer, prochainObjet } from '../objets';
import { resumerSemaine } from '../semaine';

const OBJECTIF = { kcal: 2000, proteines: 150 };
const LUNDI = '2026-12-21';

function jour(date: string, plus: Partial<JourResume> = {}): JourResume {
  return {
    date,
    seance: null,
    repos: false,
    series: 0,
    tonnage: 0,
    records: 0,
    kcal: 0,
    proteines: 0,
    gourdes: 0,
    checkIn: false,
    sommeil: null,
    energie: null,
    moral: null,
    creatine: false,
    gainage: false,
    pas: 0,
    cardio: 0,
    ...plus,
  };
}

const semaineDe = (plus: Partial<JourResume> = {}) =>
  Array.from({ length: 7 }, (_, i) => jour(ajouterJours(LUNDI, i), plus));

describe('semaine', () => {
  test('les moyennes ignorent les jours sans rien', () => {
    const semaine = resumerSemaine(
      [jour(LUNDI, { kcal: 2000, proteines: 100, sommeil: 6 }), jour('2026-12-22', { sommeil: 8 })],
      OBJECTIF
    );
    expect(semaine.kcal).toBe(2000);
    expect(semaine.sommeil).toBe(7);
    expect(semaine.moral).toBeNull();
  });

  test('une semaine vide ne plante pas', () => {
    expect(resumerSemaine([], OBJECTIF).remplie).toBe(0);
    expect(resumerSemaine(semaineDe(), OBJECTIF).seances).toBe(0);
  });
});

describe('gazette', () => {
  const vide = resumerSemaine(semaineDe(), OBJECTIF);
  const active = { ...vide, seances: 3, tonnage: 10000, series: 40 };

  test('le titre suit la semaine', () => {
    expect(ecrireLaUne(LUNDI, { ...active, records: 2 }, vide).titre).toBe('2 records battus !');
    expect(ecrireLaUne(LUNDI, active, { ...active, tonnage: 5000 }).chapo).toContain('+100 %');
    expect(ecrireLaUne(LUNDI, vide, active).chapo).toContain('canapé');
  });

  test('un numéro par semaine', () => {
    expect(ecrireLaUne('2026-01-05', vide, vide).numero).toBe(1);
    expect(ecrireLaUne(LUNDI, vide, vide).numero).toBe(51);
  });

  test('pas de blague quand le moral est bas', () => {
    const { breves } = ecrireLaUne(LUNDI, { ...active, moral: 1.5 }, vide);
    expect(breves.find((b) => b.rubrique === 'Météo')?.texte).toContain('En parler');
  });
});

describe('bingo', () => {
  test('9 cases, toujours les mêmes pour une même semaine', () => {
    const grille = tirerLaGrille(semaineDe(), OBJECTIF);
    expect(new Set(grille.map((c) => c.nom)).size).toBe(9);
    expect(tirerLaGrille(semaineDe(), OBJECTIF)).toEqual(grille);
    // Rien fait : il ne reste que le cadeau du milieu
    expect(grille.map((c) => c.gagnee)).toEqual([0, 0, 0, 0, 1, 0, 0, 0, 0].map(Boolean));
  });

  test('une semaine de rêve gagne les 8 lignes', () => {
    const reve = semaineDe({
      seance: 'Tout',
      series: 20,
      tonnage: 9000,
      records: 1,
      kcal: 2000,
      proteines: 160,
      gourdes: 4,
      checkIn: true,
      sommeil: 9,
      energie: 5,
      moral: 5,
      creatine: true,
      gainage: true,
      pas: 12000,
      cardio: 40,
    });
    const grille = tirerLaGrille(reve, OBJECTIF);
    expect(grille.every((c) => c.gagnee)).toBe(true);
    expect(trouverLesLignes(grille)).toHaveLength(8);
    expect(annoncer(8, 9)).toContain('Carton plein');
    expect(annoncer(0, 1)).toContain('1 case sur 9');
  });
});

describe('enquête', () => {
  const jours = (combien: number) =>
    Array.from({ length: combien }, (_, i) =>
      jour(ajouterJours('2026-10-01', i), {
        sommeil: i % 2 === 0 ? 8 : 5,
        energie: i % 2 === 0 ? 4 : 2,
        moral: 3,
      })
    );

  test('trouve le lien entre le sommeil et l’énergie', () => {
    const [premiere] = enqueter(jours(20));
    expect(premiere.question).toContain('sommeil');
    expect(premiere.conclusion).toBe('Piste sérieuse');
    expect(premiere.avec).toEqual({ nom: '7 h ou plus', moyenne: 4, jours: 10 });
  });

  test('se tait quand il n’y a pas assez de jours', () => {
    expect(enqueter(jours(8))).toEqual([]);
  });
});

test('ce que ça pèse', () => {
  expect(comparer(300)).toBeNull();
  expect(comparer(700)).toBe('une vache');
  expect(comparer(11000)).toBe('2 éléphants');
  expect(prochainObjet(11000)).toEqual({ nom: 'un bus', manque: 1000, part: 11 / 12 });
  expect(prochainObjet(99000000)).toBeNull();
});

test('les mois, même en février et même au nouvel an', () => {
  expect(finDuMois('2028-02-01')).toBe('2028-02-29');
  expect(changerDeMois('2026-12-01', 1)).toBe('2027-01-01');
  expect(changerDeMois('2027-01-01', -1)).toBe('2026-12-01');
  expect(ecrireMois('2026-08-01')).toBe('Août 2026');
});

test('le calendrier chauffe petit à petit', () => {
  expect(niveauDeChaleur(jour(LUNDI), OBJECTIF)).toBe(0);
  expect(niveauDeChaleur(jour(LUNDI, { checkIn: true, moral: 3 }), OBJECTIF)).toBe(1);
});
