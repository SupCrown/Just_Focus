import { StyleSheet, View } from 'react-native';

import { couleurs } from '../theme';

type Props = {
  // Entre 0 et 1
  rempli: number;
  // La part en plus, affichée en blanc (le repas qu'on est en train de saisir)
  enPlus?: number;
  blocs?: number;
  hauteur?: number;
};

// Une barre coupée en petits blocs, comme l'écran du tapis de course
// que je fixe en me demandant pourquoi le temps n'avance pas.
export function BarreBlocs({ rempli, enPlus = 0, blocs = 24, hauteur = 18 }: Props) {
  return (
    <View style={[styles.barre, { height: hauteur }]}>
      {Array.from({ length: blocs }, (_, i) => {
        const jaune = partDuBloc(rempli * blocs, i);
        const blanc = partDuBloc((rempli + enPlus) * blocs, i) - jaune;
        return (
          <View key={i} style={styles.bloc}>
            <View style={[styles.jaune, { width: `${jaune * 100}%` }]} />
            <View style={[styles.blanc, { width: `${blanc * 100}%` }]} />
          </View>
        );
      })}
    </View>
  );
}

// De 0 (bloc vide) à 1 (bloc plein). Seul le dernier bloc peut être entre les deux.
function partDuBloc(blocsRemplis: number, numero: number): number {
  return Math.min(1, Math.max(0, blocsRemplis - numero));
}

const styles = StyleSheet.create({
  barre: {
    flexDirection: 'row',
    gap: 3,
  },
  bloc: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: couleurs.fondBouton,
  },
  jaune: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  blanc: {
    backgroundColor: couleurs.texte,
  },
});
