import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { enSaisie, lireNombre } from '../../domain/textes';
import { couleurs } from '../theme';
import { ChampNombre } from './ChampNombre';
import { GrosBouton } from './GrosBouton';

type Props = {
  numero: number;
  kgDepart: number | null;
  repsDepart: number;
  onValider: (kg: number, reps: number) => void;
};

// La série en cours : charge, reps, et le bouton pour valider
export function SerieAFaire({ numero, kgDepart, repsDepart, onValider }: Props) {
  const [kg, setKg] = useState(enSaisie(kgDepart));
  const [reps, setReps] = useState(String(repsDepart));
  const [rate, setRate] = useState(false);

  function valider() {
    const kgLus = lireNombre(kg);
    const repsLues = lireNombre(reps);

    // Une demi-rep, ça n'existe pas. Même si sur la dernière j'y crois très fort.
    if (kgLus === null || repsLues === null || !Number.isInteger(repsLues) || repsLues < 1) {
      setRate(true);
      return;
    }

    setRate(false);
    onValider(kgLus, repsLues);
  }

  return (
    <View style={styles.bloc}>
      <Text style={styles.titre}>Série {numero}</Text>
      <View style={styles.champs}>
        <View style={styles.moitie}>
          <ChampNombre nom="Charge (kg)" saisie={kg} onChange={setKg} pas={2.5} />
        </View>
        <View style={styles.moitie}>
          <ChampNombre nom="Reps" saisie={reps} onChange={setReps} pas={1} />
        </View>
      </View>
      {rate && (
        <Text style={styles.erreur}>
          Il faut une charge (0 si c'est sans poids) et un nombre de reps entier.
        </Text>
      )}
      <GrosBouton texte="Valider la série" onPress={valider} />
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: {
    marginTop: 12,
  },
  titre: {
    color: couleurs.texte,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  champs: {
    flexDirection: 'row',
    gap: 10,
  },
  moitie: {
    flex: 1,
  },
  erreur: {
    color: couleurs.jauneQuiPique,
    fontSize: 15,
    marginTop: 8,
  },
});
