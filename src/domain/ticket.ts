import { Bilan } from './bouffe';
import { checkInFait, JourResume, remplissage } from './jours';
import { piocher } from './hasard';
import { Serie } from './progression';
import { ecrireNombre, ecrireQuantite } from './textes';

// Le bilan de la journée, écrit comme un ticket de caisse.
// L'idée m'est venue en payant 14 € de skyr.
export type LigneTicket =
  | { type: 'pointilles' }
  | { type: 'titre'; texte: string }
  | { type: 'article'; nom: string; prix: string; gras?: boolean };

const MERCIS = [
  'Merci de votre visite',
  'Ni repris, ni échangé',
  'Courbatures offertes',
  'Conservez ce ticket',
  'À bientôt sous la barre',
  'Service non compris',
];

export function direMerci(date: string): string {
  return piocher(MERCIS, `${date}-merci`);
}

const etoiles = (note: number) => '★'.repeat(note) + '☆'.repeat(5 - note);

export function ecrireTicket(
  jour: JourResume,
  exos: { nom: string; series: Serie[] }[],
  objectif: Bilan
): LigneTicket[] {
  const lignes: LigneTicket[] = [];
  const article = (nom: string, prix: string, gras = false) =>
    lignes.push({ type: 'article', nom, prix, gras });
  const rayon = (texte: string) => lignes.push({ type: 'pointilles' }, { type: 'titre', texte });

  rayon('Salle');
  if (jour.seance) {
    for (const { nom, series } of exos) {
      if (series.length === 0) continue;
      const poids = series.reduce((total, s) => total + s.kg * s.reps, 0);
      const reps = series.reduce((total, s) => total + s.reps, 0);
      // Au poids du corps il n'y a pas de kilos à facturer, alors on facture les reps
      article(`${series.length}x ${nom}`, poids > 0 ? `${ecrireNombre(poids)} kg` : `${reps} reps`);
    }
    if (jour.records > 0) article('Records', String(jour.records), true);
    article('Total soulevé', `${ecrireNombre(jour.tonnage)} kg`, true);
  } else {
    article(jour.repos ? 'Repos' : 'Séance non retirée', jour.repos ? 'gratuit' : '0 kg');
  }

  rayon('Cuisine');
  article('Calories', `${ecrireNombre(jour.kcal)} / ${ecrireNombre(objectif.kcal)}`);
  article('Protéines', `${ecrireNombre(jour.proteines)} / ${ecrireNombre(objectif.proteines)} g`);
  article('Gourdes', `${jour.gourdes} / 4`);

  rayon('Check-in');
  if (checkInFait(jour)) {
    if (jour.sommeil !== null) article('Sommeil', `${ecrireQuantite(jour.sommeil)} h`);
    if (jour.energie !== null) article('Énergie', etoiles(jour.energie));
    if (jour.moral !== null) article('Moral', etoiles(jour.moral));
  } else {
    article('Oublié en caisse', '-');
  }

  lignes.push({ type: 'pointilles' });
  article('Journée remplie', `${remplissage(jour, objectif)} %`, true);
  return lignes;
}

// Les barres du code-barres : [largeur du trait, largeur du vide]. Il ne scanne rien, j'ai essayé.
export function codeBarres(date: string): [number, number][] {
  const chiffres = date.replace(/-/g, '').split('').map(Number);
  return chiffres.flatMap((c, i): [number, number][] => [
    [1 + (c % 3), 1 + (c % 2)],
    [1 + ((c + i) % 4), 2],
    [1, 1 + (i % 3)],
  ]);
}
