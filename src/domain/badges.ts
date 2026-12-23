// Les succès. 4 niveaux chacun, parce qu'un seul ce serait trop facile à finir.
// J'ai passé plus de temps à trouver les noms qu'à faire du sport cette semaine.

export const NIVEAUX = ['bronze', 'argent', 'or', 'platine'] as const;
export type NomNiveau = (typeof NIVEAUX)[number];

export type Badge = {
  cle: string;
  nom: string;
  // Ce qu'il faut faire. {n} est remplacé par le palier.
  but: string;
  icone: string;
  paliers: [number, number, number, number];
};

export const BADGES: Badge[] = [
  // --- La salle
  { cle: 'seances', nom: 'Habitué', but: '{n} séances terminées', icone: 'dumbbell', paliers: [5, 25, 100, 300] },
  { cle: 'tonnage', nom: 'Déménageur', but: '{n} kg soulevés en tout', icone: 'truck', paliers: [10000, 100000, 500000, 2000000] },
  { cle: 'series', nom: 'Encore une', but: '{n} séries validées', icone: 'counter', paliers: [100, 500, 2000, 6000] },
  { cle: 'reps', nom: 'Métronome', but: '{n} reps en tout', icone: 'metronome', paliers: [1000, 10000, 40000, 100000] },
  { cle: 'records', nom: 'Casseur de records', but: '{n} records battus', icone: 'trophy', paliers: [3, 15, 50, 150] },
  { cle: 'semaines', nom: 'Inarrêtable', but: '{n} semaines d’affilée à 3 séances', icone: 'fire', paliers: [2, 6, 16, 40] },
  { cle: 'squat', nom: 'Cuisses d’acier', but: 'Un squat à {n} kg', icone: 'weight-lifter', paliers: [60, 100, 140, 180] },
  { cle: 'couche', nom: 'Bouclier', but: 'Un développé couché à {n} kg', icone: 'shield', paliers: [40, 70, 100, 130] },
  { cle: 'souleve', nom: 'Grue de chantier', but: 'Un soulevé de terre à {n} kg', icone: 'crane', paliers: [60, 110, 160, 210] },
  { cle: 'exos', nom: 'Touche-à-tout', but: '{n} exercices différents', icone: 'shape-plus', paliers: [10, 25, 50, 90] },
  { cle: 'jambes', nom: 'Jamais sans mes jambes', but: '{n} séances avec 3 exos de jambes', icone: 'shoe-sneaker', paliers: [3, 15, 50, 120] },
  { cle: 'matin', nom: 'Lève-tôt', but: '{n} séances commencées avant 9 h', icone: 'weather-sunset-up', paliers: [1, 10, 30, 80] },
  { cle: 'nuit', nom: 'Oiseau de nuit', but: '{n} séances commencées après 21 h', icone: 'owl', paliers: [1, 8, 25, 60] },
  { cle: 'weekend', nom: 'Pas de week-end', but: '{n} séances le samedi ou le dimanche', icone: 'calendar-weekend', paliers: [2, 10, 30, 80] },
  { cle: 'fantome', nom: 'Chasseur de fantôme', but: '{n} fois plus lourd que la même séance d’avant', icone: 'ghost', paliers: [1, 10, 40, 100] },
  { cle: 'retour', nom: 'Phénix', but: '{n} retours après 2 semaines de pause', icone: 'bird', paliers: [1, 2, 3, 5] },
  { cle: 'anciennete', nom: 'Vétéran', but: '{n} jours depuis la première séance', icone: 'medal', paliers: [30, 180, 365, 1095] },
  { cle: 'commentaires', nom: 'Critique', but: '{n} notes laissées sur des exos', icone: 'comment-text', paliers: [3, 20, 60, 150] },
  // --- La bouffe
  { cle: 'repas', nom: 'Rien à cacher', but: '{n} repas notés', icone: 'silverware-fork-knife', paliers: [10, 100, 400, 1200] },
  { cle: 'proteines', nom: 'Maçon', but: '{n} jours avec assez de protéines', icone: 'wall', paliers: [3, 20, 75, 200] },
  { cle: 'calories', nom: 'Tireur d’élite', but: '{n} jours pile dans les calories', icone: 'bullseye-arrow', paliers: [3, 20, 75, 200] },
  { cle: 'favoris', nom: 'Chef', but: '{n} repas favoris créés', icone: 'chef-hat', paliers: [1, 4, 8, 15] },
  // --- Le quotidien
  { cle: 'eau', nom: 'Chameau', but: '{n} jours à 4 gourdes', icone: 'water', paliers: [3, 20, 75, 200] },
  { cle: 'creatine', nom: 'Horloge suisse', but: '{n} jours de créatine', icone: 'pill', paliers: [7, 30, 100, 300] },
  { cle: 'gainage', nom: 'Planche à voile', but: '{n} jours de gainage', icone: 'surfing', paliers: [5, 25, 80, 200] },
  { cle: 'cardio', nom: 'Gros moteur', but: '{n} minutes de cardio', icone: 'engine', paliers: [60, 500, 2000, 6000] },
  { cle: 'pas', nom: 'Semelles usées', but: '{n} pas en tout', icone: 'shoe-print', paliers: [50000, 500000, 2000000, 6000000] },
  { cle: 'grandeMarche', nom: 'Perdu en route', but: '{n} pas en un jour', icone: 'map-marker-distance', paliers: [8000, 12000, 20000, 30000] },
  { cle: 'sommeil', nom: 'Marmotte', but: '{n} nuits de 8 h', icone: 'sleep', paliers: [3, 20, 75, 200] },
  { cle: 'checkins', nom: 'Cher journal', but: '{n} check-ins du soir', icone: 'notebook', paliers: [5, 30, 120, 365] },
  { cle: 'pesees', nom: 'Face à la vérité', but: '{n} pesées', icone: 'scale-bathroom', paliers: [5, 30, 100, 250] },
  { cle: 'parfaites', nom: 'Sans faute', but: '{n} journées parfaites', icone: 'star-four-points', paliers: [1, 7, 30, 100] },
  // --- Le reste
  { cle: 'quetes', nom: 'Aventurier', but: '{n} quêtes surprises réussies', icone: 'sword-cross', paliers: [1, 8, 30, 80] },
  { cle: 'sauvegardes', nom: 'Prudent', but: '{n} sauvegardes', icone: 'content-save', paliers: [1, 5, 15, 40] },
  { cle: 'bavard', nom: 'Bavard', but: '{n} messages au coach', icone: 'chat', paliers: [3, 25, 100, 300] },
];

export type Stats = Record<string, number>;

// 0 = rien du tout, 4 = platine
export function niveauAtteint(badge: Badge, stats: Stats): number {
  const valeur = stats[badge.cle] ?? 0;
  return badge.paliers.filter((palier) => valeur >= palier).length;
}

export type BadgeGagne = { badge: Badge; niveau: number };
