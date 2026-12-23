import { Serie } from './progression';

// Le fantôme, c'est moi la dernière fois que j'ai fait cette séance.
// Il est toujours à l'heure, il ne se plaint jamais, et il m'énerve.

export type Duel = {
  moi: number;
  // Où il en était après autant de séries que moi
  lui: number;
  // Ce qu'il avait soulevé à la fin
  sonTotal: number;
};

function peser(series: Serie[]): number {
  return series.reduce((total, s) => total + s.kg * s.reps, 0);
}

export function affronter(mesSeries: Serie[], sesSeries: Serie[]): Duel {
  return {
    moi: peser(mesSeries),
    lui: peser(sesSeries.slice(0, mesSeries.length)),
    sonTotal: peser(sesSeries),
  };
}
