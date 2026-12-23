import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import { expliquerErreur } from '../data/coach/ApiCoachProvider';
import { reveillerLeCoach } from '../data/coach/discussion';
import {
  enregistrerMotDuSoir,
  lireMotDuSoir,
  MotDuSoir,
  preparerMotDuSoir,
} from '../data/motsDuSoir';

// Le mot du soir d'un jour donné : le lire, et l'écrire après un check-in
export function useMotDuSoir(date: string) {
  const db = useSQLiteContext();
  const [mot, setMot] = useState<MotDuSoir | null>(null);
  // Le coach est en train d'écrire le sien
  const [coachEcrit, setCoachEcrit] = useState(false);

  const relire = useCallback(async () => setMot(await lireMotDuSoir(db, date)), [db, date]);

  useEffect(() => {
    relire();
  }, [relire]);

  const ecrire = useCallback(async () => {
    // D'abord un mot écrit d'avance, pour ne jamais rester sans rien
    await enregistrerMotDuSoir(db, await preparerMotDuSoir(db, date));
    await relire();

    // Ensuite, si le coach est branché, le sien prend la place
    const coach = await reveillerLeCoach(db);
    if (!coach) return;
    setCoachEcrit(true);
    try {
      const texte = await coach.ecrireMotDuSoir(date);
      await enregistrerMotDuSoir(db, { date, texte, auteur: 'coach' });
      await relire();
    } catch (erreur) {
      // Tant pis, on garde le premier. Pas de message d'erreur à 22 h, c'est inhumain.
      console.warn('Mot du coach raté :', expliquerErreur(erreur));
    } finally {
      setCoachEcrit(false);
    }
  }, [db, date, relire]);

  return { mot, coachEcrit, relire, ecrire };
}
