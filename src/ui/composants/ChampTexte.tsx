import { StyleSheet, Text, TextInput } from 'react-native';

import { couleurs, polices, tailles, textes } from '../theme';

type Props = {
  nom: string;
  saisie: string;
  onChange: (saisie: string) => void;
  // Ouvre le clavier à chiffres
  chiffres?: boolean;
  // Plusieurs lignes, pour quand j'ai des choses à dire
  roman?: boolean;
  // Des points à la place des lettres
  secret?: boolean;
};

export function ChampTexte(props: Props) {
  const { nom, saisie, onChange, chiffres = false, roman = false, secret = false } = props;
  return (
    <>
      <Text style={[textes.discret, styles.nom]}>{nom}</Text>
      <TextInput
        accessibilityLabel={nom}
        style={[styles.champ, chiffres && styles.champChiffres]}
        keyboardType={chiffres ? 'decimal-pad' : 'default'}
        multiline={roman}
        secureTextEntry={secret}
        // Pas de majuscule automatique ni de correction sur une clé, ça la casserait
        autoCapitalize={secret ? 'none' : 'sentences'}
        autoCorrect={!secret}
        selectionColor={couleurs.jauneQuiPique}
        value={saisie}
        onChangeText={onChange}
      />
    </>
  );
}

const styles = StyleSheet.create({
  nom: {
    marginTop: 12,
    marginBottom: 4,
  },
  champ: {
    minHeight: tailles.doigtsMoites,
    color: couleurs.texte,
    backgroundColor: couleurs.fondBouton,
    borderRadius: tailles.arrondi,
    padding: 12,
    fontFamily: polices.texte,
    fontSize: 17,
  },
  champChiffres: {
    fontFamily: polices.titre,
    fontSize: 24,
  },
});
