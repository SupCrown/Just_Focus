import glyphes from '@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json';

import { avancement, BADGES, ecrireBut, niveauAtteint } from '../badges';
import { CATALOGUE } from '../catalogue';
import { ajouterJours, joursEntre } from '../dates';
import { ecrireMotDuSoir, Journal } from '../motDuSoir';
import { joursDeQuete, queteDuJour, QUETES } from '../quetes';

describe('badges', () => {
  test('les paliers montent toujours, et pas deux fois la même clé', () => {
    for (const { paliers, but } of BADGES) {
      expect([...paliers].sort((a, b) => a - b)).toEqual(paliers);
      expect(new Set(paliers).size).toBe(4);
      expect(but).toContain('{n}');
    }
    expect(new Set(BADGES.map((b) => b.cle)).size).toBe(BADGES.length);
  });

  test('l’or est loin de l’argent, et le platine loin de l’or', () => {
    // Ceux-là ne se comptent pas à l'infini : une charge, une seule nuit, 4 fêtes par an...
    const aPart = [
      ...['squat', 'couche', 'souleve', 'exos', 'semaines', 'retour', 'anciennete', 'favoris'],
      ...['grandeMarche', 'collection', 'centurion', 'squatteur', 'noel', 'vendredi13', 'dormeur'],
    ];
    for (const { cle, paliers } of BADGES.filter((b) => !aPart.includes(b.cle))) {
      const [, argent, or, platine] = paliers;
      expect([cle, or >= argent * 5, platine >= or * 3]).toEqual([cle, true, true]);
    }
  });

  test('le platine reste possible', () => {
    const platine = (cle: string) => BADGES.find((b) => b.cle === cle)!.paliers[3];
    expect(platine('collection')).toBeLessThanOrEqual(BADGES.length);
    expect(platine('exos')).toBeLessThanOrEqual(CATALOGUE.length);
  });

  test('un seul, pas de "s"', () => {
    const chat = BADGES.find((b) => b.cle === 'vendredi13')!;
    expect(ecrireBut(chat, 1)).toBe('1 séance un vendredi 13');
    expect(ecrireBut(chat, 3)).toBe('3 séances un vendredi 13');
    for (const badge of BADGES.filter((b) => b.paliers[0] === 1)) {
      expect(ecrireBut(badge, 1)).not.toMatch(/^1 (?!fois|repas)\S+s /);
    }
  });

  test('du bronze au platine', () => {
    const [habitue] = BADGES;
    const niveaux = [0, 4, 5, 25, 150, 499, 500].map((n) => niveauAtteint(habitue, { seances: n }));
    expect(niveaux).toEqual([0, 0, 1, 2, 3, 3, 4]);
  });

  test('l’avancement vise le prochain palier, pas le dernier', () => {
    const [habitue] = BADGES;
    expect(avancement(habitue, { seances: 4 }, 0)).toBe(0.8);
    expect(avancement(habitue, { seances: 5 }, 1)).toBe(0.2);
    expect(avancement(habitue, { seances: 999 }, 4)).toBe(1);
  });

  test('chaque icône existe vraiment', () => {
    // Une icône mal écrite s'affiche comme un point d'interrogation. Ça m'est arrivé. Pendant une heure.
    expect(BADGES.filter((b) => !(b.icone in glyphes)).map((b) => b.icone)).toEqual([]);
  });
});

describe('quêtes', () => {
  const lundis = Array.from({ length: 100 }, (_, i) => ajouterJours('2026-01-05', i * 7));

  test('deux par semaine, jamais deux jours de suite dans la semaine', () => {
    for (const lundi of lundis) {
      const [un, deux] = joursDeQuete(lundi);
      expect(joursEntre(un, deux)).toBeGreaterThanOrEqual(2);
      const jours = Array.from({ length: 7 }, (_, i) => ajouterJours(lundi, i));
      expect(jours.filter((jour) => queteDuJour(jour))).toEqual([un, deux]);
    }
  });

  test('toutes les quêtes passent avant d’en revoir une', () => {
    const vues = lundis.flatMap(joursDeQuete).map((jour) => queteDuJour(jour)!.cle);
    expect(new Set(vues.slice(0, QUETES.length)).size).toBe(QUETES.length);
  });

  test('la quête du jour ne change pas si on rouvre l’app', () => {
    const [jour] = joursDeQuete('2026-12-21');
    expect(queteDuJour(jour)).toEqual(queteDuJour(jour));
  });
});

describe('mot du soir', () => {
  const journal: Journal = {
    date: '2026-12-23',
    seance: null,
    seancePrevue: false,
    repasNotes: 3,
    kcal: 2300,
    objectifKcal: 2350,
    proteines: 160,
    objectifProteines: 160,
    gourdes: 4,
    sommeil: 8,
    energie: 4,
    moral: 4,
    douleur: null,
    joursDeMoralBas: 0,
  };

  test('une bonne journée', () => {
    const mot = ecrireMotDuSoir(journal);
    expect(mot).toContain('Jour de repos');
    expect(mot).toContain('pile dans l’objectif');
    expect(mot).toContain('Protéines validées');
    expect(mot).toContain('au vert');
  });

  test('parle de la séance et des records', () => {
    const seance = { nom: 'Jambes', series: 16, tonnage: 8200, records: 2 };
    expect(ecrireMotDuSoir({ ...journal, seance })).toContain('2 records');
  });

  test('donne un conseil précis quand il manque quelque chose', () => {
    expect(ecrireMotDuSoir({ ...journal, proteines: 100 })).toContain('60 g de protéines');
    expect(ecrireMotDuSoir({ ...journal, sommeil: 5.5 })).toContain('5,5 h de sommeil');
    expect(ecrireMotDuSoir({ ...journal, repasNotes: 0 })).toContain('Rien de noté');
  });

  test('le moral et la douleur passent avant l’eau', () => {
    const mot = ecrireMotDuSoir({ ...journal, gourdes: 0, joursDeMoralBas: 6, moral: 1 });
    expect(mot).toContain('médecin');
    expect(mot).not.toContain('gourde');
    expect(ecrireMotDuSoir({ ...journal, douleur: 'genou' })).toContain('genou');
  });
});
