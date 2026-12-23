import { StyleSheet, Text, View } from 'react-native';

import { BadgeGagne, NIVEAUX } from '../../domain/badges';
import { ecrireNombre } from '../../domain/textes';
import { textes } from '../theme';
import { Carte } from './Carte';
import { Medaille } from './Medaille';

// Trois à la fois, sinon le premier jour l'écran déborde de fierté
const MAX_AFFICHES = 3;

export function NouveauxBadges({ gagnes }: { gagnes: BadgeGagne[] }) {
  if (gagnes.length === 0) return null;
  const autres = gagnes.length - MAX_AFFICHES;

  return (
    <Carte titre={gagnes.length > 1 ? 'Nouveaux badges' : 'Nouveau badge'} icone="medal" enAvant>
      {gagnes.slice(0, MAX_AFFICHES).map(({ badge, niveau }) => (
        <View key={badge.cle} style={styles.ligne}>
          <Medaille badge={badge} niveau={niveau} taille={48} />
          <View style={styles.noms}>
            <Text style={textes.titre}>{badge.nom}</Text>
            <Text style={textes.discret}>
              {NIVEAUX[niveau - 1]} · {badge.but.replace('{n}', ecrireNombre(badge.paliers[niveau - 1]))}
            </Text>
          </View>
        </View>
      ))}
      {autres > 0 && <Text style={[textes.discret, styles.autres]}>et {autres} de plus.</Text>}
    </Carte>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 10,
  },
  noms: {
    flex: 1,
  },
  autres: {
    marginTop: 10,
  },
});
