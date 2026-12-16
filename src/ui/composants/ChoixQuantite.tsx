import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Ingredient, quantiteDeBase, resservir } from '../../domain/bouffe';
import { ecrireKcal, ecrireQuantite, enSaisie, lireNombre } from '../../domain/textes';
import { textes } from '../theme';
import { Carte } from './Carte';
import { ChampNombre } from './ChampNombre';
import { GrosBouton } from './GrosBouton';

type Props = {
  ingredient: Ingredient;
  // Déjà dans le repas ? Alors on peut aussi le retirer
  onRetirer?: () => void;
  onValider: (ingredient: Ingredient) => void;
  onAnnuler: () => void;
};

export function ChoixQuantite({ ingredient, onRetirer, onValider, onAnnuler }: Props) {
  const [saisie, setSaisie] = useState(enSaisie(ingredient.quantite));

  const quantite = lireNombre(saisie);
  const enGros = quantiteDeBase(ingredient.unite) === 100;
  // null tant que la quantité ne veut rien dire
  const servi = quantite !== null && quantite > 0 ? resservir(ingredient, quantite) : null;

  return (
    <Carte titre={ingredient.nom} enAvant>
      <View style={styles.champ}>
        <ChampNombre
          nom={`Quantité (${ingredient.unite})`}
          saisie={saisie}
          onChange={setSaisie}
          pas={enGros ? 10 : 1}
        />
      </View>
      <Text style={[textes.courant, styles.calcul]}>
        {servi
          ? `${ecrireKcal(servi.kcal)} · ${ecrireQuantite(servi.proteines)} g de protéines`
          : 'Mets une quantité'}
      </Text>

      {servi && (
        <GrosBouton
          texte={onRetirer ? 'OK' : 'Ajouter au repas'}
          icone={onRetirer ? 'check-bold' : 'plus'}
          onPress={() => onValider(servi)}
        />
      )}
      {onRetirer && <GrosBouton texte="Retirer du repas" style="gris" onPress={onRetirer} />}
      <GrosBouton texte="Annuler" style="texte" onPress={onAnnuler} />
    </Carte>
  );
}

const styles = StyleSheet.create({
  champ: {
    marginTop: 12,
  },
  calcul: {
    textAlign: 'center',
    marginTop: 12,
  },
});
