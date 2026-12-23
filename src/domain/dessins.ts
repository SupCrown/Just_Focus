// Les bonshommes. Chacun est un squelette de quelques points sur une grille de 100 × 100,
// x vers la droite, y vers le bas. Le sol est à y = 94.
// Fait à la main, sur papier quadrillé, en mimant les mouvements dans ma chambre.
// Mon voisin d'en face a des questions.

type Point = [number, number];
type Ligne = [number, number, number, number];
type Rond = [number, number, number];

export type Pose = {
  tete: Point;
  // Chaque membre est une suite de points reliés : épaule, hanche, genou, pied...
  membres: Point[][];
  // Jaune : ce qu'on soulève
  barres?: Ligne[];
  disques?: Rond[];
  cables?: Ligne[];
  // Gris : les bancs et les machines
  bancs?: Ligne[];
};

export type Dessin = {
  poses: [Pose] | [Pose, Pose];
  conseil: string;
};

// ---------- Des morceaux qui reviennent souvent ----------

const JAMBE_DEBOUT: Point[] = [[50, 49], [51, 71], [50, 91], [58, 92]];
const DEBOUT: Point[] = [[50, 22], ...JAMBE_DEBOUT];
const BANC: Ligne[] = [[18, 68, 62, 68], [24, 68, 24, 92], [56, 68, 56, 92]];
const COUCHE: Point[] = [[28, 61], [56, 61], [72, 62], [73, 90], [81, 92]];
const DOSSIER: Ligne[] = [[38, 73, 24, 38], [38, 73, 58, 73], [48, 73, 48, 92]];
const POTEAU: Ligne[] = [[92, 6, 92, 92]];

// Vu de face : le bras et la jambe de droite sont le miroir de ceux de gauche
const miroir = (points: Point[]): Point[] => points.map(([x, y]) => [100 - x, y]);
const deuxCotes = (...membres: Point[][]): Point[][] => membres.flatMap((m) => [m, miroir(m)]);
const miroirRond = ([x, y, r]: Rond): Rond => [100 - x, y, r];

const face = (bras: Point[], haut = 28, assis = false): Point[][] => [
  [[41, haut], [59, haut]],
  [[50, haut], [50, haut + 27]],
  ...deuxCotes(bras),
  ...deuxCotes(
    assis
      ? [[47, haut + 27], [37, haut + 34], [37, 92]]
      : [[47, haut + 27], [44, haut + 45], [43, 92]]
  ),
];

export const DESSINS = {
  squat: {
    conseil: 'Descends en poussant les fesses en arrière, genoux dans l’axe des pieds, dos gainé.',
    poses: [
      {
        tete: [53, 11],
        membres: [DEBOUT, [[50, 24], [41, 33], [45, 22]]],
        disques: [[45, 21, 10]],
      },
      {
        tete: [61, 37],
        membres: [
          [[53, 47], [37, 70], [63, 72], [52, 91], [60, 92]],
          [[53, 48], [44, 57], [48, 46]],
        ],
        disques: [[48, 45, 10]],
      },
    ],
  },
  gobelet: {
    conseil: 'La charge reste collée à la poitrine. Buste droit, coudes entre les genoux en bas.',
    poses: [
      { tete: [52, 11], membres: [DEBOUT, [[50, 24], [57, 37], [61, 27]]], disques: [[62, 26, 6]] },
      {
        tete: [56, 34],
        membres: [
          [[51, 45], [38, 70], [63, 71], [52, 91], [60, 92]],
          [[51, 47], [57, 60], [63, 50]],
        ],
        disques: [[64, 49, 6]],
      },
    ],
  },
  presse: {
    conseil: 'Bas du dos collé au dossier. Descends tant qu’il ne décolle pas, ne verrouille pas les genoux.',
    poses: [
      {
        tete: [18, 42],
        membres: [
          [[22, 53], [34, 79], [51, 64], [67, 49]],
          [[22, 55], [28, 68], [37, 74]],
        ],
        bancs: [[14, 50, 28, 82], [28, 84, 44, 84]],
        barres: [[60, 40, 77, 57]],
      },
      {
        tete: [18, 42],
        membres: [
          [[22, 53], [34, 79], [37, 57], [57, 57]],
          [[22, 55], [28, 68], [37, 74]],
        ],
        bancs: [[14, 50, 28, 82], [28, 84, 44, 84]],
        barres: [[52, 48, 69, 65]],
      },
    ],
  },
  fente: {
    conseil: 'Grand pas, buste droit. Le genou arrière frôle le sol, le poids est sur le talon avant.',
    poses: [
      { tete: [51, 11], membres: [DEBOUT, [[50, 24], [51, 38], [51, 51]]], disques: [[51, 54, 5]] },
      {
        tete: [49, 25],
        membres: [
          [[48, 37], [46, 64], [66, 70], [66, 91], [74, 92]],
          [[46, 64], [38, 85], [20, 86], [16, 92]],
          [[48, 39], [49, 53], [49, 66]],
        ],
        disques: [[49, 69, 5]],
      },
    ],
  },
  bulgare: {
    conseil: 'Pied arrière sur le banc. Tout le travail est dans la jambe avant, celui de derrière équilibre.',
    poses: [
      {
        tete: [53, 11],
        membres: [
          [[51, 23], [50, 50], [57, 71], [56, 91], [64, 92]],
          [[50, 50], [40, 71], [20, 68]],
          [[51, 25], [53, 39], [53, 52]],
        ],
        disques: [[53, 55, 5]],
        bancs: [[8, 74, 28, 74], [12, 74, 12, 92], [24, 74, 24, 92]],
      },
      {
        tete: [52, 27],
        membres: [
          [[49, 39], [45, 66], [66, 71], [57, 91], [65, 92]],
          [[45, 66], [36, 86], [19, 69]],
          [[49, 41], [51, 55], [51, 68]],
        ],
        disques: [[51, 71, 5]],
        bancs: [[8, 74, 28, 74], [12, 74, 12, 92], [24, 74, 24, 92]],
      },
    ],
  },
  marche: {
    conseil: 'Pousse avec la jambe du haut, sans tricher avec un élan de celle du bas.',
    poses: [
      {
        tete: [45, 17],
        membres: [
          [[43, 29], [41, 55], [60, 54], [60, 71], [68, 72]],
          [[41, 55], [38, 73], [34, 91], [42, 92]],
          [[43, 31], [43, 44], [42, 57]],
        ],
        disques: [[42, 60, 5]],
        bancs: [[52, 77, 80, 77], [56, 77, 56, 92], [76, 77, 76, 92]],
      },
      {
        tete: [62, 7],
        membres: [
          [[61, 17], [61, 39], [62, 56], [61, 71], [69, 72]],
          [[61, 39], [56, 55], [55, 71]],
          [[61, 19], [62, 31], [62, 42]],
        ],
        disques: [[62, 45, 5]],
        bancs: [[52, 77, 80, 77], [56, 77, 56, 92], [76, 77, 76, 92]],
      },
    ],
  },
  legExtension: {
    conseil: 'Tends les jambes sans à-coup et retiens la descente. Reste assis au fond.',
    poses: [
      {
        tete: [31, 24],
        membres: [[[30, 36], [34, 62], [56, 62], [54, 83], [62, 85]], [[30, 38], [35, 51], [41, 62]]],
        disques: [[60, 79, 5]],
        bancs: [[22, 34, 28, 68], [28, 69, 54, 69], [42, 69, 42, 92]],
      },
      {
        tete: [31, 24],
        membres: [[[30, 36], [34, 62], [56, 62], [77, 58], [79, 50]], [[30, 38], [35, 51], [41, 62]]],
        disques: [[74, 52, 5]],
        bancs: [[22, 34, 28, 68], [28, 69, 54, 69], [42, 69, 42, 92]],
      },
    ],
  },
  legCurl: {
    conseil: 'Hanches collées au banc. Ramène les talons vers les fesses, redescends lentement.',
    poses: [
      {
        tete: [12, 52],
        membres: [[[22, 56], [50, 57], [70, 58], [90, 58]], [[22, 57], [18, 70], [28, 76]]],
        disques: [[88, 51, 5]],
        bancs: [[16, 65, 68, 65], [24, 65, 24, 92], [60, 65, 60, 92]],
      },
      {
        tete: [12, 52],
        membres: [[[22, 56], [50, 57], [70, 58], [64, 38]], [[22, 57], [18, 70], [28, 76]]],
        disques: [[57, 38, 5]],
        bancs: [[16, 65, 68, 65], [24, 65, 24, 92], [60, 65, 60, 92]],
      },
    ],
  },
  legCurlAssis: {
    conseil: 'Dos plaqué, cale bien les cuisses. Tire les talons sous le siège.',
    poses: [
      {
        tete: [31, 24],
        membres: [[[30, 36], [34, 62], [56, 62], [77, 60], [79, 52]], [[30, 38], [35, 51], [41, 62]]],
        disques: [[74, 67, 5]],
        bancs: [[22, 34, 28, 68], [28, 69, 54, 69], [42, 69, 42, 92]],
      },
      {
        tete: [31, 24],
        membres: [[[30, 36], [34, 62], [56, 62], [51, 83], [59, 85]], [[30, 38], [35, 51], [41, 62]]],
        disques: [[44, 82, 5]],
        bancs: [[22, 34, 28, 68], [28, 69, 54, 69], [40, 69, 34, 92]],
      },
    ],
  },
  roumain: {
    conseil: 'Jambes presque tendues, recule les fesses. La barre glisse le long des cuisses, dos plat.',
    poses: [
      { tete: [51, 11], membres: [DEBOUT, [[50, 24], [53, 38], [56, 51]]], disques: [[57, 52, 10]] },
      {
        tete: [75, 37],
        membres: [
          [[65, 42], [38, 51], [53, 71], [50, 91], [58, 92]],
          [[64, 43], [63, 57], [62, 70]],
        ],
        disques: [[62, 72, 10]],
      },
    ],
  },
  souleve: {
    conseil: 'Barre contre les tibias, dos plat, pousse le sol avec les jambes avant de tirer.',
    poses: [
      {
        tete: [67, 36],
        membres: [
          [[58, 45], [37, 64], [59, 73], [50, 91], [58, 92]],
          [[58, 46], [59, 62], [60, 78]],
        ],
        disques: [[60, 81, 11]],
      },
      { tete: [51, 11], membres: [DEBOUT, [[50, 24], [53, 38], [56, 51]]], disques: [[57, 53, 11]] },
    ],
  },
  hipThrust: {
    conseil: 'Haut du dos sur le banc, menton rentré. Monte jusqu’à l’alignement et serre une seconde.',
    poses: [
      {
        tete: [14, 55],
        membres: [
          [[24, 61], [44, 80], [62, 67], [64, 90], [72, 92]],
          [[25, 63], [31, 75], [42, 73]],
        ],
        disques: [[45, 72, 9]],
        bancs: [[6, 70, 28, 70], [10, 70, 10, 92], [24, 70, 24, 92]],
      },
      {
        tete: [14, 55],
        membres: [
          [[24, 61], [49, 63], [69, 66], [68, 90], [76, 92]],
          [[25, 63], [34, 70], [45, 57]],
        ],
        disques: [[49, 54, 9]],
        bancs: [[6, 70, 28, 70], [10, 70, 10, 92], [24, 70, 24, 92]],
      },
    ],
  },
  abducteurs: {
    conseil: 'Écarte les genoux sans te balancer. Tiens une seconde ouvert, reviens doucement.',
    poses: [
      {
        tete: [50, 20],
        membres: [
          [[41, 32], [59, 32]],
          [[50, 32], [50, 59]],
          ...deuxCotes([[41, 32], [35, 46], [40, 59]], [[47, 59], [46, 73], [46, 92]]),
        ],
        barres: [[40, 66, 40, 80], [60, 66, 60, 80]],
        bancs: [[32, 66, 68, 66]],
      },
      {
        tete: [50, 20],
        membres: [
          [[41, 32], [59, 32]],
          [[50, 32], [50, 59]],
          ...deuxCotes([[41, 32], [35, 46], [40, 59]], [[47, 59], [29, 70], [25, 91]]),
        ],
        barres: [[21, 64, 21, 78], [79, 64, 79, 78]],
        bancs: [[32, 66, 68, 66]],
      },
    ],
  },
  adducteurs: {
    conseil: 'Ramène les genoux l’un vers l’autre, sans claquer la machine.',
    poses: [
      {
        tete: [50, 20],
        membres: [
          [[41, 32], [59, 32]],
          [[50, 32], [50, 59]],
          ...deuxCotes([[41, 32], [35, 46], [40, 59]], [[47, 59], [29, 70], [25, 91]]),
        ],
        barres: [[36, 72, 36, 84], [64, 72, 64, 84]],
        bancs: [[32, 66, 68, 66]],
      },
      {
        tete: [50, 20],
        membres: [
          [[41, 32], [59, 32]],
          [[50, 32], [50, 59]],
          ...deuxCotes([[41, 32], [35, 46], [40, 59]], [[47, 59], [43, 73], [43, 92]]),
        ],
        barres: [[50, 70, 50, 82]],
        bancs: [[32, 66, 68, 66]],
      },
    ],
  },
  kickback: {
    conseil: 'Buste fixe et gainé. C’est la fesse qui pousse la jambe, pas le dos qui se cambre.',
    poses: [
      {
        tete: [62, 14],
        membres: [
          [[57, 25], [48, 50], [49, 71], [48, 91], [56, 92]],
          [[48, 50], [56, 70], [54, 88]],
          [[57, 27], [68, 37], [80, 36]],
        ],
        cables: [[54, 88, 90, 88]],
        bancs: [[84, 20, 84, 92]],
      },
      {
        tete: [62, 14],
        membres: [
          [[57, 25], [48, 50], [49, 71], [48, 91], [56, 92]],
          [[48, 50], [31, 64], [15, 76]],
          [[57, 27], [68, 37], [80, 36]],
        ],
        cables: [[15, 76, 90, 88]],
        bancs: [[84, 20, 84, 92]],
      },
    ],
  },
  mollets: {
    conseil: 'Talon bien bas, puis monte tout en haut sur la pointe. Une pause en haut, pas de rebond.',
    poses: [
      {
        tete: [50, 14],
        membres: [[[50, 25], [50, 51], [50, 71], [49, 90], [59, 85]], [[50, 27], [58, 37], [57, 25]]],
        barres: [[42, 22, 60, 22]],
        bancs: [[56, 90, 72, 90]],
      },
      {
        tete: [51, 5],
        membres: [[[51, 16], [51, 42], [51, 62], [53, 78], [60, 85]], [[51, 18], [59, 28], [58, 16]]],
        barres: [[43, 13, 61, 13]],
        bancs: [[56, 90, 72, 90]],
      },
    ],
  },
  molletsAssis: {
    conseil: 'Même chose que debout : descends vraiment, monte vraiment, sans rebondir.',
    poses: [
      {
        tete: [32, 22],
        membres: [[[31, 34], [32, 61], [53, 63], [51, 88], [60, 83]], [[31, 36], [39, 48], [49, 55]]],
        barres: [[45, 55, 62, 55]],
        bancs: [[22, 68, 42, 68], [32, 68, 32, 92], [57, 88, 72, 88]],
      },
      {
        tete: [32, 22],
        membres: [[[31, 34], [32, 61], [53, 55], [54, 76], [61, 83]], [[31, 36], [39, 46], [49, 47]]],
        barres: [[45, 47, 62, 47]],
        bancs: [[22, 68, 42, 68], [32, 68, 32, 92], [57, 88, 72, 88]],
      },
    ],
  },
  couche: {
    conseil: 'Omoplates serrées, pieds au sol. La barre descend en bas des pecs, coudes pas trop ouverts.',
    poses: [
      {
        tete: [17, 59],
        membres: [COUCHE, [[29, 60], [30, 45], [31, 30]]],
        disques: [[31, 28, 11]],
        bancs: BANC,
      },
      {
        tete: [17, 59],
        membres: [COUCHE, [[29, 61], [40, 66], [35, 52]]],
        disques: [[35, 49, 11]],
        bancs: BANC,
      },
    ],
  },
  coucheHalteres: {
    conseil: 'Comme à la barre, avec plus d’amplitude. Les haltères se rapprochent en haut sans se cogner.',
    poses: [
      {
        tete: [17, 59],
        membres: [COUCHE, [[29, 60], [30, 45], [31, 31]]],
        disques: [[31, 28, 6]],
        bancs: BANC,
      },
      {
        tete: [17, 59],
        membres: [COUCHE, [[29, 61], [41, 67], [38, 53]]],
        disques: [[38, 50, 6]],
        bancs: BANC,
      },
    ],
  },
  presseAssis: {
    conseil: 'Dos plaqué, poignées à hauteur des pecs. Pousse sans décoller les épaules du dossier.',
    poses: [
      {
        tete: [35, 24],
        membres: [[[34, 36], [36, 63], [57, 65], [57, 90], [65, 92]], [[34, 40], [30, 53], [44, 46]]],
        barres: [[46, 36, 46, 54]],
        bancs: [[26, 30, 29, 70], [29, 71, 52, 71], [40, 71, 40, 92]],
      },
      {
        tete: [35, 24],
        membres: [[[34, 36], [36, 63], [57, 65], [57, 90], [65, 92]], [[34, 40], [49, 44], [64, 44]]],
        barres: [[66, 34, 66, 52]],
        bancs: [[26, 30, 29, 70], [29, 71, 52, 71], [40, 71, 40, 92]],
      },
    ],
  },
  incline: {
    conseil: 'Banc à 30°, pas plus, sinon ce sont les épaules qui font tout. Descends en haut des pecs.',
    poses: [
      {
        tete: [23, 32],
        membres: [[[30, 43], [43, 67], [63, 68], [63, 90], [71, 92]], [[31, 44], [38, 30], [45, 17]]],
        disques: [[46, 14, 6]],
        bancs: DOSSIER,
      },
      {
        tete: [23, 32],
        membres: [[[30, 43], [43, 67], [63, 68], [63, 90], [71, 92]], [[31, 45], [40, 56], [46, 41]]],
        disques: [[47, 38, 6]],
        bancs: DOSSIER,
      },
    ],
  },
  pompes: {
    conseil: 'Corps droit comme une planche, coudes à 45°. La poitrine descend, pas juste la tête.',
    poses: [
      {
        tete: [16, 54],
        membres: [
          [[26, 60], [53, 72], [71, 80], [89, 88], [91, 92]],
          [[26, 61], [27, 76], [26, 91]],
        ],
      },
      {
        tete: [16, 74],
        membres: [
          [[26, 79], [54, 84], [72, 87], [89, 89], [91, 92]],
          [[26, 80], [39, 76], [27, 91]],
        ],
      },
    ],
  },
  dips: {
    conseil: 'Épaules basses, buste un peu penché. Descends jusqu’à avoir les bras à angle droit.',
    poses: [
      {
        tete: [52, 11],
        membres: [
          [[51, 23], [48, 50], [51, 69], [38, 79]],
          [[51, 25], [49, 39], [51, 52]],
        ],
        barres: [[36, 55, 72, 55]],
        bancs: [[66, 58, 66, 92]],
      },
      {
        tete: [58, 26],
        membres: [
          [[54, 37], [47, 63], [50, 81], [36, 88]],
          [[54, 39], [38, 41], [50, 53]],
        ],
        barres: [[36, 55, 72, 55]],
        bancs: [[66, 58, 66, 92]],
      },
    ],
  },
  ecarte: {
    conseil: 'Coudes légèrement pliés et bloqués. Imagine que tu serres un arbre dans tes bras.',
    poses: [
      {
        tete: [50, 24],
        membres: face([[41, 37], [25, 41], [11, 36]], 36, true),
        disques: [[9, 34, 5], miroirRond([9, 34, 5])],
      },
      {
        tete: [50, 24],
        membres: face([[41, 37], [30, 48], [45, 47]], 36, true),
        disques: [[46, 45, 5], miroirRond([46, 45, 5])],
      },
    ],
  },
  croise: {
    conseil: 'Un pied devant, buste penché. Ramène les mains devant toi en gardant les coudes fixes.',
    poses: [
      {
        tete: [50, 17],
        membres: face([[41, 29], [26, 32], [13, 25]]),
        cables: [[13, 25, 3, 8], [87, 25, 97, 8]],
        disques: [[13, 25, 4], miroirRond([13, 25, 4])],
      },
      {
        tete: [50, 17],
        membres: face([[41, 29], [33, 43], [46, 53]]),
        cables: [[46, 53, 3, 8], [54, 53, 97, 8]],
        disques: [[46, 53, 4], miroirRond([46, 53, 4])],
      },
    ],
  },
  tirage: {
    conseil: 'Tire avec les coudes vers le bas, pas avec les mains. La barre arrive en haut des pecs.',
    poses: [
      {
        tete: [50, 32],
        membres: face([[41, 44], [31, 31], [27, 17]], 43, true),
        barres: [[18, 15, 82, 15]],
        cables: [[50, 2, 50, 15]],
      },
      {
        tete: [50, 30],
        membres: face([[41, 44], [29, 57], [27, 42]], 43, true),
        barres: [[18, 40, 82, 40]],
        cables: [[50, 2, 50, 40]],
      },
    ],
  },
  traction: {
    conseil: 'Pars bras tendus, monte la poitrine vers la barre. Pas de balancement, on n’est pas à Tarzan.',
    poses: [
      {
        tete: [50, 24],
        membres: [
          [[41, 35], [59, 35]],
          [[50, 35], [50, 61]],
          ...deuxCotes([[41, 35], [33, 24], [29, 11]], [[47, 61], [46, 76], [48, 90]]),
        ],
        barres: [[14, 10, 86, 10]],
      },
      {
        tete: [50, 6],
        membres: [
          [[41, 18], [59, 18]],
          [[50, 18], [50, 44]],
          ...deuxCotes([[41, 18], [28, 27], [29, 11]], [[47, 44], [46, 60], [48, 74]]),
        ],
        barres: [[14, 10, 40, 10], [60, 10, 86, 10]],
      },
    ],
  },
  rowingAssis: {
    conseil: 'Buste droit et fixe. Serre les omoplates à la fin, puis laisse les bras s’étirer.',
    poses: [
      {
        tete: [43, 31],
        membres: [
          [[41, 43], [36, 69], [57, 63], [76, 74], [79, 66]],
          [[41, 45], [55, 50], [68, 53]],
        ],
        cables: [[68, 53, 92, 53]],
        disques: [[69, 53, 4]],
        bancs: [[24, 76, 50, 76], [36, 76, 36, 92], [83, 62, 83, 84]],
      },
      {
        tete: [39, 31],
        membres: [
          [[37, 43], [36, 69], [57, 63], [76, 74], [79, 66]],
          [[37, 45], [27, 57], [44, 57]],
        ],
        cables: [[44, 57, 92, 53]],
        disques: [[45, 57, 4]],
        bancs: [[24, 76, 50, 76], [36, 76, 36, 92], [83, 62, 83, 84]],
      },
    ],
  },
  rowingBarre: {
    conseil: 'Dos plat, buste penché. Tire la barre vers le nombril, les coudes restent près du corps.',
    poses: [
      {
        tete: [74, 34],
        membres: [
          [[64, 40], [38, 51], [54, 71], [50, 91], [58, 92]],
          [[63, 42], [63, 56], [62, 69]],
        ],
        disques: [[62, 71, 10]],
      },
      {
        tete: [74, 34],
        membres: [
          [[64, 40], [38, 51], [54, 71], [50, 91], [58, 92]],
          [[63, 42], [47, 40], [54, 53]],
        ],
        disques: [[54, 56, 10]],
      },
    ],
  },
  rowingHaltere: {
    conseil: 'Une main et un genou sur le banc. Amène l’haltère à la hanche, comme si tu démarrais une tondeuse.',
    poses: [
      {
        tete: [75, 35],
        membres: [
          [[65, 41], [37, 47], [40, 70], [38, 91], [46, 92]],
          [[37, 47], [48, 65], [30, 66]],
          [[65, 42], [71, 54], [70, 66]],
          [[62, 42], [58, 56], [57, 69]],
        ],
        disques: [[57, 73, 6]],
        bancs: [[28, 72, 82, 72], [72, 72, 72, 92]],
      },
      {
        tete: [75, 35],
        membres: [
          [[65, 41], [37, 47], [40, 70], [38, 91], [46, 92]],
          [[37, 47], [48, 65], [30, 66]],
          [[65, 42], [71, 54], [70, 66]],
          [[62, 41], [47, 34], [50, 49]],
        ],
        disques: [[50, 53, 6]],
        bancs: [[28, 72, 82, 72], [72, 72, 72, 92]],
      },
    ],
  },
  rowingInverse: {
    conseil: 'Corps droit sous la barre. Tire la poitrine vers elle. Plus tu es horizontal, plus c’est dur.',
    poses: [
      {
        tete: [17, 62],
        membres: [
          [[27, 67], [54, 78], [72, 84], [90, 90], [92, 83]],
          [[27, 66], [29, 52], [30, 38]],
        ],
        disques: [[30, 36, 5]],
        bancs: [[30, 42, 30, 92]],
      },
      {
        tete: [17, 42],
        membres: [
          [[27, 48], [54, 66], [72, 78], [90, 90], [92, 83]],
          [[27, 49], [40, 53], [31, 39]],
        ],
        disques: [[30, 36, 5]],
        bancs: [[30, 42, 30, 92]],
      },
    ],
  },
  pullover: {
    conseil: 'Bras presque tendus tout du long. Pousse la barre vers les cuisses avec le dos.',
    poses: [
      {
        tete: [53, 15],
        membres: [
          [[47, 26], [40, 51], [46, 71], [44, 91], [52, 92]],
          [[48, 28], [62, 25], [75, 19]],
        ],
        disques: [[76, 18, 4]],
        cables: [[76, 18, 92, 8]],
        bancs: POTEAU,
      },
      {
        tete: [53, 15],
        membres: [
          [[47, 26], [40, 51], [46, 71], [44, 91], [52, 92]],
          [[48, 28], [56, 41], [56, 55]],
        ],
        disques: [[57, 56, 4]],
        cables: [[57, 56, 92, 8]],
        bancs: POTEAU,
      },
    ],
  },
  pulloverCouche: {
    conseil: 'Descends l’haltère derrière la tête, bras presque tendus, sans cambrer.',
    poses: [
      {
        tete: [17, 59],
        membres: [COUCHE, [[29, 60], [30, 45], [31, 31]]],
        disques: [[31, 28, 6]],
        bancs: BANC,
      },
      {
        tete: [22, 57],
        membres: [COUCHE, [[29, 60], [19, 46], [7, 44]]],
        disques: [[5, 48, 6]],
        bancs: BANC,
      },
    ],
  },
  shrug: {
    conseil: 'Monte les épaules vers les oreilles, tout droit. Pas de rotation, elles n’aiment pas ça.',
    poses: [
      {
        tete: [50, 16],
        membres: face([[41, 30], [37, 44], [36, 57]], 30),
        disques: [[36, 61, 7], miroirRond([36, 61, 7])],
      },
      {
        tete: [50, 16],
        membres: [
          [[41, 23], [59, 23]],
          [[50, 25], [50, 57]],
          ...deuxCotes([[41, 23], [37, 37], [36, 50]], [[47, 57], [44, 75], [43, 92]]),
        ],
        disques: [[36, 54, 7], miroirRond([36, 54, 7])],
      },
    ],
  },
  epaules: {
    conseil: 'Abdos serrés pour ne pas cambrer. Monte au-dessus de la tête, redescends à hauteur d’oreille.',
    poses: [
      {
        tete: [50, 28],
        membres: face([[41, 41], [27, 47], [27, 32]], 40, true),
        disques: [[27, 28, 6], miroirRond([27, 28, 6])],
      },
      {
        tete: [50, 28],
        membres: face([[41, 41], [31, 28], [36, 14]], 40, true),
        disques: [[37, 10, 6], miroirRond([37, 10, 6])],
      },
    ],
  },
  laterale: {
    conseil: 'Monte les coudes, pas les mains, jusqu’à l’épaule. Léger et propre vaut mieux que lourd et moche.',
    poses: [
      {
        tete: [50, 16],
        membres: face([[41, 29], [37, 43], [36, 56]]),
        disques: [[36, 60, 5], miroirRond([36, 60, 5])],
      },
      {
        tete: [50, 16],
        membres: face([[41, 29], [26, 30], [12, 32]]),
        disques: [[9, 33, 5], miroirRond([9, 33, 5])],
      },
    ],
  },
  frontale: {
    conseil: 'Monte à hauteur des yeux sans te pencher en arrière.',
    poses: [
      { tete: [51, 11], membres: [DEBOUT, [[50, 24], [53, 38], [55, 51]]], disques: [[56, 54, 5]] },
      { tete: [50, 11], membres: [DEBOUT, [[50, 24], [64, 24], [77, 20]]], disques: [[80, 19, 5]] },
    ],
  },
  facePull: {
    conseil: 'Tire la corde vers le visage, coudes hauts et vers l’arrière. Tes épaules te diront merci.',
    poses: [
      {
        tete: [47, 11],
        membres: [DEBOUT, [[50, 24], [63, 22], [76, 18]]],
        cables: [[76, 18, 92, 15]],
        disques: [[77, 18, 4]],
        bancs: POTEAU,
      },
      {
        tete: [47, 11],
        membres: [DEBOUT, [[50, 24], [37, 21], [55, 14]]],
        cables: [[58, 14, 92, 15]],
        disques: [[59, 14, 4]],
        bancs: POTEAU,
      },
    ],
  },
  oiseau: {
    conseil: 'Ouvre les bras vers l’arrière avec le haut du dos. Charge légère, vraiment.',
    poses: [
      {
        tete: [50, 24],
        membres: face([[41, 37], [30, 48], [45, 47]], 36, true),
        disques: [[46, 45, 5], miroirRond([46, 45, 5])],
      },
      {
        tete: [50, 24],
        membres: face([[41, 37], [25, 38], [10, 34]], 36, true),
        disques: [[8, 33, 5], miroirRond([8, 33, 5])],
      },
    ],
  },
  curl: {
    conseil: 'Coudes collés au corps. Si tout ton corps bouge, c’est que c’est trop lourd.',
    poses: [
      { tete: [51, 11], membres: [DEBOUT, [[50, 24], [50, 39], [56, 52]]], disques: [[57, 55, 5]] },
      { tete: [51, 11], membres: [DEBOUT, [[50, 24], [51, 39], [63, 29]]], disques: [[65, 26, 5]] },
    ],
  },
  curlBarre: {
    conseil: 'Coudes fixes, dos droit. Descends jusqu’en bas, sinon ça ne compte pas.',
    poses: [
      { tete: [51, 11], membres: [DEBOUT, [[50, 24], [50, 39], [57, 52]]], disques: [[58, 54, 9]] },
      { tete: [51, 11], membres: [DEBOUT, [[50, 24], [51, 39], [63, 29]]], disques: [[65, 27, 9]] },
    ],
  },
  curlIncline: {
    conseil: 'Dos appuyé, bras qui pendent. L’étirement en bas, c’est tout l’intérêt.',
    poses: [
      {
        tete: [26, 28],
        membres: [[[32, 39], [43, 67], [63, 68], [63, 90], [71, 92]], [[33, 41], [34, 56], [37, 70]]],
        disques: [[38, 74, 5]],
        bancs: DOSSIER,
      },
      {
        tete: [26, 28],
        membres: [[[32, 39], [43, 67], [63, 68], [63, 90], [71, 92]], [[33, 41], [37, 55], [49, 46]]],
        disques: [[52, 43, 5]],
        bancs: DOSSIER,
      },
    ],
  },
  curlPupitre: {
    conseil: 'Bras posé sur le pupitre, il ne décolle pas. Contrôle bien la descente.',
    poses: [
      {
        tete: [43, 27],
        membres: [[[39, 39], [34, 66], [54, 72], [52, 91], [60, 92]], [[40, 41], [53, 50], [65, 60]]],
        disques: [[68, 61, 6]],
        bancs: [[46, 53, 66, 70], [60, 68, 60, 92], [24, 73, 42, 73], [33, 73, 33, 92]],
      },
      {
        tete: [43, 27],
        membres: [[[39, 39], [34, 66], [54, 72], [52, 91], [60, 92]], [[40, 41], [53, 50], [61, 36]]],
        disques: [[62, 32, 6]],
        bancs: [[46, 53, 66, 70], [60, 68, 60, 92], [24, 73, 42, 73], [33, 73, 33, 92]],
      },
    ],
  },
  triceps: {
    conseil: 'Coudes collés aux côtes, seuls les avant-bras bougent. Tends complètement en bas.',
    poses: [
      {
        tete: [50, 11],
        membres: [DEBOUT, [[50, 24], [53, 39], [66, 33]]],
        cables: [[67, 32, 78, 4]],
        disques: [[67, 32, 4]],
        bancs: [[70, 4, 92, 4], [92, 4, 92, 92]],
      },
      {
        tete: [50, 11],
        membres: [DEBOUT, [[50, 24], [53, 39], [61, 52]]],
        cables: [[62, 53, 78, 4]],
        disques: [[62, 53, 4]],
        bancs: [[70, 4, 92, 4], [92, 4, 92, 92]],
      },
    ],
  },
  nuque: {
    conseil: 'Coudes serrés vers l’avant. Descends la charge derrière la tête, puis tends les bras.',
    poses: [
      {
        tete: [49, 34],
        membres: [[[46, 46], [45, 70], [65, 71], [64, 91], [72, 92]], [[46, 47], [44, 31], [33, 41]]],
        disques: [[31, 44, 6]],
        bancs: [[34, 77, 58, 77], [46, 77, 46, 92]],
      },
      {
        tete: [49, 34],
        membres: [[[46, 46], [45, 70], [65, 71], [64, 91], [72, 92]], [[46, 47], [44, 31], [44, 16]]],
        disques: [[44, 12, 6]],
        bancs: [[34, 77, 58, 77], [46, 77, 46, 92]],
      },
    ],
  },
  front: {
    conseil: 'Les bras restent verticaux, seuls les coudes plient. Descends derrière la tête, pas SUR le front.',
    poses: [
      {
        tete: [17, 59],
        membres: [COUCHE, [[29, 60], [28, 45], [29, 30]]],
        disques: [[29, 27, 7]],
        bancs: BANC,
      },
      {
        tete: [17, 59],
        membres: [COUCHE, [[29, 60], [26, 45], [12, 42]]],
        disques: [[9, 42, 7]],
        bancs: BANC,
      },
    ],
  },
  planche: {
    conseil: 'Tout le corps aligné, fesses serrées, ventre rentré. Et on respire.',
    poses: [
      {
        tete: [17, 64],
        membres: [
          [[27, 70], [54, 77], [72, 82], [89, 88], [91, 92]],
          [[27, 71], [28, 89], [41, 91]],
        ],
      },
    ],
  },
  crunch: {
    conseil: 'Enroule le haut du dos, le bas reste au sol. Ne tire pas sur la nuque.',
    poses: [
      {
        tete: [14, 82],
        membres: [
          [[25, 88], [52, 89], [66, 70], [77, 90], [85, 92]],
          [[25, 86], [24, 72], [16, 76]],
        ],
      },
      {
        tete: [24, 62],
        membres: [
          [[31, 73], [52, 89], [66, 70], [77, 90], [85, 92]],
          [[31, 73], [38, 62], [28, 57]],
        ],
      },
    ],
  },
  jambes: {
    conseil: 'Monte les jambes en enroulant le bassin, redescends sans te balancer.',
    poses: [
      {
        tete: [43, 25],
        membres: [
          [[50, 34], [50, 60], [50, 76], [50, 91]],
          [[50, 34], [52, 22], [50, 10]],
        ],
        barres: [[34, 9, 66, 9]],
      },
      {
        tete: [43, 25],
        membres: [
          [[50, 34], [48, 60], [66, 57], [83, 54]],
          [[50, 34], [52, 22], [50, 10]],
        ],
        barres: [[34, 9, 66, 9]],
      },
    ],
  },
  jambesSol: {
    conseil: 'Bas du dos collé au sol. S’il décolle, descends moins bas.',
    poses: [
      {
        tete: [12, 84],
        membres: [
          [[23, 88], [50, 88], [70, 86], [89, 84]],
          [[24, 89], [36, 91], [47, 91]],
        ],
      },
      {
        tete: [12, 84],
        membres: [
          [[23, 88], [50, 88], [54, 68], [57, 48]],
          [[24, 89], [36, 91], [47, 91]],
        ],
      },
    ],
  },
  rotation: {
    conseil: 'Tourne les épaules, pas seulement les bras. Dos droit, pieds qui touchent à peine.',
    poses: [
      {
        tete: [29, 49],
        membres: [
          [[33, 60], [46, 86], [64, 71], [76, 87], [84, 86]],
          [[34, 62], [45, 69], [57, 62]],
        ],
        disques: [[60, 60, 6]],
      },
      {
        tete: [29, 49],
        membres: [
          [[33, 60], [46, 86], [64, 71], [76, 87], [84, 86]],
          [[34, 62], [31, 76], [28, 86]],
        ],
        disques: [[26, 87, 6]],
      },
    ],
  },
  lombaires: {
    conseil: 'Remonte jusqu’à l’alignement, pas plus haut. Lentement dans les deux sens.',
    poses: [
      {
        tete: [40, 88],
        membres: [
          [[42, 76], [54, 54], [69, 70], [82, 86], [88, 80]],
          [[42, 76], [51, 82], [44, 74]],
        ],
        bancs: [[54, 64, 66, 56], [60, 62, 60, 92], [76, 92, 90, 92]],
      },
      {
        tete: [20, 24],
        membres: [
          [[29, 32], [54, 54], [69, 70], [82, 86], [88, 80]],
          [[29, 33], [38, 45], [42, 34]],
        ],
        bancs: [[54, 64, 66, 56], [60, 62, 60, 92], [76, 92, 90, 92]],
      },
    ],
  },
} satisfies Record<string, Dessin>;

export type NomDessin = keyof typeof DESSINS;
