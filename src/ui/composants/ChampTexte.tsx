import { StyleSheet, Text, TextInput } from 'react-native';

import { couleurs, tailles } from '../theme';

type Props = {
  nom: string;
  saisie: string;
  onChange: (saisie: string) => void;
  // Ouvre le clavier à chiffres
  chiffres?: boolean;
  // Plusieurs lignes, pour quand j'ai des choses à dire
  roman?: boolean;
};

export function ChampTexte({ nom, saisie, onChange, chiffres = false, roman = false }: Props) {
  return (
    <>
      <Text style={styles.nom}>{nom}</Text>
      <TextInput
        accessibilityLabel={nom}
        style={styles.champ}
        keyboardType={chiffres ? 'decimal-pad' : 'default'}
        multiline={roman}
        value={saisie}
        onChangeText={onChange}
      />
    </>
  );
}

const styles = StyleSheet.create({
  nom: {
    color: couleurs.texteDiscret,
    fontSize: 14,
    marginTop: 12,
    marginBottom: 4,
  },
  champ: {
    minHeight: tailles.doigtsMoites,
    color: couleurs.texte,
    backgroundColor: couleurs.fond,
    borderColor: couleurs.bordure,
    borderWidth: tailles.bordure,
    borderRadius: tailles.arrondi,
    padding: 12,
    fontSize: 16,
  },
});
