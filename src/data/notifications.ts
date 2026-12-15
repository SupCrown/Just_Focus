import * as Notifications from 'expo-notifications';
import { SQLiteDatabase } from 'expo-sqlite';

import { aujourdhui } from '../domain/dates';
import { Notif, numeroDuJour, prevoirNotifs } from '../domain/rappels';
import { lireJournee } from './journees';
import { trouverPlan } from './plans';
import { lireRappels } from './reglages';

// Tout se passe sur le téléphone : pas de serveur, pas d'internet.

const CANAL = 'rappels';
const REPOS = 'repos';

// Quand l'app est ouverte, le minuteur est déjà à l'écran : pas besoin d'une notif en plus
Notifications.setNotificationHandler({
  handleNotification: async (notif) => {
    const onLaMontre = notif.request.identifier !== REPOS;
    return {
      shouldShowBanner: onLaMontre,
      shouldShowList: onLaMontre,
      shouldPlaySound: onLaMontre,
      shouldSetBadge: false,
    };
  },
});

// Demande l'autorisation si besoin. Répond false si c'est refusé.
export async function autoriserNotifs(): Promise<boolean> {
  // Android veut que le canal existe AVANT de poser la question.
  // Ce n'est écrit nulle part en gros. Je l'écris donc ici : AVANT.
  await Notifications.setNotificationChannelAsync(CANAL, {
    name: 'Rappels',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 500, 200, 500],
  });

  const actuel = await Notifications.getPermissionsAsync();
  if (actuel.granted || !actuel.canAskAgain) return actuel.granted;

  return (await Notifications.requestPermissionsAsync()).granted;
}

// Une seule mise à jour à la fois, les suivantes font la queue.
// Sinon, si je coche 3 gourdes en 1 seconde, tout se mélange.
let file: Promise<void> = Promise.resolve();

export function programmerRappels(db: SQLiteDatabase): Promise<void> {
  file = file
    .then(() => toutReprogrammer(db))
    .catch((erreur) => console.warn('Rappels pas programmés', erreur));
  return file;
}

async function toutReprogrammer(db: SQLiteDatabase) {
  const date = aujourdhui();
  const rappels = await lireRappels(db);
  const plan = await trouverPlan(db, date);
  const { gourdes } = await lireJournee(db, date);

  const voulues = prevoirNotifs(rappels, plan, date, gourdes);
  const dejaLa = await Notifications.getAllScheduledNotificationsAsync();

  for (const { identifier } of dejaLa) {
    const encoreUtile = identifier === REPOS || voulues.some((n) => n.id === identifier);
    if (!encoreUtile) await Notifications.cancelScheduledNotificationAsync(identifier);
  }

  // Même identifiant = ça remplace l'ancienne, donc jamais de doublon
  for (const notif of voulues) {
    const trigger = declencheur(notif);
    if (!trigger) continue;
    await Notifications.scheduleNotificationAsync({
      identifier: notif.id,
      content: { title: 'Just Focus', body: notif.texte },
      trigger,
    });
  }
}

// Traduit "quand" dans la langue d'Expo. null = c'est déjà passé.
function declencheur({ quand, heure, minute }: Notif): Notifications.NotificationTriggerInput {
  const types = Notifications.SchedulableTriggerInputTypes;

  if ('date' in quand) {
    const [annee, mois, jour] = quand.date.split('-').map(Number);
    const moment = new Date(annee, mois - 1, jour, heure, minute);
    return moment > new Date() ? { type: types.DATE, date: moment, channelId: CANAL } : null;
  }

  if (quand.chaque === 'semaine') {
    const weekday = numeroDuJour(quand.jour);
    return { type: types.WEEKLY, weekday, hour: heure, minute, channelId: CANAL };
  }

  return { type: types.DAILY, hour: heure, minute, channelId: CANAL };
}

// ---------- Fin du repos ----------

// Pour quand je suis parti sur une autre app pendant le repos (ça n'arrive jamais)
export async function prevenirFinDuRepos(fin: number) {
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: REPOS,
      content: { title: 'Repos fini', body: 'Au boulot !' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fin,
        channelId: CANAL,
      },
    });
  } catch (erreur) {
    console.warn('Pas de notif pour le repos', erreur);
  }
}

export async function oublierFinDuRepos() {
  try {
    await Notifications.cancelScheduledNotificationAsync(REPOS);
  } catch (erreur) {
    console.warn('Notif de repos pas annulée', erreur);
  }
}
