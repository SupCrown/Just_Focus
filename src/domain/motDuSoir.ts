import { piocher } from './hasard';
import { compter, ecrireNombre, ecrireQuantite } from './textes';

// Tout ce qu'on sait de la journée au moment du check-in
export type Journal = {
  date: string;
  seance: { nom: string; series: number; tonnage: number; records: number } | null;
  // Une séance était prévue aujourd'hui
  seancePrevue: boolean;
  repasNotes: number;
  kcal: number;
  objectifKcal: number;
  proteines: number;
  objectifProteines: number;
  gourdes: number;
  sommeil: number | null;
  energie: number | null;
  moral: number | null;
  douleur: string | null;
  // Combien de jours de suite avec un moral à 1 ou 2, aujourd'hui compris
  joursDeMoralBas: number;
};

const FINS = [
  'Repose-toi, demain est un autre jour.',
  'À demain.',
  'Pose le téléphone et file dormir.',
  'Continue comme ça, ça finit toujours par se voir.',
  'La régularité fait le reste.',
];

// Le petit mot du soir. Écrit à l'avance, mais choisi d'après la vraie journée.
export function ecrireMotDuSoir(j: Journal): string {
  const phrases = [
    parlerDeLaSeance(j),
    parlerDeLaBouffe(j),
    parlerDuReste(j),
    piocher(FINS, `${j.date}-fin`),
  ];
  return phrases.filter((phrase) => phrase !== '').join(' ');
}

function parlerDeLaSeance(j: Journal): string {
  if (j.seance) {
    const { nom, series, tonnage, records } = j.seance;
    const bilan = `${nom} : ${compter(series, 'série')}, ${ecrireNombre(tonnage)} kg soulevés.`;
    if (records > 0) return `${bilan} Et ${compter(records, 'record')} au passage, bravo.`;
    return `${bilan} ${piocher(['Du bon boulot.', 'Propre.', 'C’est fait, et c’est ça qui compte.'], j.date)}`;
  }

  if (j.seancePrevue) {
    return piocher(
      [
        'Pas de séance aujourd’hui alors qu’il y en avait une de prévue. Ça arrive, décale-la à demain.',
        'La séance a sauté. Une seule, ce n’est rien. C’est la deuxième d’affilée qu’il faut éviter.',
      ],
      j.date
    );
  }
  return 'Jour de repos : c’est là que le muscle se construit.';
}

function parlerDeLaBouffe(j: Journal): string {
  if (j.repasNotes === 0) return 'Rien de noté côté bouffe, donc je ne peux pas t’aider là-dessus.';

  const ecart = j.kcal - j.objectifKcal;
  const manque = j.objectifProteines - j.proteines;
  const calories =
    Math.abs(ecart) <= j.objectifKcal * 0.1
      ? 'Calories pile dans l’objectif.'
      : ecart > 0
        ? `${ecrireNombre(ecart)} kcal au-dessus : pas grave sur un jour, regarde plutôt la semaine.`
        : `Il te manque ${ecrireNombre(-ecart)} kcal : mange un peu plus demain, sinon la séance va tirer.`;

  const proteines =
    manque <= 5
      ? ' Protéines validées.'
      : ` Il manquait ${ecrireNombre(manque)} g de protéines, ajoute un skyr ou des œufs demain.`;
  return calories + proteines;
}

function parlerDuReste(j: Journal): string {
  // Ces deux-là passent avant tout, et sans plaisanter
  if (j.joursDeMoralBas >= 5) {
    return `Ça fait ${j.joursDeMoralBas} jours que le moral est bas. Parles-en à quelqu’un de confiance, ou à un médecin. Ce n’est pas une faiblesse.`;
  }
  if (j.douleur) {
    return `Tu as noté une douleur (${j.douleur}). Allège ou remplace les exos qui la réveillent, et vois un médecin si ça dure.`;
  }

  if (j.moral !== null && j.moral <= 2) return 'Journée pas facile. Tu l’as notée quand même, c’est déjà ça.';
  if (j.sommeil !== null && j.sommeil < 6.5) {
    return `${ecrireQuantite(j.sommeil)} h de sommeil, c’est court. Couche-toi plus tôt ce soir, ça vaut mieux qu’une série de plus.`;
  }
  if (j.energie !== null && j.energie <= 2) return 'Peu d’énergie : demain, vois comment tu te sens avant de charger.';
  if (j.gourdes < 4) return `${compter(j.gourdes, 'gourde')} sur 4 : l’eau, c’est le conseil le moins cher du monde.`;
  return 'Eau, sommeil, énergie : tout est au vert.';
}
