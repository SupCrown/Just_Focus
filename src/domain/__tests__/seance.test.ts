import planDeDepart from '../../data/planDeDepart.json';
import { Aliment, ideesDeProteines } from '../bouffe';
import { disquesParCote, seFaitALaBarre } from '../disques';
import { lirePlan } from '../lirePlan';
import { compterSeries, estimerMinutes, faireLeBilan, semainesDAffilee } from '../seance';

describe('disques', () => {
  test('la pile de chaque côté', () => {
    expect(disquesParCote(100)).toEqual([20, 20]);
    expect(disquesParCote(67.5)).toEqual([20, 2.5, 1.25]);
    expect(disquesParCote(20)).toEqual([]);
  });

  test('impossible : plus léger que la barre, ou pas les bons disques', () => {
    expect(disquesParCote(15)).toBeNull();
    expect(disquesParCote(61)).toBeNull();
  });

  test('pas de barre pour les haltères', () => {
    expect(seFaitALaBarre('Développé couché')).toBe(true);
    expect(seFaitALaBarre('Développé incliné haltères')).toBe(false);
  });
});

describe('durée et bilan', () => {
  const [lundi, , , jeudi] = lirePlan(planDeDepart).days;

  test('estime la séance de jambes', () => {
    expect(compterSeries(lundi)).toBe(16);
    expect(estimerMinutes(lundi)).toBe(50);
    expect(compterSeries(jeudi)).toBe(0);
  });

  const series = [
    { kg: 100, reps: 8, record: 0 },
    { kg: 105, reps: 8, record: 1 },
  ];

  test('tonnage, records et minutes', () => {
    expect(faireLeBilan(series, 0, 55 * 60000)).toEqual({
      series: 2,
      tonnage: 1640,
      records: 1,
      minutes: 55,
    });
  });

  test('une séance de 9 heures, c’est un oubli', () => {
    expect(faireLeBilan(series, 0, 9 * 3600000).minutes).toBeNull();
    expect(faireLeBilan(series, null, 1000).minutes).toBeNull();
  });
});

describe('semaines d’affilée', () => {
  const bonneSemaine = ['2026-12-07', '2026-12-09', '2026-12-11'];
  const semaineDAvant = ['2026-11-30', '2026-12-01', '2026-12-05'];

  test('la semaine en cours ne casse pas la série', () => {
    expect(semainesDAffilee([...semaineDAvant, ...bonneSemaine], '2026-12-15')).toBe(2);
  });

  test('elle compte dès la troisième séance', () => {
    const enCours = ['2026-12-14', '2026-12-15', '2026-12-16'];
    expect(semainesDAffilee([...bonneSemaine, ...enCours], '2026-12-16')).toBe(2);
  });

  test('un trou, et on repart de zéro', () => {
    expect(semainesDAffilee(semaineDAvant, '2026-12-15')).toBe(0);
    expect(semainesDAffilee([], '2026-12-15')).toBe(0);
  });
});

describe('idées de protéines', () => {
  const base = { id: 1, quantite: 100, unite: 'g' as const, glucides: null, lipides: null };
  const skyr: Aliment = { ...base, nom: 'Skyr', kcal: 60, proteines: 10 };
  const cacahuete: Aliment = { ...base, nom: 'Beurre de cacahuète', kcal: 600, proteines: 25 };

  test('propose du maigre, arrondi à 10 g', () => {
    expect(ideesDeProteines([cacahuete, skyr], 32)).toEqual([
      { nom: 'Skyr', quantite: 320, unite: 'g' },
    ]);
  });

  test('se tait le matin et quand c’est presque bon', () => {
    expect(ideesDeProteines([skyr], 160)).toEqual([]);
    expect(ideesDeProteines([skyr], 2)).toEqual([]);
  });
});
