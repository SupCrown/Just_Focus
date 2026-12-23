import { StyleSheet, View } from 'react-native';

import { Pose } from '../../domain/dessins';
import { couleurs } from '../theme';

const EPAISSEUR_DU_CORPS = 6.5;
const GRIS_BANC = '#5A5A5A';
// Les bras un peu plus sombres que le corps, sinon tout se mélange en une grosse saucisse
const GRIS_BRAS = '#BDBDBD';

// Dessine un bonhomme avec des rectangles arrondis et des ronds.
// Même technique que les courbes. Quand on a un marteau, tout ressemble à un clou.
export function Bonhomme({ pose, taille }: { pose: Pose; taille: number }) {
  const u = taille / 100; // une case de la grille, en pixels
  const { bancs = [], cables = [], barres = [], disques = [] } = pose;

  return (
    <View style={[styles.cadre, { width: taille, height: taille }]}>
      <Trait x1={4} y1={95} x2={96} y2={95} epaisseur={1.5} couleur={couleurs.bordure} u={u} />
      {bancs.map(([x1, y1, x2, y2], i) => (
        <Trait key={`banc${i}`} {...{ x1, y1, x2, y2, u }} epaisseur={5} couleur={GRIS_BANC} />
      ))}
      {cables.map(([x1, y1, x2, y2], i) => (
        <Trait
          key={`cable${i}`}
          {...{ x1, y1, x2, y2, u }}
          epaisseur={1.2}
          couleur={couleurs.jauneQuiPique}
        />
      ))}
      {pose.membres.map((points, i) =>
        points.slice(1).map(([x2, y2], j) => (
          <Trait
            key={`membre${i}-${j}`}
            {...{ x1: points[j][0], y1: points[j][1], x2, y2, u }}
            epaisseur={EPAISSEUR_DU_CORPS}
            // Un membre de 3 points, c'est un bras (épaule, coude, main)
            couleur={points.length === 3 ? GRIS_BRAS : couleurs.texte}
          />
        ))
      )}
      <Rond x={pose.tete[0]} y={pose.tete[1]} rayon={6.5} couleur={couleurs.texte} u={u} />
      {barres.map(([x1, y1, x2, y2], i) => (
        <Trait
          key={`barre${i}`}
          {...{ x1, y1, x2, y2, u }}
          epaisseur={4}
          couleur={couleurs.jauneQuiPique}
        />
      ))}
      {disques.map(([x, y, rayon], i) => (
        <Rond key={`disque${i}`} {...{ x, y, rayon, u }} couleur={couleurs.jauneQuiPique} />
      ))}
    </View>
  );
}

type TraitProps = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  epaisseur: number;
  couleur: string;
  u: number;
};

function Trait({ x1, y1, x2, y2, epaisseur, couleur, u }: TraitProps) {
  const longueur = Math.hypot(x2 - x1, y2 - y1) + epaisseur;
  const angle = Math.atan2(y2 - y1, x2 - x1);

  return (
    <View
      style={{
        position: 'absolute',
        width: longueur * u,
        height: epaisseur * u,
        left: ((x1 + x2) / 2 - longueur / 2) * u,
        top: ((y1 + y2) / 2 - epaisseur / 2) * u,
        borderRadius: (epaisseur * u) / 2,
        backgroundColor: couleur,
        transform: [{ rotate: `${angle}rad` }],
      }}
    />
  );
}

type RondProps = { x: number; y: number; rayon: number; couleur: string; u: number };

function Rond({ x, y, rayon, couleur, u }: RondProps) {
  return (
    <View
      style={{
        position: 'absolute',
        width: rayon * 2 * u,
        height: rayon * 2 * u,
        left: (x - rayon) * u,
        top: (y - rayon) * u,
        borderRadius: rayon * u,
        backgroundColor: couleur,
      }}
    />
  );
}

const styles = StyleSheet.create({
  cadre: {
    overflow: 'hidden',
  },
});
