import { useEffect, useState } from 'react';
import { StyleSheet, Text, Vibration, View } from 'react-native';

import { ecrireChrono } from '../../domain/textes';
import { couleurs, polices, tailles } from '../theme';
import { GrosBouton } from './GrosBouton';

type Props = {
  // L'heure de fin du repos, en millisecondes
  fin: number;
  onFermer: () => void;
};

// On ne compte pas "moins 1 chaque seconde" : on regarde l'heure de fin.
// Comme ça, même si le téléphone rame, le repos dure vraiment le temps prévu.
export function Minuteur({ fin, onFermer }: Props) {
  const [maintenant, setMaintenant] = useState(Date.now());
  const reste = Math.max(0, Math.ceil((fin - maintenant) / 1000));
  const fini = reste === 0;

  useEffect(() => {
    if (fini) {
      Vibration.vibrate([0, 500, 200, 500]);
      return;
    }
    const tictac = setInterval(() => setMaintenant(Date.now()), 250);
    return () => clearInterval(tictac);
  }, [fini]);

  return (
    <View style={styles.bandeau}>
      <Text style={[styles.chrono, fini && styles.chronoFini]}>
        {fini ? 'Au boulot !' : ecrireChrono(reste)}
      </Text>
      <GrosBouton texte={fini ? 'OK' : 'Passer'} discret onPress={onFermer} />
    </View>
  );
}

const styles = StyleSheet.create({
  bandeau: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: tailles.marge,
    paddingBottom: 12,
    backgroundColor: couleurs.fondCarte,
    borderTopColor: couleurs.jauneQuiPique,
    borderTopWidth: tailles.bordure,
  },
  chrono: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 44,
    marginTop: 12,
  },
  chronoFini: {
    color: couleurs.jauneQuiPique,
    textTransform: 'uppercase',
  },
});
