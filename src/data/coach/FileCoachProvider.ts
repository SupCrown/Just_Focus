import { SQLiteDatabase } from 'expo-sqlite';

import { additionner } from '../../domain/bouffe';
import { CoachProvider } from '../../domain/coach';
import { ajouterJours } from '../../domain/dates';
import { CoachExport, CoachPlan, formatExport } from '../../domain/formats';
import { lirePlan } from '../../domain/lirePlan';
import { lireJournees } from '../journees';
import { lireMesures } from '../mesures';
import { trouverPlan } from '../plans';
import { lireObjectif, lireProfil } from '../reglages';
import { lireRepas } from '../repas';
import { lireSeancesFinies } from '../seances';

export class FileCoachProvider implements CoachProvider {
  db: SQLiteDatabase;

  constructor(db: SQLiteDatabase) {
    this.db = db;
  }

  // Ramasse toute la semaine et la range dans le format d'export
  async exportWeek(weekId: string): Promise<CoachExport> {
    const du = weekId;
    const au = ajouterJours(weekId, 6);

    const profil = await lireProfil(this.db);
    if (!profil.age || !profil.taille) {
      throw new Error("Remplis d'abord ton profil (âge et taille), plus bas dans cette page.");
    }

    const plan = await trouverPlan(this.db, au);
    if (!plan) {
      throw new Error("Il n'y avait pas encore de programme cette semaine-là.");
    }

    const objectif = await lireObjectif(this.db, plan);
    const mesures = await lireMesures(this.db, du, au);
    const seances = await lireSeancesFinies(this.db, du, au);
    const repas = await lireRepas(this.db, du, au);
    const journees = await lireJournees(this.db, du, au);

    const semaine: CoachExport = {
      schemaVersion: 1,
      type: 'export',
      user: { name: profil.prenom, age: profil.age, heightCm: profil.taille },
      period: { from: du, to: au },
      targets: { kcal: objectif.kcal, proteinG: objectif.proteines },

      bodyweight: mesures.flatMap((m) =>
        m.poids_kg === null ? [] : [{ date: m.date, kg: m.poids_kg }]
      ),

      workouts: seances.map((s) => ({
        date: s.date,
        session: s.nom,
        exercises: s.exercices.map((exo) => ({
          name: exo.nom,
          target: { sets: exo.series_visees, reps: exo.reps_visees, kg: exo.kg_vises },
          sets: exo.series.map(({ kg, reps }) => ({ kg, reps })),
          skipped: exo.series.length === 0,
          comment: exo.commentaire,
        })),
        feeling: s.ressenti,
        pain: { has: s.douleur === 1, zone: s.douleur_zone, note: s.douleur_note },
      })),

      meals: repas.map((r) => {
        const total = additionner(r.ingredients);
        return {
          date: r.date,
          type: r.type,
          items: r.ingredients.map((ing) => ({
            food: ing.nom,
            qty: ing.quantite,
            unit: ing.unite,
          })),
          kcal: Math.round(total.kcal),
          proteinG: Math.round(total.proteines * 10) / 10,
          validated: true,
        };
      }),

      daily: journees.map((j) => ({
        date: j.date,
        steps: j.pas,
        waterBottles: j.gourdes,
        creatine: j.creatine === 1,
        cardioMin: j.cardio_min,
        sleepH: j.sommeil_h,
        energy: j.energie,
        mood: j.moral,
        note: j.note,
      })),
    };

    // On vérifie aussi ce qu'on envoie. Je ne fais confiance à personne, surtout pas à moi.
    return formatExport.parse(semaine);
  }

  // input = le texte du fichier
  async importPlan(input: unknown): Promise<CoachPlan> {
    const texte = String(input);

    // Les IA adorent écrire "Voici ton plan !" autour du JSON.
    // On garde seulement ce qu'il y a entre la première et la dernière accolade.
    const debut = texte.indexOf('{');
    const fin = texte.lastIndexOf('}');

    let contenu: unknown;
    try {
      contenu = JSON.parse(texte.slice(debut, fin + 1));
    } catch {
      throw new Error("Ce fichier n'est pas du JSON, ou il est abîmé.");
    }

    return lirePlan(contenu);
  }
}
