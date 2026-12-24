import { StyleSheet, Text, View } from 'react-native';

import { Badge, ecrireBut, NIVEAUX, RangGagne } from '../../domain/badges';
import { ecrireDateAvecAnnee } from '../../domain/dates';
import { ecrireNombre, ecrireValeur } from '../../domain/textes';
import { couleurs, metaux, textes } from '../theme';
import { BarreBlocs } from './BarreBlocs';
import { Carte } from './Carte';

type Props = {
  badge: Badge;
  // Là où j'en suis vraiment
  valeur: number;
  // Les rangs déjà gagnés pour ce badge, du plus petit au plus grand
  rangs: RangGagne[];
};

// Les quatre rangs d'un badge : ce qu'il fallait faire, et le jour où c'est tombé.
// Avant, une fois au platine, la fiche ne disait plus rien. Un trophée, et aucune idée de pourquoi.
export function FicheBadge({ badge, valeur, rangs }: Props) {
  const niveau = rangs.at(-1)?.niveau ?? 0;
  const prochain = badge.paliers[niveau];

  return (
    <Carte titre={badge.nom} aDroite={niveau > 0 ? NIVEAUX[niveau - 1] : 'à gagner'} enAvant>
      {NIVEAUX.map((nom, i) => {
        // Un rang sauté est tombé le même jour que celui du dessus
        const date = rangs.find((rang) => rang.niveau > i)?.date;
        return (
          <View key={nom} style={styles.rang}>
            <View style={[styles.metal, date !== undefined && { backgroundColor: metaux[nom] }]} />
            <View style={styles.but}>
              <Text style={[textes.courant, date === undefined && styles.pasGagne]}>
                {ecrireBut(badge, badge.paliers[i])}
              </Text>
              <Text style={textes.discret}>
                {nom} · {date ? `gagné le ${ecrireDateAvecAnnee(date)}` : 'pas encore'}
              </Text>
            </View>
          </View>
        );
      })}

      <Text style={[textes.courant, styles.compteur]}>
        Tu en es à {ecrireValeur(valeur)}
        {prochain === undefined
          ? '. Il n’y a rien au-dessus, tu peux souffler.'
          : ` sur ${ecrireNombre(prochain)}`}
      </Text>
      {prochain !== undefined && (
        <BarreBlocs rempli={Math.min(1, valeur / prochain)} hauteur={10} />
      )}
    </Carte>
  );
}

const styles = StyleSheet.create({
  rang: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  metal: {
    width: 14,
    height: 14,
    marginTop: 4,
    borderRadius: 2,
    backgroundColor: couleurs.bordure,
  },
  but: {
    flex: 1,
  },
  pasGagne: {
    color: couleurs.texteDiscret,
  },
  compteur: {
    marginTop: 14,
    marginBottom: 6,
  },
});
