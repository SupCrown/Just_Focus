import { SQLiteDatabase } from 'expo-sqlite';

import { additionner } from '../../domain/bouffe';
import { Acces } from '../../domain/coach';
import { ajouterJours, ecrireDate, lundiDe } from '../../domain/dates';
import { faireLeBilan } from '../../domain/seance';
import { resumerExercice } from '../../domain/textes';
import { lireJournees } from '../journees';
import { lireMesures } from '../mesures';
import { trouverPlanDuMoment } from '../plans';
import { lireReponses } from '../programmes';
import { lireObjectif, lireProfil } from '../reglages';
import { lireRepas } from '../repas';
import { lireConstantesEntre } from '../sante';
import { lireSeancesFinies } from '../seances';
import { lireNiveauxGagnes } from '../succes';

// Tout ce qu'on raconte au coach. Règle numéro 1 : ce qui n'est pas coché n'existe pas.

const SEMAINES_EN_DETAIL = 3;
const SEMAINES_RESUMEES = 12;

export async function raconterMaVie(
  db: SQLiteDatabase,
  date: string,
  acces: Acces[]
): Promise<string> {
  const voit = (quoi: Acces) => acces.includes(quoi);
  const lundi = lundiDe(date);
  const infos: Record<string, unknown> = { aujourdhui: `${ecrireDate(date)} (${date})` };

  if (voit('profil')) {
    const { prenom, age, taille } = await lireProfil(db);
    const reponses = (await lireReponses(db))?.reponses;
    infos.profil = { prenom, age, tailleCm: taille, ...reponses };
  }

  if (voit('programme')) {
    const plan = await trouverPlanDuMoment(db, date);
    if (plan) {
      infos.objectifsParJour = await lireObjectif(db, plan);
      infos.programme = plan.days.map((jour) => ({
        jour: jour.weekday,
        seance: jour.session,
        exercices: jour.exercises.map((exo) => `${exo.name} : ${resumerExercice(exo)}`),
        fin: jour.finishers.map((f) => f.name),
      }));
    }
  }

  if (voit('badges')) infos.badges = await lireNiveauxGagnes(db);

  const debutDuDetail = ajouterJours(lundi, -7 * (SEMAINES_EN_DETAIL - 1));
  infos.detail = await raconterPeriode(db, debutDuDetail, date, acces);
  infos.semainesDAvant = await resumerSemaines(db, debutDuDetail, acces);

  return JSON.stringify(infos);
}

// Jour par jour, avec seulement ce qui est coché. Sert aussi quand le coach
// demande à relire une vieille semaine.
export async function raconterPeriode(
  db: SQLiteDatabase,
  du: string,
  au: string,
  acces: Acces[]
): Promise<Record<string, unknown>> {
  const voit = (quoi: Acces) => acces.includes(quoi);
  const infos: Record<string, unknown> = { du, au };

  if (voit('seances')) {
    infos.seances = (await lireSeancesFinies(db, du, au)).map((s) => ({
      date: s.date,
      nom: s.nom,
      ...faireLeBilan(s.exercices.flatMap((exo) => exo.series), s.debut, s.fin),
      exercices: s.exercices.map((exo) => ({
        nom: exo.nom,
        prevu: `${exo.series_visees} séries, reps ${exo.reps_visees}`,
        fait: exo.series.map((serie) => `${serie.kg}x${serie.reps}`).join(' ') || 'sauté',
        ...(voit('commentaires') && exo.commentaire ? { note: exo.commentaire } : {}),
      })),
      ...(voit('commentaires') && s.ressenti ? { ressenti: s.ressenti } : {}),
      ...(voit('douleurs') && s.douleur ? { douleur: `${s.douleur_zone} ${s.douleur_note}` } : {}),
    }));
  }

  if (voit('repas')) {
    infos.repas = (await lireRepas(db, du, au)).map((r) => {
      const total = additionner(r.ingredients);
      return {
        date: r.date,
        type: r.type,
        kcal: Math.round(total.kcal),
        proteines: Math.round(total.proteines),
        contenu: r.ingredients.map((ing) => `${ing.nom} ${ing.quantite} ${ing.unite}`).join(', '),
      };
    });
  }

  if (voit('poids')) {
    infos.poids = (await lireMesures(db, du, au)).map((m) => ({
      date: m.date,
      kg: m.poids_kg,
      tourDeTailleCm: m.tour_de_taille_cm,
    }));
  }

  if (voit('checkins') || voit('suivi')) {
    infos.jours = (await lireJournees(db, du, au)).map((j) => ({
      date: j.date,
      ...(voit('checkins')
        ? { sommeilH: j.sommeil_h, energie: j.energie, moral: j.moral, mot: j.note }
        : {}),
      ...(voit('suivi')
        ? { gourdes: j.gourdes, creatine: j.creatine, pas: j.pas, cardioMin: j.cardio_min }
        : {}),
    }));
  }

  if (voit('sante')) infos.montre = await lireConstantesEntre(db, du, au);

  return infos;
}

// Les semaines plus vieilles, en une ligne chacune. Il peut demander le détail s'il veut.
async function resumerSemaines(db: SQLiteDatabase, avant: string, acces: Acces[]) {
  if (!acces.includes('seances')) return [];

  const debut = ajouterJours(avant, -7 * SEMAINES_RESUMEES);
  const seances = await lireSeancesFinies(db, debut, ajouterJours(avant, -1));
  const parSemaine = new Map<string, { seances: number; tonnage: number }>();

  for (const s of seances) {
    const semaine = parSemaine.get(lundiDe(s.date)) ?? { seances: 0, tonnage: 0 };
    const { tonnage } = faireLeBilan(s.exercices.flatMap((exo) => exo.series), null, null);
    parSemaine.set(lundiDe(s.date), {
      seances: semaine.seances + 1,
      tonnage: semaine.tonnage + tonnage,
    });
  }
  return [...parSemaine].map(([lundi, total]) => ({ lundi, ...total }));
}
