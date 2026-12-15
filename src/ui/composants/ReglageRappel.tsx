import { Pressable, StyleSheet, Text, View } from 'react-native';

import { decalerHeure, ecrireHeure, Rappel } from '../../domain/rappels';
import { couleurs, polices, tailles } from '../theme';
import { CaseACocher } from './CaseACocher';

const UN_PEU = 15; // minutes

type Props = {
  nom: string;
  rappel: Rappel;
  onChange: (rappel: Rappel) => void;
};

// Une case pour activer le rappel, et - / + pour changer l'heure par quart d'heure
export function ReglageRappel({ nom, rappel, onChange }: Props) {
  return (
    <View style={styles.ligne}>
      <View style={styles.case}>
        <CaseACocher
          texte={nom}
          cochee={rappel.actif}
          onPress={() => onChange({ ...rappel, actif: !rappel.actif })}
        />
      </View>
      <Bouton signe="−" nom={`${nom} plus tôt`} onPress={() => onChange(decalerHeure(rappel, -UN_PEU))} />
      <Text style={[styles.heure, !rappel.actif && styles.eteint]}>{ecrireHeure(rappel)}</Text>
      <Bouton signe="+" nom={`${nom} plus tard`} onPress={() => onChange(decalerHeure(rappel, UN_PEU))} />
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
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomColor: couleurs.bordure,
    borderBottomWidth: tailles.bordure,
  },
  case: {
    flex: 1,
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
  heure: {
    width: 56,
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 20,
    textAlign: 'center',
  },
  eteint: {
    color: couleurs.texteDiscret,
  },
});
