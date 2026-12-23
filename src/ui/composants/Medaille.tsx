import { StyleSheet, View } from 'react-native';

import { Badge, NIVEAUX } from '../../domain/badges';
import { couleurs, metaux, tailles } from '../theme';
import { Icone, NomIcone } from './Icone';

type Props = {
  badge: Badge;
  // 0 = pas encore gagné
  niveau: number;
  taille?: number;
};

// Un carré de métal avec une icône et quatre crans en dessous
export function Medaille({ badge, niveau, taille = 64 }: Props) {
  const metal = niveau > 0 ? metaux[NIVEAUX[niveau - 1]] : couleurs.fondBouton;

  return (
    <View style={styles.bloc}>
      <View style={[styles.carre, { width: taille, height: taille, backgroundColor: metal }]}>
        <Icone
          nom={badge.icone as NomIcone}
          taille={taille * 0.55}
          couleur={niveau > 0 ? couleurs.fond : couleurs.texteDiscret}
        />
      </View>
      <View style={[styles.crans, { width: taille }]}>
        {NIVEAUX.map((nom, i) => (
          <View
            key={nom}
            style={[styles.cran, { backgroundColor: i < niveau ? metal : couleurs.bordure }]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: {
    alignItems: 'center',
    gap: 4,
  },
  carre: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tailles.arrondi,
  },
  crans: {
    flexDirection: 'row',
    gap: 3,
  },
  cran: {
    flex: 1,
    height: 4,
  },
});
