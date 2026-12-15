import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { lireNombre } from '../../domain/textes';
import { couleurs, polices, tailles } from '../theme';

type Props = {
  nom: string;
  saisie: string;
  onChange: (saisie: string) => void;
  // De combien on bouge avec les boutons - et +
  pas: number;
};

// Un gros chiffre avec - et + autour, parce que taper au clavier
// avec les mains qui tremblent après 4 séries, j'ai essayé, c'est non.
export function ChampNombre({ nom, saisie, onChange, pas }: Props) {
  function bouger(combien: number) {
    const nombre = Math.max(0, (lireNombre(saisie) ?? 0) + combien);
    onChange(String(nombre).replace('.', ','));
  }

  return (
    <View style={styles.bloc}>
      <Text style={styles.nom}>{nom}</Text>
      <View style={styles.ligne}>
        <Bouton signe="−" nom={`Baisser ${nom}`} onPress={() => bouger(-pas)} />
        <TextInput
          accessibilityLabel={nom}
          style={styles.champ}
          keyboardType="decimal-pad"
          maxLength={6}
          selectTextOnFocus
          placeholder="?"
          placeholderTextColor={couleurs.texteDiscret}
          value={saisie}
          onChangeText={onChange}
        />
        <Bouton signe="+" nom={`Monter ${nom}`} onPress={() => bouger(pas)} />
      </View>
    </View>
  );
}

function Bouton({ signe, nom, onPress }: { signe: string; nom: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={nom}
      style={({ pressed }) => [styles.bouton, pressed && styles.appuye]}
      onPress={onPress}
    >
      <Text style={styles.signe}>{signe}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bloc: {
    flex: 1,
  },
  nom: {
    color: couleurs.texteDiscret,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 4,
  },
  ligne: {
    flexDirection: 'row',
    borderColor: couleurs.bordure,
    borderWidth: tailles.bordure,
    borderRadius: tailles.arrondi,
    backgroundColor: couleurs.fond,
  },
  bouton: {
    width: 40,
    height: tailles.doigtsMoites,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appuye: {
    backgroundColor: couleurs.bordure,
  },
  signe: {
    color: couleurs.jauneQuiPique,
    fontFamily: polices.titre,
    fontSize: 28,
  },
  champ: {
    flex: 1,
    minWidth: 0,
    height: tailles.doigtsMoites,
    padding: 0,
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 28,
    textAlign: 'center',
  },
});
