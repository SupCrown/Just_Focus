import { SQLiteDatabase } from 'expo-sqlite';

import { MessageCoach, ReglagesCoach } from '../../domain/coach';
import { lundiDe } from '../../domain/dates';
import { ecrireReglage, lireReglage } from '../reglages';
import { ApiCoachProvider } from './ApiCoachProvider';
import { Avant, revenirEnArriere } from './changements';
import { lireCle } from './cle';

// ---------- Le coach est-il branché ? ----------

export function lireReglagesCoach(db: SQLiteDatabase): Promise<ReglagesCoach | null> {
  return lireReglage<ReglagesCoach | null>(db, 'coach', null);
}

export function ecrireReglagesCoach(db: SQLiteDatabase, reglages: ReglagesCoach | null) {
  return ecrireReglage(db, 'coach', reglages);
}

// null = pas de clé ou pas de modèle choisi, donc on se débrouille tout seul
export async function reveillerLeCoach(db: SQLiteDatabase): Promise<ApiCoachProvider | null> {
  const reglages = await lireReglagesCoach(db);
  const cle = await lireCle();
  return cle && reglages ? new ApiCoachProvider(db, cle, reglages) : null;
}

// ---------- La discussion de la semaine ----------

// Chaque lundi on repart de zéro : les vieux messages sont effacés.
// Le coach garde mes données des semaines d'avant, mais pas mes états d'âme du mardi.
export async function lireDiscussion(db: SQLiteDatabase, date: string): Promise<MessageCoach[]> {
  const semaine = lundiDe(date);
  await db.runAsync('DELETE FROM discussion WHERE semaine != ?', semaine);
  return db.getAllAsync<MessageCoach>(
    'SELECT id, role, texte, changements, annule FROM discussion ORDER BY id'
  );
}

export async function ajouterMessage(
  db: SQLiteDatabase,
  date: string,
  message: { role: 'moi' | 'coach'; texte: string; changements?: string[]; avant?: Avant | null }
) {
  const { role, texte, changements = [], avant = null } = message;
  await db.runAsync(
    'INSERT INTO discussion (semaine, role, texte, changements, avant) VALUES (?, ?, ?, ?, ?)',
    lundiDe(date),
    role,
    texte,
    changements.join('\n'),
    // La photo d'avant ne sert que s'il a vraiment changé quelque chose
    changements.length > 0 ? JSON.stringify(avant) : null
  );
}

// Remet le programme et les calories comme avant ce message
export async function annulerChangements(db: SQLiteDatabase, messageId: number) {
  const ligne = await db.getFirstAsync<{ avant: string | null }>(
    'SELECT avant FROM discussion WHERE id = ?',
    messageId
  );
  if (!ligne?.avant) return;

  await revenirEnArriere(db, JSON.parse(ligne.avant));
  await db.runAsync('UPDATE discussion SET annule = 1 WHERE id = ?', messageId);
}
