import { ecrireNombre } from './textes';

// Les succès. 4 niveaux chacun, parce qu'un seul ce serait trop facile à finir.
// Bronze et argent viennent en s'y mettant. L'or se compte en mois, le platine en années.
// Quand on peut compter, l'or vaut au moins 5 fois l'argent, et le platine 3 fois l'or.
// J'ai passé plus de temps à trouver les noms qu'à faire du sport cette semaine.

export const NIVEAUX = ['bronze', 'argent', 'or', 'platine'] as const;
export type NomNiveau = (typeof NIVEAUX)[number];

export type Badge = {
  cle: string;
  nom: string;
  // Ce qu'il faut faire. {n} est remplacé par le palier, et {s} par un "s" s'il y en a plusieurs.
  but: string;
  icone: string;
  paliers: [number, number, number, number];
};

export const BADGES: Badge[] = [
  // --- La salle
  { cle: 'seances', nom: 'Habitué', but: '{n} séances terminées', icone: 'dumbbell', paliers: [5, 25, 150, 500] },
  { cle: 'tonnage', nom: 'Déménageur', but: '{n} kg soulevés en tout', icone: 'truck', paliers: [10000, 100000, 1000000, 4000000] },
  { cle: 'series', nom: 'Encore une', but: '{n} séries validées', icone: 'counter', paliers: [100, 500, 2500, 9000] },
  { cle: 'reps', nom: 'Métronome', but: '{n} reps en tout', icone: 'metronome', paliers: [1000, 10000, 50000, 150000] },
  { cle: 'records', nom: 'Casseur de records', but: '{n} records battus', icone: 'trophy', paliers: [3, 15, 100, 300] },
  { cle: 'semaines', nom: 'Inarrêtable', but: '{n} semaines d’affilée à 3 séances', icone: 'fire', paliers: [2, 6, 26, 52] },
  { cle: 'squat', nom: 'Cuisses d’acier', but: 'Un squat à {n} kg', icone: 'weight-lifter', paliers: [60, 100, 150, 200] },
  { cle: 'couche', nom: 'Bouclier', but: 'Un développé couché à {n} kg', icone: 'shield', paliers: [40, 70, 110, 140] },
  { cle: 'souleve', nom: 'Grue de chantier', but: 'Un soulevé de terre à {n} kg', icone: 'crane', paliers: [60, 110, 180, 230] },
  { cle: 'exos', nom: 'Touche-à-tout', but: '{n} exercices différents', icone: 'shape-plus', paliers: [10, 25, 70, 120] },
  { cle: 'jambes', nom: 'Jamais sans mes jambes', but: '{n} séances avec 3 exos de jambes', icone: 'shoe-sneaker', paliers: [3, 15, 75, 225] },
  { cle: 'matin', nom: 'Lève-tôt', but: '{n} séance{s} commencée{s} avant 9 h', icone: 'weather-sunset-up', paliers: [1, 10, 50, 150] },
  { cle: 'nuit', nom: 'Oiseau de nuit', but: '{n} séance{s} commencée{s} après 21 h', icone: 'owl', paliers: [1, 8, 40, 120] },
  { cle: 'weekend', nom: 'Pas de week-end', but: '{n} séances le samedi ou le dimanche', icone: 'calendar-weekend', paliers: [2, 10, 50, 150] },
  { cle: 'fantome', nom: 'Chasseur de fantôme', but: '{n} fois plus lourd que la même séance d’avant', icone: 'ghost', paliers: [1, 10, 50, 150] },
  { cle: 'retour', nom: 'Phénix', but: '{n} retour{s} après 2 semaines de pause', icone: 'bird', paliers: [1, 2, 5, 10] },
  { cle: 'anciennete', nom: 'Vétéran', but: '{n} jours depuis la première séance', icone: 'medal', paliers: [30, 180, 730, 1825] },
  { cle: 'commentaires', nom: 'Critique', but: '{n} notes laissées sur des exos', icone: 'comment-text', paliers: [3, 20, 100, 300] },
  // --- La bouffe
  { cle: 'repas', nom: 'Rien à cacher', but: '{n} repas notés', icone: 'silverware-fork-knife', paliers: [10, 100, 1000, 3000] },
  { cle: 'proteines', nom: 'Maçon', but: '{n} jours avec assez de protéines', icone: 'wall', paliers: [3, 20, 150, 500] },
  { cle: 'calories', nom: 'Tireur d’élite', but: '{n} jours pile dans les calories', icone: 'bullseye-arrow', paliers: [3, 20, 150, 500] },
  { cle: 'favoris', nom: 'Chef', but: '{n} repas favori{s} créé{s}', icone: 'chef-hat', paliers: [1, 4, 15, 30] },
  // --- Le quotidien
  { cle: 'eau', nom: 'Chameau', but: '{n} jours à 4 gourdes', icone: 'water', paliers: [3, 20, 150, 500] },
  { cle: 'creatine', nom: 'Horloge suisse', but: '{n} jours de créatine', icone: 'pill', paliers: [7, 30, 180, 600] },
  { cle: 'gainage', nom: 'Planche à voile', but: '{n} jours de gainage', icone: 'surfing', paliers: [5, 25, 150, 450] },
  { cle: 'cardio', nom: 'Gros moteur', but: '{n} minutes de cardio', icone: 'engine', paliers: [60, 500, 4000, 12000] },
  { cle: 'pas', nom: 'Semelles usées', but: '{n} pas en tout', icone: 'shoe-print', paliers: [50000, 500000, 3000000, 10000000] },
  { cle: 'grandeMarche', nom: 'Perdu en route', but: '{n} pas en un jour', icone: 'map-marker-distance', paliers: [8000, 12000, 30000, 45000] },
  { cle: 'sommeil', nom: 'Marmotte', but: '{n} nuits de 8 h', icone: 'sleep', paliers: [3, 20, 150, 500] },
  { cle: 'checkins', nom: 'Cher journal', but: '{n} check-ins du soir', icone: 'notebook', paliers: [5, 30, 200, 730] },
  { cle: 'pesees', nom: 'Face à la vérité', but: '{n} pesées', icone: 'scale-bathroom', paliers: [5, 30, 150, 450] },
  { cle: 'parfaites', nom: 'Sans faute', but: '{n} journée{s} parfaite{s}', icone: 'star-four-points', paliers: [1, 7, 50, 200] },
  // --- Le reste
  { cle: 'quetes', nom: 'Aventurier', but: '{n} quête{s} surprise{s} réussie{s}', icone: 'sword-cross', paliers: [1, 8, 50, 150] },
  { cle: 'sauvegardes', nom: 'Prudent', but: '{n} sauvegarde{s}', icone: 'content-save', paliers: [1, 5, 30, 100] },
  { cle: 'bavard', nom: 'Bavard', but: '{n} messages au coach', icone: 'chat', paliers: [3, 25, 150, 500] },
  { cle: 'bingo', nom: 'Bingo !', but: '{n} semaine{s} avec une ligne au bingo', icone: 'grid', paliers: [1, 6, 30, 100] },
  { cle: 'capsules', nom: 'Facteur temporel', but: '{n} capsule{s} enterrée{s}', icone: 'mailbox', paliers: [1, 3, 15, 45] },
  { cle: 'collection', nom: 'Collection complète', but: '{n} badges différents', icone: 'treasure-chest', paliers: [10, 25, 50, 62] },
  // --- La salle, mais je n'étais plus très sérieux
  { cle: 'biceps', nom: 'T-shirt trop petit', but: '{n} séries de biceps', icone: 'tshirt-crew', paliers: [20, 150, 1000, 3000] },
  { cle: 'mollets', nom: 'Les grands oubliés', but: '{n} séries de mollets', icone: 'stairs', paliers: [10, 80, 500, 1500] },
  { cle: 'tractions', nom: 'Cousin du gibbon', but: '{n} reps de tractions', icone: 'gymnastics', paliers: [20, 200, 1500, 5000] },
  { cle: 'barre', nom: 'La barre, toute nue', but: '{n} séries à la barre à vide', icone: 'minus-thick', paliers: [3, 20, 120, 400] },
  { cle: 'lundi', nom: 'Fête nationale du couché', but: '{n} développés couchés un lundi', icone: 'human-handsup', paliers: [2, 10, 50, 150] },
  { cle: 'centurion', nom: 'Centurion', but: '{n} reps dans une seule séance', icone: 'shield-sword', paliers: [100, 180, 320, 450] },
  { cle: 'squatteur', nom: 'Squatteur de salle', but: 'Une séance de {n} minutes', icone: 'home-clock', paliers: [45, 60, 110, 150] },
  { cle: 'eclair', nom: 'Garé en double file', but: '{n} séance{s} de moins de 30 minutes', icone: 'flash', paliers: [1, 8, 40, 120] },
  { cle: 'noel', nom: 'Père Noël musclé', but: '{n} séance{s} un 24, 25, 31 décembre ou 1er janvier', icone: 'pine-tree', paliers: [1, 2, 6, 12] },
  { cle: 'vendredi13', nom: 'Même pas peur', but: '{n} séance{s} un vendredi 13', icone: 'cat', paliers: [1, 2, 4, 7] },
  // --- Ce que la montre a vu
  // (Paris-Marseille à pied, c'est 775 km. L'or : l'aller-retour. Le platine : cinq fois. Bon courage.)
  { cle: 'montre', nom: 'Sous surveillance', but: '{n} jour{s} avec la montre au poignet', icone: 'watch', paliers: [1, 30, 180, 730] },
  { cle: 'distance', nom: 'Paris-Marseille', but: '{n} km à pied d’après la montre', icone: 'road-variant', paliers: [42, 200, 1550, 7750] },
  { cle: 'chauffage', nom: 'Chauffage d’appoint', but: '{n} kcal brûlées en tout', icone: 'radiator', paliers: [10000, 100000, 1000000, 3000000] },
  // --- Le frigo ne ment pas
  { cle: 'skyr', nom: 'Skyrologue', but: '{n} skyrs avalés', icone: 'cup', paliers: [3, 30, 200, 700] },
  { cle: 'oeufs', nom: 'Poule de luxe', but: '{n} fois des œufs', icone: 'egg', paliers: [5, 50, 300, 1000] },
  { cle: 'poulet', nom: 'Terreur du poulailler', but: '{n} fois du poulet', icone: 'food-drumstick', paliers: [5, 50, 300, 1000] },
  { cle: 'pizza', nom: 'Faute avouée', but: '{n} pizza{s} notée{s} quand même', icone: 'pizza', paliers: [1, 5, 30, 100] },
  { cle: 'collations', nom: 'Juste un petit truc', but: '{n} collations', icone: 'cookie', paliers: [5, 50, 400, 1200] },
  // --- Les bonnes excuses
  { cle: 'tribunal', nom: 'Client régulier', but: '{n} passage{s} au tribunal', icone: 'gavel', paliers: [1, 5, 30, 100] },
  { cle: 'flemme', nom: 'Flemme assumée', but: '{n} fois « la flemme », sans détour', icone: 'sofa', paliers: [1, 4, 20, 60] },
  { cle: 'pluie', nom: 'En sucre', but: '{n} séance{s} annulée{s} pour cause de pluie', icone: 'umbrella', paliers: [1, 3, 15, 45] },
  { cle: 'rattrapages', nom: 'Retour vers hier', but: '{n} check-in{s} rempli{s} en retard', icone: 'history', paliers: [1, 5, 30, 100] },
  { cle: 'dormeur', nom: 'La Belle au bois dormant', but: 'Une nuit de {n} heures', icone: 'bed', paliers: [9, 10, 12, 14] },
  { cle: 'moral', nom: 'Soleil portatif', but: '{n} jours avec le moral à 5/5', icone: 'white-balance-sunny', paliers: [3, 20, 120, 365] },
];

// "{n} séance{s} un vendredi 13" -> "1 séance un vendredi 13"
export function ecrireBut(badge: Badge, palier: number): string {
  return badge.but.replace('{n}', ecrireNombre(palier)).replaceAll('{s}', palier > 1 ? 's' : '');
}

export type Stats = Record<string, number>;

// 0 = rien du tout, 4 = platine
export function niveauAtteint(badge: Badge, stats: Stats): number {
  const valeur = stats[badge.cle] ?? 0;
  return badge.paliers.filter((palier) => valeur >= palier).length;
}

// Où on en est du prochain palier, entre 0 et 1. Platine = 1, il n'y a plus rien à attraper.
export function avancement(badge: Badge, stats: Stats, niveau: number): number {
  const prochain = badge.paliers[niveau];
  return prochain === undefined ? 1 : Math.min(1, (stats[badge.cle] ?? 0) / prochain);
}

export type BadgeGagne = { badge: Badge; niveau: number };

// Une ligne de la base : tel rang de tel badge, tombé tel jour
export type RangGagne = { cle: string; niveau: number; date: string };
