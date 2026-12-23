import { Pressable, StyleSheet, Text, View } from 'react-native';

import { couleurs, polices, tailles } from '../theme';
import { Icone, NomIcone } from './Icone';

export type ActionExo = {
  nom: string;
  icone: NomIcone;
  // Allumé quand le panneau correspondant est ouvert
  active?: boolean;
  onPress: () => void;
};

// La rangée de petits boutons sous un exercice : voir, remplacer, commenter...
export function ActionsExo({ actions }: { actions: ActionExo[] }) {
  return (
    <View style={styles.ligne}>
      {actions.map(({ nom, icone, active = false, onPress }) => (
        <Pressable
          key={nom}
          accessibilityRole="button"
          accessibilityState={{ expanded: active }}
          style={[styles.bouton, active && styles.actif]}
          onPress={onPress}
        >
          <Icone nom={icone} couleur={active ? couleurs.fond : couleurs.texte} />
          <Text style={[styles.nom, active && styles.nomActif]}>{nom}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 12,
  },
  bouton: {
    flex: 1,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    backgroundColor: couleurs.fondBouton,
    borderRadius: tailles.arrondi,
  },
  actif: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  nom: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 14,
    textTransform: 'uppercase',
  },
  nomActif: {
    color: couleurs.fond,
  },
});
