import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Ingredient, quantiteDeBase, resservir } from '../../domain/bouffe';
import { ecrireKcal, ecrireQuantite, enSaisie, lireNombre } from '../../domain/textes';
import { couleurs } from '../theme';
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
      <ChampNombre
        nom={`Quantité (${ingredient.unite})`}
        saisie={saisie}
        onChange={setSaisie}
        pas={enGros ? 10 : 1}
      />
      <Text style={styles.calcul}>
        {servi
          ? `${ecrireKcal(servi.kcal)} · ${ecrireQuantite(servi.proteines)} g de protéines`
          : 'Mets une quantité'}
      </Text>

      {servi && (
        <GrosBouton texte={onRetirer ? 'OK' : 'Ajouter au repas'} onPress={() => onValider(servi)} />
      )}
      {onRetirer && <GrosBouton texte="Retirer du repas" discret onPress={onRetirer} />}
      <GrosBouton texte="Annuler" discret onPress={onAnnuler} />
    </Carte>
  );
}

const styles = StyleSheet.create({
  calcul: {
    color: couleurs.texte,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 12,
  },
});
