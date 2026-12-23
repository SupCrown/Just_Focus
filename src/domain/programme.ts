import { CATALOGUE, Muscle, trouverExo, TypeExo } from './catalogue';
import { Jour, JOURS } from './dates';
import { CoachPlan, ExercicePrevu, Finition, JourPrevu } from './formats';

// La fabrique à programmes. On répond à quelques questions, et hop, une semaine complète.
// Au départ je voulais faire simple. Regarde la taille du fichier. Voilà.

export type But = 'muscle' | 'force' | 'seche' | 'forme';
export type Focus = 'équilibré' | 'pecs' | 'dos' | 'épaules' | 'bras' | 'jambes' | 'fessiers' | 'abdos';
export type Lieu = 'salle' | 'haltères' | 'corps';
export type Niveau = 'débutant' | 'habitué';

export type Reponses = {
  but: But;
  seances: number;
  focus: Focus;
  lieu: Lieu;
  niveau: Niveau;
};

export const NOMS_DES_BUTS: Record<But, string> = {
  muscle: 'Prendre du muscle',
  force: 'Devenir plus fort',
  seche: 'Sécher',
  forme: 'Rester en forme',
};

// ---------- Quel exercice pour quel mouvement ----------

// Le premier choix, puis le deuxième si le mouvement revient dans la semaine.
// Les mouvements absents d'un lieu sont simplement sautés (un pec fly sans machine, bon courage).
const PREFERES: Record<string, Partial<Record<Lieu, string[]>>> = {
  squat: {
    salle: ['Squat', 'Presse'],
    haltères: ['Squat gobelet', 'Squat haltères'],
    corps: ['Squat au poids du corps'],
  },
  fente: {
    salle: ['Fentes bulgares', 'Fentes marchées'],
    haltères: ['Fentes bulgares', 'Fentes arrière'],
    corps: ['Fentes au poids du corps'],
  },
  'extension de jambe': { salle: ['Leg extension'], corps: ['Sissy squat'] },
  'flexion de jambe': { salle: ['Leg curl assis', 'Leg curl allongé'], haltères: ['Leg curl haltère'] },
  'charnière de hanche': {
    salle: ['Soulevé de terre roumain'],
    haltères: ['Soulevé de terre roumain haltères'],
    corps: ['Extension lombaire au banc'],
  },
  'pont de hanche': {
    salle: ['Hip thrust', 'Hip thrust machine'],
    haltères: ['Hip thrust haltère'],
    corps: ['Hip thrust une jambe', 'Pont fessier'],
  },
  'fessiers isolés': {
    salle: ['Abducteurs', 'Kickback poulie'],
    haltères: ['Kickback au sol'],
    corps: ['Kickback au sol'],
  },
  mollets: {
    salle: ['Mollets debout', 'Mollets assis'],
    haltères: ['Mollets haltères'],
    corps: ['Mollets une jambe'],
  },
  'développé couché': {
    salle: ['Développé couché', 'Développé couché haltères'],
    haltères: ['Développé couché haltères', 'Pompes'],
    corps: ['Pompes', 'Dips'],
  },
  'développé incliné': {
    salle: ['Développé incliné haltères', 'Développé incliné machine'],
    haltères: ['Développé incliné haltères'],
    corps: ['Pompes pieds surélevés'],
  },
  écarté: { salle: ['Pec fly', 'Poulie vis-à-vis'], haltères: ['Écarté haltères'] },
  'tirage vertical': {
    salle: ['Tirage vertical large', 'Tirage vertical serré'],
    haltères: ['Tractions'],
    corps: ['Tractions'],
  },
  rowing: {
    salle: ['Rowing assis', 'Rowing haltère'],
    haltères: ['Rowing haltère', 'Rowing haltères buste appuyé'],
    corps: ['Rowing inversé'],
  },
  'bras tendus': { salle: ['Pull-over poulie'], haltères: ['Pull-over haltère'] },
  'développé épaules': {
    salle: ['Shoulder press haltères', 'Shoulder press machine'],
    haltères: ['Shoulder press haltères', 'Développé Arnold'],
    corps: ['Pompes piquées'],
  },
  'élévation latérale': {
    salle: ['Élévations latérales', 'Élévations latérales poulie'],
    haltères: ['Élévations latérales', 'Élévations latérales assis'],
  },
  "arrière d'épaule": { salle: ['Face pull', 'Oiseau machine'], haltères: ['Oiseau haltères'] },
  curl: {
    salle: ['Curl haltères', 'Curl marteau', 'Curl pupitre'],
    haltères: ['Curl haltères', 'Curl marteau', 'Curl incliné'],
    // Sans matériel, le curl c'est une traction où on triche avec les paumes
    corps: ['Tractions supination'],
  },
  'extension triceps': {
    salle: ['Extension triceps corde', 'Extension nuque haltère'],
    haltères: ['Extension nuque haltère', 'Kickback triceps'],
    corps: ['Dips sur banc'],
  },
  abdos: {
    salle: ['Crunch poulie', 'Relevé de jambes suspendu'],
    haltères: ['Crunch', 'Rotation russe'],
    corps: ['Crunch', 'Relevé de jambes au sol'],
  },
};

// ---------- Les séances types ----------

type Modele = { nom: string; mouvements: string[] };

const COMPLET_A: Modele = {
  nom: 'Corps entier A',
  mouvements: ['squat', 'développé couché', 'rowing', 'élévation latérale', 'curl', 'abdos'],
};
const COMPLET_B: Modele = {
  nom: 'Corps entier B',
  mouvements: ['charnière de hanche', 'développé épaules', 'tirage vertical', 'fente', 'extension triceps', 'mollets'],
};
const COMPLET_C: Modele = {
  nom: 'Corps entier C',
  mouvements: ['pont de hanche', 'développé incliné', 'rowing', 'flexion de jambe', "arrière d'épaule", 'curl'],
};
const HAUT_A: Modele = {
  nom: 'Haut du corps A',
  mouvements: ['développé couché', 'rowing', 'développé épaules', 'tirage vertical', 'curl', 'extension triceps'],
};
const HAUT_B: Modele = {
  nom: 'Haut du corps B',
  mouvements: ['tirage vertical', 'développé incliné', 'rowing', 'écarté', 'élévation latérale', 'extension triceps', 'curl'],
};
const BAS_A: Modele = {
  nom: 'Jambes A',
  mouvements: ['squat', 'charnière de hanche', 'extension de jambe', 'flexion de jambe', 'mollets', 'abdos'],
};
const BAS_B: Modele = {
  nom: 'Jambes B',
  mouvements: ['pont de hanche', 'fente', 'flexion de jambe', 'extension de jambe', 'mollets', 'abdos'],
};
const POUSSER: Modele = {
  nom: 'Pecs/épaules/triceps',
  mouvements: ['développé couché', 'développé épaules', 'développé incliné', 'élévation latérale', 'écarté', 'extension triceps'],
};
const TIRER: Modele = {
  nom: 'Dos/biceps',
  mouvements: ['tirage vertical', 'rowing', "arrière d'épaule", 'bras tendus', 'curl', 'curl'],
};

// La même séance une deuxième fois dans la semaine, avec un autre nom et d'autres exos
const bis = (modele: Modele): Modele => ({ ...modele, nom: `${modele.nom} (bis)` });

// Toujours au moins un jour de repos pour chaque muscle. Les muscles poussent quand on dort,
// ce qui fait de la sieste un exercice. Je note l'idée pour la version 3.
const SEMAINES: Record<number, { jours: Jour[]; modeles: Modele[] }> = {
  2: { jours: ['monday', 'thursday'], modeles: [COMPLET_A, COMPLET_B] },
  3: { jours: ['monday', 'wednesday', 'friday'], modeles: [COMPLET_A, COMPLET_B, COMPLET_C] },
  4: { jours: ['monday', 'tuesday', 'thursday', 'friday'], modeles: [HAUT_A, BAS_A, HAUT_B, BAS_B] },
  5: {
    jours: ['monday', 'tuesday', 'wednesday', 'friday', 'saturday'],
    modeles: [POUSSER, TIRER, BAS_A, HAUT_B, BAS_B],
  },
  6: {
    jours: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
    modeles: [POUSSER, TIRER, BAS_A, bis(POUSSER), bis(TIRER), BAS_B],
  },
};

export const NOMBRES_DE_SEANCES = Object.keys(SEMAINES).map(Number);

// ---------- Le focus ----------

const MOUVEMENTS_DU_FOCUS: Record<Exclude<Focus, 'équilibré'>, string[]> = {
  pecs: ['écarté', 'développé incliné'],
  dos: ['rowing', 'bras tendus'],
  épaules: ['élévation latérale', "arrière d'épaule"],
  bras: ['curl', 'extension triceps'],
  jambes: ['fente', 'extension de jambe'],
  fessiers: ['pont de hanche', 'fessiers isolés'],
  abdos: ['abdos'],
};

const MUSCLES_DU_FOCUS: Record<Exclude<Focus, 'équilibré'>, Muscle[]> = {
  pecs: ['pecs'],
  dos: ['dos'],
  épaules: ['épaules'],
  bras: ['biceps', 'triceps'],
  jambes: ['quadriceps', 'ischios'],
  fessiers: ['fessiers'],
  abdos: ['abdos'],
};

// ---------- Les reps ----------

// Du lourd en premier quand on est frais, puis une dernière série plus longue et plus légère.
// La science dit que la forme exacte importe peu, tant qu'on finit près de l'échec.
const SCHEMAS: Record<But, Record<TypeExo, number[]>> = {
  muscle: { gros: [6, 6, 9], moyen: [8, 8, 11], isolation: [12, 12, 15] },
  force: { gros: [5, 5, 7], moyen: [6, 6, 9], isolation: [10, 10, 13] },
  // En sèche on garde du lourd, sinon le corps se dit que le muscle ne sert plus à rien
  seche: { gros: [6, 6, 9], moyen: [8, 8, 11], isolation: [12, 12, 15] },
  forme: { gros: [10, 10, 12], moyen: [12, 12, 14], isolation: [12, 12, 15] },
};

const REPOS: Record<TypeExo, number> = { gros: 120, moyen: 90, isolation: 60 };

function regler(nom: string, r: Reponses, premier: boolean): ExercicePrevu {
  const exo = trouverExo(nom)!;
  const debutant = r.niveau === 'débutant';

  let schema = SCHEMAS[r.but][exo.type];
  // On apprend le mouvement avant de charger
  if (debutant && exo.type === 'gros') schema = [8, 8, 10];
  // Sans charge à ajouter, il faut plus de reps pour que ça brûle
  if (exo.materiel === 'corps') schema = [10, 10, 15];

  const [lourde, , longue] = schema;
  const series = debutant && exo.type === 'isolation' ? 2 : !debutant && premier ? 4 : 3;
  const reps = [...Array(series - 1).fill(lourde), longue].join('/');

  return {
    name: nom,
    sets: series,
    reps,
    kg: null,
    restSec: r.but === 'force' && exo.type === 'gros' ? 180 : REPOS[exo.type],
    rir: debutant ? '3' : '2',
    allowFailureLastSet: exo.type === 'isolation' && !debutant,
    note: '',
  };
}

function finitions(r: Reponses, numero: number): Finition[] {
  const gainage: Finition = { name: 'Gainage', sets: 3, durationSec: 30, restSec: 30, note: '' };
  if (r.but === 'muscle' || r.but === 'force') return [gainage];

  const enSalle = numero % 2 === 0 ? 'marche en pente' : 'rameur';
  return [
    gainage,
    {
      name: `Cardio : ${r.lieu === 'salle' ? enSalle : 'marche rapide'}`,
      durationMin: r.but === 'forme' ? 20 : 15,
      note: '',
    },
  ];
}

// ---------- L'assemblage ----------

// Combien de séances de la semaine reçoivent un exo en plus pour le focus
const SEANCES_AVEC_FOCUS = 2;

export function fabriquerPlan(
  r: Reponses,
  lundi: string,
  objectifs: { kcal: number; proteines: number }
): CoachPlan {
  const { jours, modeles } = SEMAINES[r.seances];
  // Combien de fois chaque mouvement est déjà passé cette semaine, pour varier les exos
  const dejaVus = new Map<string, number>();

  function choisir(mouvement: string, dejaDansLaSeance: string[]): string | null {
    const possibles = PREFERES[mouvement]?.[r.lieu] ?? [];
    if (possibles.length === 0) return null;

    const fois = dejaVus.get(mouvement) ?? 0;
    dejaVus.set(mouvement, fois + 1);

    const nom = possibles[fois % possibles.length];
    // Deux fois le même exo dans la séance, ce serait de l'acharnement
    return dejaDansLaSeance.includes(nom)
      ? (possibles.find((autre) => !dejaDansLaSeance.includes(autre)) ?? null)
      : nom;
  }

  const seancesAvecFocus = trouverSeancesDuFocus(modeles, r.focus);

  const seances: JourPrevu[] = modeles.map((modele, i) => {
    const mouvements = [...modele.mouvements];
    const rang = seancesAvecFocus.indexOf(i);
    if (rang !== -1 && r.focus !== 'équilibré') {
      const enPlus = MOUVEMENTS_DU_FOCUS[r.focus];
      const ajout = enPlus[rang % enPlus.length];
      // Un gros mouvement passe en deuxième, tant qu'on est frais. Une isolation va à la fin :
      // des biceps cramés avant le rowing, c'est le dos qui trinque.
      if (estUneIsolation(ajout)) mouvements.push(ajout);
      else mouvements.splice(1, 0, ajout);
    }

    const noms: string[] = [];
    for (const mouvement of mouvements) {
      const nom = choisir(mouvement, noms);
      if (nom) noms.push(nom);
    }

    return {
      weekday: jours[i],
      session: modele.nom,
      exercises: noms.map((nom, place) => regler(nom, r, place === 0)),
      finishers: finitions(r, i),
    };
  });

  return {
    schemaVersion: 1,
    type: 'plan',
    weekStart: lundi,
    targets: { kcal: objectifs.kcal, proteinG: objectifs.proteines },
    days: JOURS.map(
      (jour) =>
        seances.find((s) => s.weekday === jour) ?? {
          weekday: jour,
          session: 'Repos',
          exercises: [],
          finishers: [],
        }
    ),
    coachNotes: MOTS_DE_DEPART[r.but],
  };
}

function estUneIsolation(mouvement: string): boolean {
  return CATALOGUE.find((exo) => exo.famille === mouvement)?.type === 'isolation';
}

// Les séances où ce muscle travaille déjà, sinon les premières de la semaine
function trouverSeancesDuFocus(modeles: Modele[], focus: Focus): number[] {
  if (focus === 'équilibré') return [];

  const muscles = MUSCLES_DU_FOCUS[focus];
  const travaille = (mouvement: string) =>
    CATALOGUE.some((exo) => exo.famille === mouvement && muscles.includes(exo.muscle));

  const bonnes = modeles
    .map((modele, i) => (modele.mouvements.some(travaille) ? i : -1))
    .filter((i) => i !== -1);
  return bonnes.slice(0, SEANCES_AVEC_FOCUS);
}

const MOTS_DE_DEPART: Record<But, string> = {
  muscle: 'Finis tes séries à 2 reps de l’échec, et mange assez. Le reste, c’est de la patience.',
  force: 'Du lourd, des longs repos, une technique propre. On ne presse pas une barre.',
  seche: 'Garde les charges lourdes pour garder le muscle. Le déficit se fait dans l’assiette.',
  forme: 'La régularité bat l’intensité. Trois séances moyennes valent mieux qu’une parfaite.',
};

// ---------- Combien de séries par muscle ----------

// Le muscle principal compte pour 1, ceux qui aident pour une demi-série
export function seriesParMuscle(jours: { name: string; sets: number }[]): Record<Muscle, number> {
  const total = Object.fromEntries(
    CATALOGUE.map((exo) => [exo.muscle, 0])
  ) as Record<Muscle, number>;

  for (const { name, sets } of jours) {
    const exo = trouverExo(name);
    if (!exo) continue;
    total[exo.muscle] += sets;
    for (const muscle of exo.aussi) total[muscle] += sets / 2;
  }
  return total;
}
