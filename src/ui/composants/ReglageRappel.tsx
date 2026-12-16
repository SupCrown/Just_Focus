import { Pressable, StyleSheet, Text, View } from 'react-native';

import { decalerHeure, ecrireHeure, Rappel } from '../../domain/rappels';
import { couleurs, polices, tailles } from '../theme';
import { CaseACocher } from './CaseACocher';
import { Icone } from './Icone';

const UN_PEU = 15; // minutes

type Props = {
  nom: string;
  rappel: Rappel;
  onChange: (rappel: Rappel) => void;
};

// Une case pour activer le rappel, et - / + pour changer l'heure par quart d'heure
export function ReglageRappel({ nom, rappel, onChange }: Props) {
  const decaler = (minutes: number) => onChange(decalerHeure(rappel, minutes));

  return (
    <View style={styles.ligne}>
      <View style={styles.case}>
        <CaseACocher
          texte={nom}
          cochee={rappel.actif}
          onPress={() => onChange({ ...rappel, actif: !rappel.actif })}
        />
      </View>
      <Bouton icone="minus" nom={`${nom} plus tôt`} onPress={() => decaler(-UN_PEU)} />
      <Text style={[styles.heure, !rappel.actif && styles.eteint]}>{ecrireHeure(rappel)}</Text>
      <Bouton icone="plus" nom={`${nom} plus tard`} onPress={() => decaler(UN_PEU)} />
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
      <Icone nom={icone} couleur={couleurs.jauneQuiPique} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  case: {
    flex: 1,
  },
  bouton: {
    width: 40,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.fondBouton,
    borderRadius: tailles.arrondi,
  },
  appuye: {
    backgroundColor: couleurs.bordure,
  },
  heure: {
    width: 58,
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 21,
    textAlign: 'center',
  },
  eteint: {
    color: couleurs.texteDiscret,
  },
});
