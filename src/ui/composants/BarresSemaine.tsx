import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Bilan } from '../../domain/bouffe';
import { JOURS, NOMS_DES_JOURS } from '../../domain/dates';
import { JourResume, remplissage } from '../../domain/jours';
import { couleurs, polices, textes } from '../theme';
import { Icone } from './Icone';

const HAUTEUR = 130;

type Props = {
  // Du lundi au dimanche
  jours: JourResume[];
  objectif: Bilan;
  aujourdhui: string;
  onOuvrir: (date: string) => void;
};

// Sept barres, une par jour : plus la journée est remplie, plus ça monte. On touche pour l'ouvrir.
export function BarresSemaine({ jours, objectif, aujourdhui, onOuvrir }: Props) {
  return (
    <View style={styles.ligne}>
      {jours.map((jour, i) => {
        const part = remplissage(jour, objectif);
        const nom = NOMS_DES_JOURS[JOURS[i]];
        return (
          <Pressable
            key={jour.date}
            accessibilityRole="button"
            accessibilityLabel={`Bilan de ${nom.toLowerCase()} : ${part} %`}
            style={({ pressed }) => [styles.jour, pressed && styles.appuye]}
            onPress={() => onOuvrir(jour.date)}
          >
            <Text style={styles.valeur}>{jour.date <= aujourdhui ? part : ''}</Text>
            <View style={styles.rail}>
              <View style={[styles.barre, { height: `${part}%` }]} />
            </View>
            <View style={styles.pastille}>
              {jour.seance && <Icone nom="dumbbell" taille={16} couleur={couleurs.jauneQuiPique} />}
            </View>
            <Text style={[textes.etiquette, jour.date === aujourdhui && styles.jourMeme]}>
              {nom[0]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  jour: {
    flex: 1,
    alignItems: 'center',
  },
  appuye: {
    opacity: 0.6,
  },
  valeur: {
    height: 22,
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 16,
  },
  rail: {
    alignSelf: 'stretch',
    height: HAUTEUR,
    justifyContent: 'flex-end',
    backgroundColor: couleurs.fondBouton,
  },
  barre: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  pastille: {
    height: 24,
    justifyContent: 'center',
  },
  jourMeme: {
    color: couleurs.texte,
  },
});
