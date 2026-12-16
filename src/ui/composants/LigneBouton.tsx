import { Pressable, StyleSheet, Text, View } from 'react-native';

import { couleurs, polices, tailles, textes } from '../theme';
import { Icone, NomIcone } from './Icone';

type Props = {
  nom: string;
  // Une deuxième ligne plus petite sous le nom
  sousNom?: string;
  detail?: string;
  icone?: NomIcone;
  onPress: () => void;
};

// Une ligne de liste qu'on peut toucher : le nom à gauche, le détail et une flèche à droite
export function LigneBouton({ nom, sousNom, detail, icone, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.ligne, pressed && styles.appuyee]}
      onPress={onPress}
    >
      {icone && <Icone nom={icone} couleur={couleurs.texteDiscret} />}
      <View style={styles.noms}>
        <Text style={textes.courant}>{nom}</Text>
        {sousNom && (
          <Text style={textes.discret} numberOfLines={1}>
            {sousNom}
          </Text>
        )}
      </View>
      {detail && <Text style={styles.detail}>{detail}</Text>}
      <Icone nom="chevron-right" couleur={couleurs.texteDiscret} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ligne: {
    minHeight: tailles.doigtsMoites,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
    borderTopColor: couleurs.bordure,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  appuyee: {
    opacity: 0.6,
  },
  noms: {
    flex: 1,
  },
  detail: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 18,
  },
});
