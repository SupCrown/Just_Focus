import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { aujourdhui } from '../domain/dates';

// La date du jour, revérifiée chaque fois que l'app revient à l'écran.
// Sans ça, si l'app reste ouverte la nuit, elle se croit encore hier.
// (Je la comprends, moi aussi je vis en décalé depuis ce projet.)
export function useDateDuJour(): string {
  const [date, setDate] = useState(aujourdhui());

  useEffect(() => {
    const oreille = AppState.addEventListener('change', () => setDate(aujourdhui()));
    return () => oreille.remove();
  }, []);

  return date;
}
