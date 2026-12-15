import { Pressable, StyleSheet, Text } from 'react-native';

import { couleurs, polices, tailles } from '../theme';

type Props = {
  texte: string;
  onPress: () => void;
  // "discret" = juste une bordure, pour les actions moins importantes
  discret?: boolean;
};

export function GrosBouton({ texte, onPress, discret = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.bouton,
        discret ? styles.discret : styles.plein,
        pressed && styles.appuye,
      ]}
    >
      <Text style={[styles.texte, discret && styles.texteDiscret]}>{texte}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: {
    minHeight: tailles.doigtsMoites,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: tailles.marge,
    borderRadius: tailles.arrondi,
    borderWidth: tailles.bordure,
    marginTop: 12,
  },
  plein: {
    backgroundColor: couleurs.jauneQuiPique,
    borderColor: couleurs.jauneQuiPique,
  },
  discret: {
    borderColor: couleurs.bordure,
  },
  appuye: {
    opacity: 0.6,
  },
  texte: {
    color: couleurs.fond,
    fontFamily: polices.titre,
    fontSize: 20,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  texteDiscret: {
    color: couleurs.texte,
  },
});
