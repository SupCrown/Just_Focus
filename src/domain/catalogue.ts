import { NomDessin } from './dessins';

// Tous les exercices que je connais, plus ceux que j'ai découverts en écrivant cette liste.
// Je n'en ferai jamais la moitié. Mais je pourrais.

export const MUSCLES = [
  'pecs',
  'dos',
  'épaules',
  'biceps',
  'triceps',
  'quadriceps',
  'ischios',
  'fessiers',
  'mollets',
  'abdos',
] as const;

export type Muscle = (typeof MUSCLES)[number];
export type Materiel = 'barre' | 'haltères' | 'machine' | 'poulie' | 'corps';

// gros = lourd et fatigant, moyen = plusieurs muscles mais plus tranquille, isolation = un seul muscle
export type TypeExo = 'gros' | 'moyen' | 'isolation';

export type ExoDuCatalogue = {
  nom: string;
  muscle: Muscle;
  // Les muscles qui bossent aussi, mais sans avoir leur nom sur l'affiche
  aussi: Muscle[];
  // Deux exos de la même famille peuvent se remplacer
  famille: string;
  materiel: Materiel;
  type: TypeExo;
  dessin: NomDessin;
};

type Ligne = [string, Materiel, TypeExo, NomDessin];

// Rangé par famille : même muscle, même mouvement. C'est ça qui permet de remplacer un exo.
const FAMILLES: { famille: string; muscle: Muscle; aussi: Muscle[]; exos: Ligne[] }[] = [
  {
    famille: 'squat',
    muscle: 'quadriceps',
    aussi: ['fessiers', 'ischios'],
    exos: [
      ['Squat', 'barre', 'gros', 'squat'],
      ['Squat avant', 'barre', 'gros', 'gobelet'],
      ['Squat pause', 'barre', 'gros', 'squat'],
      ['Squat à la Smith machine', 'machine', 'gros', 'squat'],
      ['Hack squat', 'machine', 'gros', 'squat'],
      ['Squat gobelet', 'haltères', 'moyen', 'gobelet'],
      ['Squat haltères', 'haltères', 'moyen', 'gobelet'],
      ['Presse', 'machine', 'gros', 'presse'],
      ['Presse pieds bas', 'machine', 'gros', 'presse'],
      ['Presse horizontale', 'machine', 'moyen', 'presse'],
      ['Squat au poids du corps', 'corps', 'moyen', 'gobelet'],
    ],
  },
  {
    famille: 'fente',
    muscle: 'quadriceps',
    aussi: ['fessiers', 'ischios'],
    exos: [
      ['Fentes marchées', 'haltères', 'moyen', 'fente'],
      ['Fentes arrière', 'haltères', 'moyen', 'fente'],
      ['Fentes avant', 'haltères', 'moyen', 'fente'],
      ['Fentes à la barre', 'barre', 'moyen', 'fente'],
      ['Fentes à la Smith machine', 'machine', 'moyen', 'fente'],
      ['Fentes bulgares', 'haltères', 'moyen', 'bulgare'],
      ['Montées sur banc', 'haltères', 'moyen', 'marche'],
      ['Fentes au poids du corps', 'corps', 'moyen', 'fente'],
    ],
  },
  {
    famille: 'extension de jambe',
    muscle: 'quadriceps',
    aussi: [],
    exos: [
      ['Leg extension', 'machine', 'isolation', 'legExtension'],
      ['Leg extension une jambe', 'machine', 'isolation', 'legExtension'],
      ['Sissy squat', 'corps', 'isolation', 'gobelet'],
    ],
  },
  {
    famille: 'flexion de jambe',
    muscle: 'ischios',
    aussi: [],
    exos: [
      ['Leg curl', 'machine', 'isolation', 'legCurl'],
      ['Leg curl allongé', 'machine', 'isolation', 'legCurl'],
      ['Leg curl assis', 'machine', 'isolation', 'legCurlAssis'],
      ['Leg curl une jambe', 'machine', 'isolation', 'legCurl'],
      ['Leg curl haltère', 'haltères', 'isolation', 'legCurl'],
    ],
  },
  {
    famille: 'charnière de hanche',
    muscle: 'ischios',
    aussi: ['fessiers', 'dos'],
    exos: [
      ['Soulevé de terre roumain', 'barre', 'gros', 'roumain'],
      ['Soulevé de terre roumain haltères', 'haltères', 'gros', 'roumain'],
      ['Soulevé de terre', 'barre', 'gros', 'souleve'],
      ['Soulevé de terre sumo', 'barre', 'gros', 'souleve'],
      ['Soulevé de terre barre hexagonale', 'barre', 'gros', 'souleve'],
      ['Good morning', 'barre', 'moyen', 'roumain'],
      ['Extension lombaire au banc', 'corps', 'moyen', 'lombaires'],
      ['Tirage poulie entre les jambes', 'poulie', 'moyen', 'roumain'],
    ],
  },
  {
    famille: 'pont de hanche',
    muscle: 'fessiers',
    aussi: ['ischios'],
    exos: [
      ['Hip thrust', 'barre', 'gros', 'hipThrust'],
      ['Hip thrust machine', 'machine', 'gros', 'hipThrust'],
      ['Hip thrust haltère', 'haltères', 'moyen', 'hipThrust'],
      ['Hip thrust une jambe', 'corps', 'moyen', 'hipThrust'],
      ['Pont fessier', 'corps', 'moyen', 'hipThrust'],
    ],
  },
  {
    famille: 'fessiers isolés',
    muscle: 'fessiers',
    aussi: [],
    exos: [
      ['Abducteurs', 'machine', 'isolation', 'abducteurs'],
      ['Abduction à la poulie', 'poulie', 'isolation', 'kickback'],
      ['Kickback poulie', 'poulie', 'isolation', 'kickback'],
      ['Kickback machine', 'machine', 'isolation', 'kickback'],
      ['Kickback au sol', 'corps', 'isolation', 'kickback'],
    ],
  },
  {
    famille: 'adducteurs',
    muscle: 'quadriceps',
    aussi: ['fessiers'],
    exos: [['Adducteurs', 'machine', 'isolation', 'adducteurs']],
  },
  {
    famille: 'mollets',
    muscle: 'mollets',
    aussi: [],
    exos: [
      ['Mollets debout', 'machine', 'isolation', 'mollets'],
      ['Mollets assis', 'machine', 'isolation', 'molletsAssis'],
      ['Mollets à la presse', 'machine', 'isolation', 'presse'],
      ['Mollets haltères', 'haltères', 'isolation', 'mollets'],
      ['Mollets à la Smith machine', 'machine', 'isolation', 'mollets'],
      ['Mollets une jambe', 'corps', 'isolation', 'mollets'],
    ],
  },
  {
    famille: 'développé couché',
    muscle: 'pecs',
    aussi: ['triceps', 'épaules'],
    exos: [
      ['Développé couché', 'barre', 'gros', 'couche'],
      ['Développé couché haltères', 'haltères', 'gros', 'coucheHalteres'],
      ['Développé couché Smith machine', 'machine', 'gros', 'couche'],
      ['Développé machine', 'machine', 'moyen', 'presseAssis'],
      ['Développé couché prise serrée', 'barre', 'gros', 'couche'],
      ['Développé décliné', 'barre', 'gros', 'couche'],
      ['Pompes', 'corps', 'moyen', 'pompes'],
      ['Pompes lestées', 'corps', 'moyen', 'pompes'],
      ['Pompes sur les genoux', 'corps', 'moyen', 'pompes'],
      ['Dips', 'corps', 'gros', 'dips'],
      ['Dips assistés', 'machine', 'moyen', 'dips'],
    ],
  },
  {
    famille: 'développé incliné',
    muscle: 'pecs',
    aussi: ['épaules', 'triceps'],
    exos: [
      ['Développé incliné haltères', 'haltères', 'gros', 'incline'],
      ['Développé incliné', 'barre', 'gros', 'incline'],
      ['Développé incliné Smith machine', 'machine', 'gros', 'incline'],
      ['Développé incliné machine', 'machine', 'moyen', 'presseAssis'],
      ['Pompes pieds surélevés', 'corps', 'moyen', 'pompes'],
    ],
  },
  {
    famille: 'écarté',
    muscle: 'pecs',
    aussi: [],
    exos: [
      ['Pec fly', 'machine', 'isolation', 'ecarte'],
      ['Écarté haltères', 'haltères', 'isolation', 'ecarte'],
      ['Écarté incliné', 'haltères', 'isolation', 'ecarte'],
      ['Poulie vis-à-vis', 'poulie', 'isolation', 'croise'],
      ['Poulie vis-à-vis basse', 'poulie', 'isolation', 'croise'],
    ],
  },
  {
    famille: 'tirage vertical',
    muscle: 'dos',
    aussi: ['biceps'],
    exos: [
      ['Tirage vertical large', 'poulie', 'gros', 'tirage'],
      ['Tirage vertical serré', 'poulie', 'gros', 'tirage'],
      ['Tirage vertical supination', 'poulie', 'gros', 'tirage'],
      ['Tirage vertical une main', 'poulie', 'moyen', 'tirage'],
      ['Tractions', 'corps', 'gros', 'traction'],
      ['Tractions supination', 'corps', 'gros', 'traction'],
      ['Tractions assistées', 'machine', 'gros', 'traction'],
      ['Tractions lestées', 'corps', 'gros', 'traction'],
    ],
  },
  {
    famille: 'rowing',
    muscle: 'dos',
    aussi: ['biceps', 'épaules'],
    exos: [
      ['Rowing assis', 'poulie', 'gros', 'rowingAssis'],
      ['Rowing machine', 'machine', 'gros', 'rowingAssis'],
      ['Rowing barre', 'barre', 'gros', 'rowingBarre'],
      ['Rowing Pendlay', 'barre', 'gros', 'rowingBarre'],
      ['Rowing T-bar', 'barre', 'gros', 'rowingBarre'],
      ['Rowing haltère', 'haltères', 'gros', 'rowingHaltere'],
      ['Rowing haltères buste appuyé', 'haltères', 'moyen', 'rowingHaltere'],
      ['Rowing inversé', 'corps', 'moyen', 'rowingInverse'],
    ],
  },
  {
    famille: 'bras tendus',
    muscle: 'dos',
    aussi: [],
    exos: [
      ['Pull-over poulie', 'poulie', 'isolation', 'pullover'],
      ['Pull-over haltère', 'haltères', 'isolation', 'pulloverCouche'],
      ['Pull-over machine', 'machine', 'isolation', 'pullover'],
    ],
  },
  {
    famille: 'haut du dos',
    muscle: 'dos',
    aussi: ['épaules'],
    exos: [
      ['Shrugs haltères', 'haltères', 'isolation', 'shrug'],
      ['Shrugs barre', 'barre', 'isolation', 'shrug'],
      ['Shrugs machine', 'machine', 'isolation', 'shrug'],
    ],
  },
  {
    famille: 'développé épaules',
    muscle: 'épaules',
    aussi: ['triceps'],
    exos: [
      ['Shoulder press haltères', 'haltères', 'gros', 'epaules'],
      ['Shoulder press machine', 'machine', 'gros', 'epaules'],
      ['Développé militaire', 'barre', 'gros', 'epaules'],
      ['Développé épaules Smith machine', 'machine', 'gros', 'epaules'],
      ['Développé Arnold', 'haltères', 'moyen', 'epaules'],
      ['Pompes piquées', 'corps', 'moyen', 'pompes'],
    ],
  },
  {
    famille: 'élévation latérale',
    muscle: 'épaules',
    aussi: [],
    exos: [
      ['Élévations latérales', 'haltères', 'isolation', 'laterale'],
      ['Élévations latérales poulie', 'poulie', 'isolation', 'laterale'],
      ['Élévations latérales machine', 'machine', 'isolation', 'laterale'],
      ['Élévations latérales assis', 'haltères', 'isolation', 'laterale'],
      ['Tirage menton', 'barre', 'moyen', 'shrug'],
    ],
  },
  {
    famille: 'élévation frontale',
    muscle: 'épaules',
    aussi: ['pecs'],
    exos: [
      ['Élévations frontales', 'haltères', 'isolation', 'frontale'],
      ['Élévations frontales disque', 'haltères', 'isolation', 'frontale'],
      ['Élévations frontales poulie', 'poulie', 'isolation', 'frontale'],
    ],
  },
  {
    famille: "arrière d'épaule",
    muscle: 'épaules',
    aussi: ['dos'],
    exos: [
      ['Face pull', 'poulie', 'isolation', 'facePull'],
      ['Oiseau haltères', 'haltères', 'isolation', 'oiseau'],
      ['Oiseau machine', 'machine', 'isolation', 'oiseau'],
      ['Oiseau poulie', 'poulie', 'isolation', 'oiseau'],
    ],
  },
  {
    famille: 'curl',
    muscle: 'biceps',
    aussi: [],
    exos: [
      ['Curl haltères', 'haltères', 'isolation', 'curl'],
      ['Curl barre', 'barre', 'isolation', 'curlBarre'],
      ['Curl barre EZ', 'barre', 'isolation', 'curlBarre'],
      ['Curl assis', 'haltères', 'isolation', 'curlIncline'],
      ['Curl incliné', 'haltères', 'isolation', 'curlIncline'],
      ['Curl pupitre', 'barre', 'isolation', 'curlPupitre'],
      ['Curl machine', 'machine', 'isolation', 'curlPupitre'],
      ['Curl concentré', 'haltères', 'isolation', 'curlPupitre'],
      ['Curl poulie', 'poulie', 'isolation', 'curl'],
      ['Curl marteau', 'haltères', 'isolation', 'curl'],
      ['Curl marteau corde', 'poulie', 'isolation', 'curl'],
      ['Curl inversé', 'barre', 'isolation', 'curlBarre'],
    ],
  },
  {
    famille: 'extension triceps',
    muscle: 'triceps',
    aussi: [],
    exos: [
      ['Extension triceps corde', 'poulie', 'isolation', 'triceps'],
      ['Extension triceps barre', 'poulie', 'isolation', 'triceps'],
      ['Extension triceps une main', 'poulie', 'isolation', 'triceps'],
      ['Extension nuque haltère', 'haltères', 'isolation', 'nuque'],
      ['Extension nuque poulie', 'poulie', 'isolation', 'nuque'],
      ['Barre au front', 'barre', 'isolation', 'front'],
      ['Extension triceps couché haltères', 'haltères', 'isolation', 'front'],
      ['Kickback triceps', 'haltères', 'isolation', 'triceps'],
      ['Dips sur banc', 'corps', 'moyen', 'dips'],
    ],
  },
  {
    famille: 'abdos',
    muscle: 'abdos',
    aussi: [],
    exos: [
      ['Crunch', 'corps', 'isolation', 'crunch'],
      ['Crunch poulie', 'poulie', 'isolation', 'crunch'],
      ['Crunch machine', 'machine', 'isolation', 'crunch'],
      ['Relevé de jambes suspendu', 'corps', 'isolation', 'jambes'],
      ['Relevé de genoux', 'corps', 'isolation', 'jambes'],
      ['Relevé de jambes au sol', 'corps', 'isolation', 'jambesSol'],
      ['Rotation russe', 'corps', 'isolation', 'rotation'],
      ['Rotation à la poulie', 'poulie', 'isolation', 'rotation'],
      ['Roulette', 'corps', 'moyen', 'planche'],
      ['Gainage lesté', 'corps', 'isolation', 'planche'],
    ],
  },
];

export const CATALOGUE: ExoDuCatalogue[] = FAMILLES.flatMap(({ famille, muscle, aussi, exos }) =>
  exos.map(([nom, materiel, type, dessin]) => ({
    nom,
    muscle,
    aussi,
    famille,
    materiel,
    type,
    dessin,
  }))
);

const parNom = new Map(CATALOGUE.map((exo) => [exo.nom.toLowerCase(), exo]));

export function trouverExo(nom: string): ExoDuCatalogue | undefined {
  return parNom.get(nom.trim().toLowerCase());
}

// Ceux qui peuvent le remplacer. Les plus ressemblants d'abord :
// un gros exo par un gros exo, pas un squat par un élastique.
export function trouverEquivalents(nom: string): ExoDuCatalogue[] {
  const exo = trouverExo(nom);
  if (!exo) return [];

  return CATALOGUE.filter((autre) => autre.famille === exo.famille && autre.nom !== exo.nom).sort(
    (a, b) => Number(b.type === exo.type) - Number(a.type === exo.type)
  );
}

// Pour un exo hors catalogue (le coach a de l'imagination), on ne sait pas : null
export function typeDExo(nom: string): TypeExo | null {
  return trouverExo(nom)?.type ?? null;
}
