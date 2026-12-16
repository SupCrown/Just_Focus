import { StyleSheet, Text, View } from 'react-native';

import { ecrireNombre } from '../../domain/textes';
import { couleurs, polices, textes } from '../theme';
import { BarreBlocs } from './BarreBlocs';

type Props = {
  nom: string;
  valeur: number;
  objectif: number;
  unite: string;
  petite?: boolean;
  // Ce que le repas en cours de saisie va ajouter (affiché en blanc)
  enPlus?: number;
};

// Le gros chiffre "1 480 / 2 350 kcal", ce qu'il reste, et la barre en dessous
export function BarreObjectif({
  nom,
  valeur,
  objectif,
  unite,
  petite = false,
  enPlus = 0,
}: Props) {
  const total = valeur + enPlus;
  const reste = objectif - total;

  return (
    <View style={petite ? styles.petitBloc : null}>
      <View style={styles.ligne}>
        <Text style={textes.etiquette}>{nom}</Text>
        <Text style={textes.etiquette}>
          {reste >= 0 ? `reste ${ecrireNombre(reste)}` : `${ecrireNombre(-reste)} en trop`}
        </Text>
      </View>
      <Text style={[styles.valeur, petite && styles.petiteValeur]}>
        {ecrireNombre(total)}
        <Text style={[styles.objectif, petite && styles.petitObjectif]}>
          {' '}
          / {ecrireNombre(objectif)} {unite}
        </Text>
      </Text>
      <BarreBlocs
        rempli={valeur / objectif}
        enPlus={enPlus / objectif}
        hauteur={petite ? 8 : 18}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  petitBloc: {
    marginTop: 18,
  },
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  valeur: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 52,
    lineHeight: 58,
    marginBottom: 4,
  },
  petiteValeur: {
    fontSize: 30,
    lineHeight: 36,
  },
  objectif: {
    color: couleurs.texteDiscret,
    fontSize: 24,
  },
  petitObjectif: {
    fontSize: 18,
  },
});
