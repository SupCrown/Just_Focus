import { ajouterJours, dateEnTexte, ecrireDate, joursEntre, lundiDe } from '../dates';
import { decalerHeure, ecrireHeure, prevoirNotifs, RAPPELS_DE_BASE } from '../rappels';
import { calculerBornes, moyenneSur7Jours, placerPoints, tendanceDeLaSemaine } from '../suivi';
import { ecrireChrono, ecrireDuree, ecrireKg, ecrireNombre, lireNombre } from '../textes';

describe('dates', () => {
  test('minuit et demi, c’est déjà aujourd’hui', () => {
    expect(dateEnTexte(new Date(2026, 0, 5, 0, 30))).toBe('2026-01-05');
  });

  test('passe le nouvel an et le changement d’heure', () => {
    expect(ajouterJours('2026-12-28', 7)).toBe('2027-01-04');
    expect(ajouterJours('2026-03-28', 2)).toBe('2026-03-30');
    expect(joursEntre('2026-03-27', '2026-03-31')).toBe(4);
  });

  test('trouve le lundi', () => {
    expect(lundiDe('2026-12-20')).toBe('2026-12-14');
    expect(lundiDe('2026-12-14')).toBe('2026-12-14');
  });

  test('écrit la date en français', () => {
    expect(ecrireDate('2026-12-15')).toBe('Mardi 15 décembre');
    expect(ecrireDate('2026-12-01')).toBe('Mardi 1er décembre');
  });
});

describe('poids', () => {
  const pesees = [
    { date: '2026-12-02', valeur: 81 },
    { date: '2026-12-08', valeur: 80.5 },
    { date: '2026-12-09', valeur: 80 },
    { date: '2026-12-15', valeur: 79 },
  ];

  test('moyenne et tendance', () => {
    expect(moyenneSur7Jours(pesees, '2026-12-15')).toBeCloseTo(79.5);
    expect(tendanceDeLaSemaine(pesees, '2026-12-15')).toBeCloseTo(-1.25);
  });

  test('pas assez de pesées : on ne devine pas', () => {
    expect(tendanceDeLaSemaine(pesees.slice(3), '2026-12-15')).toBeNull();
    expect(moyenneSur7Jours([], '2026-12-15')).toBeNull();
  });

  test('un seul point ne fait pas exploser le graphique', () => {
    const seul = pesees.slice(0, 1);
    expect(placerPoints(seul, calculerBornes(seul, 2), 100, 50)).toEqual([{ x: 50, y: 25 }]);
  });
});

describe('rappels', () => {
  test('une gourde bue ne sonne plus aujourd’hui, mais sonne demain', () => {
    const ids = prevoirNotifs(RAPPELS_DE_BASE, null, '2026-12-15', 1).map((n) => n.id);
    expect(ids).not.toContain('gourde1-2026-12-15');
    expect(ids).toContain('gourde2-2026-12-15');
    expect(ids).toContain('gourde1-2026-12-16');
  });

  test('l’heure fait le tour à minuit', () => {
    expect(ecrireHeure(decalerHeure({ actif: true, heure: 0, minute: 0 }, -15))).toBe('23h45');
    expect(ecrireHeure(decalerHeure({ actif: true, heure: 23, minute: 45 }, 15))).toBe('0h00');
  });
});

describe('textes', () => {
  test('nombres à la française (avec l’espace invisible)', () => {
    expect(ecrireNombre(2350)).toBe('2\u00a0350');
    expect(ecrireKg(22.5)).toBe('22,5\u00a0kg');
    expect(ecrireKg(null)).toBe('à caler');
  });

  test('lit ce que je tape, virgule ou point', () => {
    expect(lireNombre('22,5')).toBe(22.5);
    expect(lireNombre('22.5')).toBe(22.5);
    expect(lireNombre('')).toBeNull();
    expect(lireNombre('plein')).toBeNull();
  });

  test('durées', () => {
    expect(ecrireDuree(90)).toBe('1 min 30');
    expect(ecrireDuree(45)).toBe('45 s');
    expect(ecrireChrono(92)).toBe('1:32');
  });
});
