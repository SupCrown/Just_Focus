import { piocher } from './hasard';

// Le tribunal des séances ratées. L'accusé, c'est moi. Le juge aussi. Ça se passe bien en général.

export type Motif =
  | 'malade'
  | 'mal'
  | 'fatigue'
  | 'travail'
  | 'imprevu'
  | 'flemme'
  | 'oubli'
  | 'pluie'
  | 'decalee';

export const MOTIFS: { valeur: Motif; nom: string }[] = [
  { valeur: 'malade', nom: 'Malade' },
  { valeur: 'mal', nom: 'Mal quelque part' },
  { valeur: 'fatigue', nom: 'Plus de jus' },
  { valeur: 'travail', nom: 'Le travail' },
  { valeur: 'imprevu', nom: 'Un imprévu' },
  { valeur: 'flemme', nom: 'La flemme' },
  { valeur: 'oubli', nom: 'J’ai oublié' },
  { valeur: 'pluie', nom: 'Il pleuvait' },
  { valeur: 'decalee', nom: 'Faite un autre jour' },
];

export type Verdict = { decision: string; texte: string };

// Ceux-là ne se discutent pas. Et malade ou blessé, on ne plaisante pas avec.
const RELAXES: Partial<Record<Motif, string>> = {
  malade: 'On ne s’entraîne pas malade. Repose-toi, et vois un médecin si ça dure.',
  decalee: 'Séance déplacée, pas séance ratée. Le dossier est vide, la cour rentre chez elle.',
  mal: 'Forcer sur une douleur coûte plus cher qu’une séance. Si ça ne passe pas, vois un médecin.',
};

const JUGEMENTS: Partial<Record<Motif, { decision: string; textes: string[] }>> = {
  fatigue: {
    decision: 'Relaxe',
    textes: [
      'Se reposer quand il faut, c’est aussi s’entraîner. Couche-toi tôt, ordre du tribunal.',
      'La cour a vu tes cernes. Affaire classée. La prochaine fois, essaie la version allégée.',
    ],
  },
  travail: {
    decision: 'Sursis',
    textes: [
      'La cour comprend. Mais une séance express dure 20 minutes, et ta dernière réunion en a duré 90.',
      'Le travail nourrit, la salle aussi. Reporte la séance à demain et on oublie tout.',
    ],
  },
  imprevu: {
    decision: 'Non-lieu',
    textes: [
      'La vie arrive. Le tribunal n’a rien à redire.',
      'Un imprévu, c’est un imprévu. Trois imprévus par semaine, c’est un planning à revoir.',
    ],
  },
  flemme: {
    decision: 'Coupable',
    textes: [
      'Mais honnête, donc peine réduite : 10 pompes, exécution immédiate.',
      'Aveu enregistré. Condamnation : 10 minutes de marche et une séance cette semaine.',
      'La cour apprécie la franchise. 20 squats sans charge et tu es libre.',
    ],
  },
  oubli: {
    decision: 'Coupable',
    textes: [
      'Oublier la salle, passe encore. Mais les jambes, elles, s’en souviennent.',
      'Peine : active le rappel de séance dans les réglages. Il ne te lâchera pas.',
    ],
  },
  pluie: {
    decision: 'Coupable',
    textes: [
      'La salle a un toit. La cour a vérifié.',
      'Le tribunal rappelle que tu bois 3 litres d’eau par jour. Un peu plus, un peu moins.',
    ],
  },
};

const HABITUDE = 3;

// deja = combien de fois ce motif a déjà servi, cette fois comprise
export function juger(motif: Motif, date: string, deja: number): Verdict {
  const relaxe = RELAXES[motif];
  if (relaxe) return { decision: 'Relaxe', texte: relaxe };

  const { decision, textes } = JUGEMENTS[motif]!;
  const texte = piocher(textes, `${date}-${motif}`);
  const recidive = deja >= HABITUDE ? ` C’est la ${deja}e fois : le greffier connaît ton nom.` : '';
  return { decision, texte: texte + recidive };
}
