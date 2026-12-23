import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ExerciceConnu } from '../../data/historique';
import { ecrireKg } from '../../domain/textes';
import { couleurs, metaux, polices, tailles, textes } from '../theme';
import { Icone } from './Icone';

type Props = {
  exercices: ExerciceConnu[];
  onOuvrir: (nom: string) => void;
};

// Dans l'ordre où ils sont dessinés : 2e, 1er, 3e. Comme aux JO, l'hymne en moins.
const MARCHES = [
  { place: 2, hauteur: 88, couleur: metaux.argent },
  { place: 1, hauteur: 124, couleur: metaux.or },
  { place: 3, hauteur: 64, couleur: metaux.bronze },
];

// Mes trois exos les plus lourds
export function Podium({ exercices, onOuvrir }: Props) {
  const lesPlusLourds = exercices
    .filter((exo) => exo.kg > 0)
    .sort((a, b) => b.kg - a.kg)
    .slice(0, 3);

  if (lesPlusLourds.length < 3) {
    return <Text style={textes.discret}>Le podium ouvre avec 3 exercices différents.</Text>;
  }

  return (
    <View style={styles.podium}>
      {MARCHES.map(({ place, hauteur, couleur }) => {
        const exo = lesPlusLourds[place - 1];
        return (
          <Pressable
            key={place}
            accessibilityRole="button"
            accessibilityLabel={`Numéro ${place} : ${exo.nom}, ${ecrireKg(exo.kg)}`}
            style={({ pressed }) => [styles.colonne, pressed && styles.appuye]}
            onPress={() => onOuvrir(exo.nom)}
          >
            {place === 1 && <Icone nom="crown" taille={26} couleur={couleur} />}
            <Text style={styles.nom} numberOfLines={3}>
              {exo.nom}
            </Text>
            <Text style={styles.kg}>{ecrireKg(exo.kg)}</Text>
            <View style={[styles.marche, { height: hauteur, backgroundColor: couleur }]}>
              <Text style={styles.place}>{place}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  podium: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    marginTop: 8,
    marginBottom: 12,
  },
  colonne: {
    flex: 1,
    alignItems: 'center',
  },
  appuye: {
    opacity: 0.6,
  },
  nom: {
    ...textes.discret,
    fontSize: 14,
    lineHeight: 18,
    textAlign: 'center',
  },
  kg: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 24,
    marginBottom: 6,
  },
  marche: {
    alignSelf: 'stretch',
    alignItems: 'center',
    borderTopLeftRadius: tailles.arrondi,
    borderTopRightRadius: tailles.arrondi,
  },
  place: {
    color: couleurs.fond,
    fontFamily: polices.affiche,
    fontSize: 44,
    paddingRight: 4,
  },
});
