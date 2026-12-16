import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, Vibration, View } from 'react-native';

import { ecrireChrono } from '../../domain/textes';
import { couleurs, polices, tailles, textes } from '../theme';

const UN_PEU = 15; // secondes

type Props = {
  // L'heure de fin du repos, en millisecondes
  fin: number;
  // La durée totale en secondes, pour la barre
  duree: number;
  onDecaler: (secondes: number) => void;
  onFermer: () => void;
};

// On ne compte pas "moins 1 chaque seconde" : on regarde l'heure de fin.
// Comme ça, même si le téléphone rame, le repos dure vraiment le temps prévu.
export function Minuteur({ fin, duree, onDecaler, onFermer }: Props) {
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
    <View style={[styles.bandeau, fini && styles.bandeauFini]}>
      {!fini && (
        <View style={styles.rail}>
          <View style={[styles.barre, { width: `${Math.min(100, (reste / duree) * 100)}%` }]} />
        </View>
      )}

      <View style={styles.ligne}>
        <View style={styles.temps}>
          <Text style={[textes.etiquette, fini && styles.noir]}>Repos</Text>
          <Text style={[styles.chrono, fini && styles.chronoFini]}>
            {fini ? 'Au boulot !' : ecrireChrono(reste)}
          </Text>
        </View>
        {!fini && (
          <>
            <Bouton texte="−15" onPress={() => onDecaler(-UN_PEU)} />
            <Bouton texte="+15" onPress={() => onDecaler(UN_PEU)} />
          </>
        )}
        <Bouton texte={fini ? 'OK' : 'Passer'} noir={fini} onPress={onFermer} />
      </View>
    </View>
  );
}

type BoutonProps = { texte: string; noir?: boolean; onPress: () => void };

function Bouton({ texte, noir = false, onPress }: BoutonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.bouton, noir && styles.boutonNoir, pressed && styles.appuye]}
      onPress={onPress}
    >
      <Text style={styles.texteBouton}>{texte}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bandeau: {
    backgroundColor: couleurs.fondCarte,
  },
  bandeauFini: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  rail: {
    height: 6,
    backgroundColor: couleurs.bordure,
  },
  barre: {
    height: 6,
    backgroundColor: couleurs.jauneQuiPique,
  },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: tailles.marge,
    paddingVertical: 8,
  },
  temps: {
    flex: 1,
  },
  chrono: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 50,
    lineHeight: 52,
  },
  chronoFini: {
    ...textes.affiche,
    color: couleurs.fond,
    fontSize: 40,
    lineHeight: 52,
  },
  noir: {
    color: couleurs.fond,
  },
  bouton: {
    height: tailles.doigtsMoites,
    minWidth: tailles.doigtsMoites,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    backgroundColor: couleurs.fondBouton,
    borderRadius: tailles.arrondi,
  },
  boutonNoir: {
    backgroundColor: couleurs.fond,
  },
  appuye: {
    opacity: 0.6,
  },
  texteBouton: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 20,
    textTransform: 'uppercase',
  },
});
