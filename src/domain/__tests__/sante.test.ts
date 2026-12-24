import { compterSommeil, CONSTANTES, ecrireMoment, moyenneSimple, nettoyer, Nuit } from '../sante';

const JOUR = '2026-12-23';

// Heures locales, comme la vraie vie
const a = (texte: string) => new Date(texte).toISOString();

function nuit(debut: string, fin: string, plus: Partial<Nuit> = {}): Nuit {
  return { appli: 'ohealth', debut: a(debut), fin: a(fin), etapes: [], ...plus };
}

describe('sommeil', () => {
  test('une nuit compte pour le jour du réveil', () => {
    const nuits = [
      nuit('2026-12-22T23:00:00', '2026-12-23T07:00:00'),
      nuit('2026-12-23T23:30:00', '2026-12-24T06:30:00'),
    ];
    expect(compterSommeil(nuits, JOUR).sommeil).toBe(8);
    expect(compterSommeil(nuits, '2026-12-24').sommeil).toBe(7);
    expect(compterSommeil(nuits, '2026-12-25').sommeil).toBeUndefined();
  });

  test('le temps passé à fixer le plafond ne compte pas', () => {
    const etapes = [
      { type: 1, debut: a('2026-12-23T03:00:00'), fin: a('2026-12-23T03:30:00') },
      { type: 7, debut: a('2026-12-23T03:30:00'), fin: a('2026-12-23T04:00:00') },
      { type: 5, debut: a('2026-12-23T00:00:00'), fin: a('2026-12-23T01:30:00') },
      { type: 6, debut: a('2026-12-23T05:00:00'), fin: a('2026-12-23T06:00:00') },
    ];
    const mesures = compterSommeil([nuit('2026-12-22T23:00:00', '2026-12-23T07:00:00', { etapes })], JOUR);
    expect(mesures).toEqual({ sommeil: 7, profond: 1.5, paradoxal: 1 });
  });

  test('deux applis qui racontent la même nuit ne la doublent pas', () => {
    const nuits = [
      nuit('2026-12-22T23:00:00', '2026-12-23T07:00:00'),
      nuit('2026-12-22T23:10:00', '2026-12-23T06:50:00', { appli: 'une autre' }),
    ];
    expect(compterSommeil(nuits, JOUR).sommeil).toBe(8);
  });

  test('la sieste s’ajoute à la nuit', () => {
    const nuits = [
      nuit('2026-12-22T23:00:00', '2026-12-23T06:00:00'),
      nuit('2026-12-23T14:00:00', '2026-12-23T14:30:00'),
    ];
    expect(compterSommeil(nuits, JOUR).sommeil).toBe(7.5);
  });
});

test('nettoyer arrondit et jette les zéros', () => {
  expect(nettoyer({ pas: 8231.4, sommeil: 7.4666, coeur: 0, vfc: NaN })).toEqual({ pas: 8231, sommeil: 7.5 });
});

test('la moyenne de rien, c’est rien', () => {
  expect(moyenneSimple([])).toBe(0);
  expect(moyenneSimple([96, 98])).toBe(97);
});

test('chaque constante n’est là qu’une fois', () => {
  expect(new Set(CONSTANTES.map((c) => c.cle)).size).toBe(CONSTANTES.length);
});

test('ecrireMoment ajoute la date si ce n’est pas aujourd’hui', () => {
  const moment = new Date('2026-12-23T09:05:00').getTime();
  expect(ecrireMoment(moment, JOUR)).toBe('9:05');
  expect(ecrireMoment(moment, '2026-12-24')).toBe('23/12 à 9:05');
});
