import { arrondir } from './adaptatif';
import { ExercicePrevu, JourPrevu } from './formats';
import { estimerMinutes } from './seance';
import { trouverExo } from './catalogue';
import { ecrireQuantite } from './textes';

// Adapter la séance du jour quand la vie décide de s'en mêler.
// Une séance courte vaut toujours mieux qu'une séance parfaite que je ne fais pas.

const SERIES_MINI = 2;
const EXOS_MINI = 2;
// À partir de là on garde les exos et on coupe plutôt dans les séries
const EXOS_CONFORTABLES = 3;

function avecSeries(exo: ExercicePrevu, sets: number): ExercicePrevu {
  // Pour "6/6/9" on garde la fin : la dernière série est la plus importante
  const reps = exo.reps.includes('/') ? exo.reps.split('/').slice(-sets).join('/') : exo.reps;
  return { ...exo, sets, reps };
}

function sansExo(exos: ExercicePrevu[], numero: number): ExercicePrevu[] {
  const avant = exos[numero - 1];
  return exos.flatMap((exo, i) => {
    if (i === numero) return [];
    // Un superset qui perd son copain doit récupérer son temps de repos
    if (exo === avant && exo.restSec === 0) return [{ ...exo, restSec: exos[numero].restSec }];
    return [exo];
  });
}

// Enlève un seul petit bout de la séance, le moins utile. null = il n'y a plus rien à enlever.
function couperUnBout(exos: ExercicePrevu[]): ExercicePrevu[] | null {
  const isolation = exos.findLastIndex((exo) => trouverExo(exo.name)?.type === 'isolation');
  if (isolation >= 0 && exos.length > EXOS_CONFORTABLES) return sansExo(exos, isolation);

  const plusDeSeries = Math.max(...exos.map((exo) => exo.sets));
  if (plusDeSeries > SERIES_MINI) {
    const victime = exos.findLastIndex((exo) => exo.sets === plusDeSeries);
    return exos.map((exo, i) => (i === victime ? avecSeries(exo, exo.sets - 1) : exo));
  }

  return exos.length > EXOS_MINI ? sansExo(exos, exos.length - 1) : null;
}

// Fait rentrer la séance dans le temps que j'ai. Les gros exos restent, le reste négocie.
export function raccourcir(jour: JourPrevu, minutes: number): JourPrevu {
  if (estimerMinutes(jour) <= minutes) return jour;

  let court: JourPrevu = { ...jour, session: `${jour.session} express`, finishers: [] };
  while (estimerMinutes(court) > minutes) {
    const exercises = couperUnBout(court.exercises);
    if (!exercises) break;
    court = { ...court, exercises };
  }
  return court;
}

// Un jour sans : une série de moins par exo, 10 % de charge en moins, et pas d'échec
export function alleger(jour: JourPrevu): JourPrevu {
  return {
    ...jour,
    exercises: jour.exercises.map((exo) => ({
      ...avecSeries(exo, Math.max(Math.min(SERIES_MINI, exo.sets), exo.sets - 1)),
      kg: exo.kg === null ? null : arrondir(exo.kg * 0.9, exo.name),
      allowFailureLastSet: false,
    })),
  };
}

// Regarde le dernier check-in et la dernière douleur. Vide = rien à signaler, au travail.
export function conseilDeForme(
  sommeil: number | null,
  energie: number | null,
  douleur: string | null
): string {
  const soucis: string[] = [];
  if (sommeil !== null && sommeil < 6) soucis.push(`${ecrireQuantite(sommeil)} h de sommeil`);
  if (energie !== null && energie <= 2) soucis.push(`énergie à ${energie}/5`);
  if (douleur) soucis.push(`douleur notée (${douleur})`);
  if (soucis.length === 0) return '';

  const fin = douleur
    ? 'Allège si besoin, évite ce qui fait mal, et vois un médecin si ça dure.'
    : 'Alléger aujourd’hui, ce n’est pas tricher.';
  return `Aux dernières nouvelles : ${soucis.join(', ')}. ${fin}`;
}
