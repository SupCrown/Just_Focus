import { StyleSheet, Text, View } from 'react-native';

import { Muscle } from '../../domain/catalogue';
import { niveauDuMuscle } from '../../domain/muscles';
import { couleurs, textes } from '../theme';

// Du gris (rien fait) au jaune qui pique (objectif atteint)
export const COULEURS_DES_MUSCLES = [couleurs.bordure, '#55620A', '#8FA500', couleurs.jauneQuiPique];
const PEAU = '#1F1F1F';

// [x, y, largeur, hauteur] sur une grille de 100 × 190. Dessiné au papier quadrillé, comme en 5e.
type Bloc = [number, number, number, number];
type Zone = { muscle: Muscle | null; blocs: Bloc[] };

const TETE_ET_BRAS: Zone = {
  muscle: null,
  blocs: [[41, 2, 18, 24], [14, 80, 11, 28], [75, 80, 11, 28]],
};

const FACE: Zone[] = [
  TETE_ET_BRAS,
  { muscle: 'épaules', blocs: [[16, 32, 15, 17], [69, 32, 15, 17]] },
  { muscle: 'pecs', blocs: [[33, 32, 16, 21], [51, 32, 16, 21]] },
  { muscle: 'biceps', blocs: [[15, 51, 12, 27], [73, 51, 12, 27]] },
  { muscle: 'abdos', blocs: [[37, 55, 26, 36]] },
  { muscle: 'quadriceps', blocs: [[32, 94, 17, 46], [51, 94, 17, 46]] },
  { muscle: null, blocs: [[34, 143, 13, 42], [53, 143, 13, 42]] },
];

const DOS: Zone[] = [
  TETE_ET_BRAS,
  { muscle: 'épaules', blocs: [[16, 32, 15, 17], [69, 32, 15, 17]] },
  { muscle: 'dos', blocs: [[33, 32, 34, 36], [38, 70, 24, 18]] },
  { muscle: 'triceps', blocs: [[15, 51, 12, 27], [73, 51, 12, 27]] },
  { muscle: 'fessiers', blocs: [[32, 91, 17, 20], [51, 91, 17, 20]] },
  { muscle: 'ischios', blocs: [[32, 113, 17, 29], [51, 113, 17, 29]] },
  { muscle: 'mollets', blocs: [[34, 145, 13, 27], [53, 145, 13, 27]] },
  { muscle: null, blocs: [[36, 174, 9, 11], [55, 174, 9, 11]] },
];

const LARGEUR = 150;
const U = LARGEUR / 100;

// Le corps en gros blocs, vu de face et de dos
export function Silhouette({ total }: { total: Record<Muscle, number> }) {
  return (
    <View style={styles.ligne}>
      <Corps nom="Face" zones={FACE} total={total} />
      <Corps nom="Dos" zones={DOS} total={total} />
    </View>
  );
}

type CorpsProps = { nom: string; zones: Zone[]; total: Record<Muscle, number> };

function Corps({ nom, zones, total }: CorpsProps) {
  return (
    <View style={styles.colonne}>
      <View style={styles.corps}>
        {zones.flatMap(({ muscle, blocs }) =>
          blocs.map(([x, y, largeur, hauteur]) => (
            <View
              key={`${x}-${y}`}
              style={{
                position: 'absolute',
                left: x * U,
                top: y * U,
                width: largeur * U,
                height: hauteur * U,
                borderRadius: 3,
                backgroundColor: muscle
                  ? COULEURS_DES_MUSCLES[niveauDuMuscle(total[muscle])]
                  : PEAU,
              }}
            />
          ))
        )}
      </View>
      <Text style={textes.etiquette}>{nom}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginTop: 16,
    marginBottom: 8,
  },
  colonne: {
    alignItems: 'center',
  },
  corps: {
    width: LARGEUR,
    height: 190 * U,
  },
});
