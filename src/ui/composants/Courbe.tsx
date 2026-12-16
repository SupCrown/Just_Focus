import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ecrireDateCourte } from '../../domain/dates';
import { Bornes, calculerBornes, placerPoints, Point } from '../../domain/suivi';
import { ecrireQuantite } from '../../domain/textes';
import { couleurs, polices, textes } from '../theme';

const HAUTEUR = 120;
const EPAISSEUR = 3;
const TAILLE_POINT = 9;
// Au-delà, les points se marchent dessus : on ne garde que le dernier
const MAX_POINTS_VISIBLES = 15;

type Props = {
  titre: string;
  points: Point[];
  unite?: string;
  // Bornes fixes (ex. de 1 à 5). Sinon on les calcule avec les valeurs.
  bornes?: Bornes;
  ecartMini?: number;
};

// Un graphique fait maison avec des rectangles tournés. Pas de bibliothèque,
// juste Pythagore et un peu de cosinus. Mon prof de maths avait raison, je déteste ça.
export function Courbe({ titre, points, unite = '', bornes, ecartMini = 1 }: Props) {
  const [largeur, setLargeur] = useState(0);

  if (points.length === 0) {
    return (
      <View style={styles.bloc}>
        <Text style={textes.etiquette}>{titre}</Text>
        <Text style={textes.discret}>Rien pour l'instant.</Text>
      </View>
    );
  }

  const limites = bornes ?? calculerBornes(points, ecartMini);
  const places = placerPoints(points, limites, largeur, HAUTEUR);
  const dernier = points[points.length - 1];
  const pointsVisibles = points.length <= MAX_POINTS_VISIBLES;

  return (
    <View style={styles.bloc}>
      <View style={styles.entete}>
        <Text style={[textes.etiquette, styles.titre]}>{titre}</Text>
        <Text style={styles.valeur}>
          {ecrireQuantite(dernier.valeur)} {unite}
        </Text>
      </View>

      <View style={styles.ligne}>
        <View style={styles.echelle}>
          <Text style={styles.axe}>{ecrireQuantite(limites.max)}</Text>
          <Text style={styles.axe}>{ecrireQuantite(limites.min)}</Text>
        </View>

        <View style={styles.zone} onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}>
          <View style={styles.ligneDuMilieu} />
          {places.slice(1).map((arrivee, i) => (
            <View key={i} style={[styles.trait, tracer(places[i], arrivee)]} />
          ))}
          {places.map((place, i) =>
            pointsVisibles || i === places.length - 1 ? (
              <View
                key={i}
                style={[
                  styles.point,
                  { left: place.x - TAILLE_POINT / 2, top: place.y - TAILLE_POINT / 2 },
                ]}
              />
            ) : null
          )}
        </View>
      </View>

      <View style={styles.dates}>
        <Text style={styles.axe}>{ecrireDateCourte(points[0].date)}</Text>
        {points.length > 1 && <Text style={styles.axe}>{ecrireDateCourte(dernier.date)}</Text>}
      </View>
    </View>
  );
}

// Un trait entre deux points = un rectangle très fin, posé au milieu puis tourné
function tracer(a: { x: number; y: number }, b: { x: number; y: number }) {
  const longueur = Math.hypot(b.x - a.x, b.y - a.y);
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  return {
    width: longueur,
    left: (a.x + b.x) / 2 - longueur / 2,
    top: (a.y + b.y) / 2 - EPAISSEUR / 2,
    transform: [{ rotate: `${angle}rad` }],
  };
}

const styles = StyleSheet.create({
  bloc: {
    marginTop: 20,
  },
  entete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  titre: {
    flex: 1,
  },
  valeur: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 26,
  },
  ligne: {
    flexDirection: 'row',
    gap: 12,
  },
  echelle: {
    justifyContent: 'space-between',
    minWidth: 28,
  },
  zone: {
    flex: 1,
    height: HAUTEUR,
    marginRight: TAILLE_POINT / 2,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: couleurs.bordure,
  },
  ligneDuMilieu: {
    position: 'absolute',
    top: HAUTEUR / 2,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: couleurs.bordure,
  },
  trait: {
    position: 'absolute',
    height: EPAISSEUR,
    backgroundColor: couleurs.jauneQuiPique,
  },
  point: {
    position: 'absolute',
    width: TAILLE_POINT,
    height: TAILLE_POINT,
    borderRadius: TAILLE_POINT / 2,
    backgroundColor: couleurs.jauneQuiPique,
  },
  dates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    marginLeft: 40,
  },
  axe: {
    color: couleurs.texteDiscret,
    fontFamily: polices.texte,
    fontSize: 13,
  },
});
