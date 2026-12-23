import { ecrireIlYA } from '../dates';
import { JourResume, jourVide, remplissage } from '../jours';
import { codeBarres, ecrireTicket } from '../ticket';
import { juger, MOTIFS } from '../tribunal';

const OBJECTIF = { kcal: 2000, proteines: 150 };

const RIEN: JourResume = {
  date: '2026-12-23',
  seance: null,
  repos: false,
  series: 0,
  tonnage: 0,
  records: 0,
  kcal: 0,
  proteines: 0,
  gourdes: 0,
  sommeil: null,
  energie: null,
  moral: null,
  creatine: false,
  gainage: false,
  pas: 0,
  cardio: 0,
};

const TOUT: JourResume = {
  ...RIEN,
  seance: 'Jambes',
  series: 6,
  tonnage: 4200,
  records: 1,
  kcal: 2050,
  proteines: 155,
  gourdes: 4,
  sommeil: 8,
  energie: 4,
  moral: 5,
};

describe('remplissage', () => {
  test('0 quand il n’y a rien, 100 quand il y a tout', () => {
    expect(jourVide(RIEN)).toBe(true);
    expect(remplissage(RIEN, OBJECTIF)).toBe(0);
    // Un jour de repos sans rien noter ne rapporte pas de points gratuits. J'ai essayé.
    expect(remplissage({ ...RIEN, repos: true }, OBJECTIF)).toBe(0);
    expect(remplissage(TOUT, OBJECTIF)).toBe(100);
  });

  test('ne dépasse jamais 100, même avec 9 gourdes', () => {
    const trop = { ...TOUT, gourdes: 9, proteines: 400, sommeil: 12 };
    expect(remplissage(trop, OBJECTIF)).toBe(100);
  });
});

describe('ticket', () => {
  const texte = (jour: JourResume, exos: Parameters<typeof ecrireTicket>[1] = []) =>
    JSON.stringify(ecrireTicket(jour, exos, OBJECTIF));

  test('facture les exos au poids, ou aux reps sans charge', () => {
    const exos = [
      { nom: 'Squat', series: [{ kg: 100, reps: 10 }, { kg: 100, reps: 8 }] },
      { nom: 'Pompes', series: [{ kg: 0, reps: 20 }] },
      { nom: 'Mollets', series: [] },
    ];
    const ticket = texte(TOUT, exos);
    expect(ticket).toContain('2x Squat');
    expect(ticket).toContain('800');
    expect(ticket).toContain('20 reps');
    expect(ticket).not.toContain('Mollets');
  });

  test('dit quand le check-in manque', () => {
    expect(texte(RIEN)).toContain('Oublié en caisse');
    expect(texte(TOUT)).not.toContain('Oublié en caisse');
    expect(texte(TOUT)).toContain('★★★★☆');
  });

  test('le code-barres change avec la date', () => {
    expect(codeBarres('2026-12-23')).not.toEqual(codeBarres('2026-12-24'));
  });
});

describe('tribunal', () => {
  test('tout le monde a droit à un verdict', () => {
    for (const { valeur } of MOTIFS) {
      const verdict = juger(valeur, '2026-12-23', 1);
      expect(verdict.decision).not.toBe('');
      expect(verdict.texte).not.toBe('');
    }
  });

  test('malade ou blessé, c’est relaxe à tous les coups', () => {
    for (const motif of ['malade', 'mal'] as const) {
      const verdict = juger(motif, '2026-12-23', 12);
      expect(verdict.decision).toBe('Relaxe');
      expect(verdict.texte).toContain('médecin');
      expect(verdict.texte).not.toContain('greffier');
    }
  });

  test('le greffier remarque les habitudes', () => {
    expect(juger('flemme', '2026-12-23', 1).texte).not.toContain('greffier');
    expect(juger('flemme', '2026-12-23', 3).texte).toContain('3e fois');
  });
});

test('il y a combien de jours', () => {
  expect([0, 1, 4, -1, -3].map(ecrireIlYA)).toEqual([
    "Aujourd'hui",
    'Hier',
    'Il y a 4 jours',
    'Demain',
    'Dans 3 jours',
  ]);
});
