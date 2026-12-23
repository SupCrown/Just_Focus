import { StyleSheet, Text, View } from 'react-native';

import { ecrireNombre, ecrireQuantite } from '../../domain/textes';
import { couleurs, polices, tailles, textes } from '../theme';
import { Icone, NomIcone } from './Icone';

export type Tuile = {
  nom: string;
  icone: NomIcone;
  // null = rien de noté
  valeur: number | null;
  avant: number | null;
  unite: string;
  // Un chiffre après la virgule
  precis?: boolean;
};

// Les gros chiffres, deux par ligne, avec l'écart par rapport à la semaine d'avant
export function Tuiles({ tuiles }: { tuiles: Tuile[] }) {
  return (
    <View style={styles.grille}>
      {tuiles.map((tuile) => (
        <UneTuile key={tuile.nom} tuile={tuile} />
      ))}
    </View>
  );
}

function UneTuile({ tuile }: { tuile: Tuile }) {
  const { nom, icone, valeur, avant, unite, precis = false } = tuile;
  const ecrire = precis ? ecrireQuantite : ecrireNombre;

  return (
    <View style={styles.tuile}>
      <View style={styles.entete}>
        <Text style={textes.etiquette}>{nom}</Text>
        <Icone nom={icone} taille={18} couleur={couleurs.texteDiscret} />
      </View>
      <Text style={styles.valeur} numberOfLines={1} adjustsFontSizeToFit>
        {valeur === null ? '-' : ecrire(valeur)}
        <Text style={styles.unite}> {unite}</Text>
      </Text>
      <Text style={textes.discret}>{direLEcart(valeur, avant, ecrire)}</Text>
    </View>
  );
}

// Pas de vert ni de rouge : dormir moins c'est mal, manger moins ça dépend, et moi je ne juge plus
function direLEcart(
  valeur: number | null,
  avant: number | null,
  ecrire: (nombre: number) => string
): string {
  if (valeur === null) return 'rien de noté';
  if (avant === null) return 'pas de comparaison';
  const ecart = ecrire(Math.abs(valeur - avant));
  if (ecart === '0') return 'pareil qu’avant';
  return `${valeur > avant ? '▲ +' : '▼ −'}${ecart}`;
}

const styles = StyleSheet.create({
  grille: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  tuile: {
    flexGrow: 1,
    flexBasis: '45%',
    padding: 14,
    backgroundColor: couleurs.fondCarte,
    borderRadius: tailles.arrondi,
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  valeur: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 40,
    lineHeight: 46,
  },
  unite: {
    color: couleurs.texteDiscret,
    fontSize: 18,
  },
});
