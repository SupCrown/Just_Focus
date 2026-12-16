import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { enSaisie, lireNombre } from '../../domain/textes';
import { couleurs, polices, tailles, textes } from '../theme';
import { Icone } from './Icone';

type Props = {
  nom: string;
  saisie: string;
  onChange: (saisie: string) => void;
  // De combien on bouge avec les boutons - et +
  pas: number;
};

// Un énorme chiffre avec - et + en dessous, parce que taper au clavier
// avec les mains qui tremblent après 4 séries, j'ai essayé, c'est non.
export function ChampNombre({ nom, saisie, onChange, pas }: Props) {
  function bouger(combien: number) {
    const nombre = Math.max(0, (lireNombre(saisie) ?? 0) + combien);
    onChange(enSaisie(nombre));
  }

  return (
    <View style={styles.bloc}>
      <Text style={[textes.etiquette, styles.nom]}>{nom}</Text>
      <TextInput
        accessibilityLabel={nom}
        style={styles.champ}
        keyboardType="decimal-pad"
        maxLength={6}
        selectTextOnFocus
        selectionColor={couleurs.jauneQuiPique}
        placeholder="?"
        placeholderTextColor={couleurs.texteDiscret}
        value={saisie}
        onChangeText={onChange}
      />
      <View style={styles.boutons}>
        <Bouton icone="minus" nom={`Baisser ${nom}`} onPress={() => bouger(-pas)} />
        <Bouton icone="plus" nom={`Monter ${nom}`} onPress={() => bouger(pas)} />
      </View>
    </View>
  );
}

type BoutonProps = { icone: 'minus' | 'plus'; nom: string; onPress: () => void };

function Bouton({ icone, nom, onPress }: BoutonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={nom}
      style={({ pressed }) => [styles.bouton, pressed && styles.appuye]}
      onPress={onPress}
    >
      <Icone nom={icone} taille={26} couleur={couleurs.jauneQuiPique} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bloc: {
    backgroundColor: couleurs.fond,
    borderRadius: tailles.arrondi,
    paddingTop: 10,
    overflow: 'hidden',
  },
  nom: {
    textAlign: 'center',
  },
  champ: {
    height: 64,
    padding: 0,
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 52,
    textAlign: 'center',
  },
  boutons: {
    flexDirection: 'row',
    gap: 2,
  },
  bouton: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.fondBouton,
  },
  appuye: {
    backgroundColor: couleurs.bordure,
  },
});
