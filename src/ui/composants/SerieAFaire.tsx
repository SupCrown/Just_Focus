import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { disquesParCote } from '../../domain/disques';
import { ecrireQuantite, enSaisie, lireNombre } from '../../domain/textes';
import { textes } from '../theme';
import { ChampNombre } from './ChampNombre';
import { GrosBouton } from './GrosBouton';

type Props = {
  numero: number;
  kgDepart: number | null;
  repsDepart: number;
  // Affiche les disques à mettre de chaque côté
  aLaBarre: boolean;
  // Pourquoi l'app propose cette charge
  conseil?: string;
  onValider: (kg: number, reps: number) => void;
};

// La série en cours : charge, reps, et le bouton pour valider
export function SerieAFaire(props: Props) {
  const { numero, kgDepart, repsDepart, aLaBarre, conseil = '', onValider } = props;
  const [kg, setKg] = useState(enSaisie(kgDepart));
  const [reps, setReps] = useState(String(repsDepart));
  const [rate, setRate] = useState(false);

  const kgLus = lireNombre(kg);

  function valider() {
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
      {conseil !== '' && <Text style={[textes.alerte, styles.conseil]}>{conseil}</Text>}
      <View style={styles.champs}>
        <View style={styles.moitie}>
          <ChampNombre nom="Charge (kg)" saisie={kg} onChange={setKg} pas={2.5} />
        </View>
        <View style={styles.moitie}>
          <ChampNombre nom="Reps" saisie={reps} onChange={setReps} pas={1} />
        </View>
      </View>

      {aLaBarre && kgLus !== null && (
        <Text style={[textes.discret, styles.disques]}>{expliquerDisques(kgLus)}</Text>
      )}
      {rate && (
        <Text style={textes.alerte}>
          Il faut une charge (0 si c'est sans poids) et un nombre de reps entier.
        </Text>
      )}
      <GrosBouton texte={`Valider la série ${numero}`} icone="check-bold" onPress={valider} />
    </View>
  );
}

// "Par côté : 20 + 2,5"
function expliquerDisques(kg: number): string {
  const pile = disquesParCote(kg);
  if (pile === null) return 'Pas faisable avec une barre de 20 kg';
  if (pile.length === 0) return 'La barre toute seule';
  return `Par côté : ${pile.map(ecrireQuantite).join(' + ')}`;
}

const styles = StyleSheet.create({
  bloc: {
    marginTop: 14,
  },
  conseil: {
    marginTop: 0,
    marginBottom: 10,
  },
  champs: {
    flexDirection: 'row',
    gap: 10,
  },
  moitie: {
    flex: 1,
  },
  disques: {
    marginTop: 10,
    textAlign: 'center',
  },
});
