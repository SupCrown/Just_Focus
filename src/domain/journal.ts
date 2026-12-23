import { joursEntre } from './dates';
import { piocher } from './hasard';
import { comparer } from './objets';
import { SemaineResumee } from './semaine';
import { compter, ecrireNombre, ecrireQuantite } from './textes';

// La Gazette de la Fonte. Un journal avec un seul lecteur, un seul sujet, et aucun abonné.
export type Une = {
  numero: number;
  titre: string;
  chapo: string;
  breves: { rubrique: string; texte: string }[];
};

// Le lundi où le tout premier numéro aurait pu sortir
const PREMIER_NUMERO = '2026-01-05';

export function ecrireLaUne(lundi: string, semaine: SemaineResumee, avant: SemaineResumee): Une {
  return {
    numero: Math.max(1, joursEntre(PREMIER_NUMERO, lundi) / 7 + 1),
    ...choisirLeTitre(lundi, semaine, avant),
    breves: ecrireLesBreves(semaine),
  };
}

function choisirLeTitre(lundi: string, s: SemaineResumee, avant: SemaineResumee) {
  const auHasard = (titres: string[]) => piocher(titres, `${lundi}-une`);
  const bilan = `${compter(s.seances, 'séance')}, ${ecrireNombre(s.tonnage)} kg déplacés puis reposés au même endroit.`;

  if (s.seances === 0) {
    return {
      titre: auHasard(['La salle attend toujours', 'Avis de recherche', 'Les haltères s’ennuient']),
      chapo:
        s.checkIns > 0
          ? 'Aucune séance cette semaine, mais le journal est tenu. Notre rédaction garde espoir.'
          : 'Aucune séance, aucun check-in. Nos reporters ont interrogé le canapé, sans succès.',
    };
  }
  if (s.records > 0) {
    return {
      titre: s.records === 1 ? 'Record battu !' : `${s.records} records battus !`,
      chapo: `La fonte sous le choc. ${bilan}`,
    };
  }
  if (avant.tonnage > 0 && s.tonnage >= avant.tonnage * 1.1) {
    const hausse = Math.round((s.tonnage / avant.tonnage - 1) * 100);
    return {
      titre: auHasard(['Les haltères portent plainte', 'La gravité recule', 'Ça monte encore']),
      chapo: `+${hausse} % par rapport à la semaine d’avant. ${bilan}`,
    };
  }
  if (avant.tonnage > 0 && s.tonnage <= avant.tonnage * 0.7) {
    return {
      titre: auHasard(['Semaine calme', 'La fonte respire', 'On lève le pied']),
      chapo: `Moins de kilos que la semaine d’avant. Une semaine légère de temps en temps, ça fait du bien. ${bilan}`,
    };
  }
  if (s.seances >= 4) {
    return {
      titre: auHasard(['Bientôt un lit à la salle ?', 'Vu partout, surtout au squat', 'Le gérant s’inquiète']),
      chapo: bilan,
    };
  }
  return {
    titre: auHasard(['La routine tient bon', 'Rien à signaler, et tant mieux', 'Une semaine solide']),
    chapo: bilan,
  };
}

function ecrireLesBreves(s: SemaineResumee) {
  const breves: Une['breves'] = [];
  const ajouter = (rubrique: string, texte: string) => breves.push({ rubrique, texte });

  const objet = comparer(s.tonnage);
  if (objet) ajouter('Insolite', `En une semaine : à peu près ${objet}. Personne n’a rien demandé.`);

  if (s.proteines !== null) {
    ajouter('Cuisine', `${ecrireNombre(s.proteines)} g de protéines par jour en moyenne.`);
  }
  if (s.sommeil !== null) {
    ajouter(
      'Nuit',
      s.sommeil >= 7
        ? `${ecrireQuantite(s.sommeil)} h en moyenne. L’oreiller remercie.`
        : `${ecrireQuantite(s.sommeil)} h en moyenne. L’oreiller réclame des heures sup.`
    );
  }
  // Sur le moral on ne fait pas de blague quand ça ne va pas
  if (s.moral !== null) {
    ajouter(
      'Météo',
      s.moral >= 3.5
        ? 'Moral au beau fixe sur l’ensemble de la semaine.'
        : s.moral >= 2.5
          ? 'Moral variable, avec des éclaircies.'
          : 'Une semaine pas facile. En parler à quelqu’un, ça aide.'
    );
  }
  if (s.gourdes > 0) {
    ajouter('Eau', `${compter(s.gourdes, 'gourde')} : ${ecrireQuantite(s.gourdes * 0.75)} litres.`);
  }
  return breves;
}
