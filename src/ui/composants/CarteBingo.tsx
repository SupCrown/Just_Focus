import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { lireBingo } from '../../data/bingos';
import { annoncer, CaseDeBingo, trouverLesLignes } from '../../domain/bingo';
import { couleurs, polices, tailles, textes } from '../theme';
import { Carte } from './Carte';

// La grille de la semaine. Pas besoin de tampon, l'app coche pour moi.
export function CarteBingo({ date }: { date: string }) {
  const db = useSQLiteContext();
  const [grille, setGrille] = useState<CaseDeBingo[]>([]);

  useFocusEffect(
    useCallback(() => {
      lireBingo(db, date).then(setGrille);
    }, [db, date])
  );

  if (grille.length === 0) return null;

  const lignes = trouverLesLignes(grille);
  const dansUneLigne = new Set(lignes.flat());
  const gagnees = grille.filter((c) => c.gagnee).length;

  return (
    <Carte titre="Le bingo de la semaine" icone="grid" enAvant={lignes.length > 0}>
      <View style={styles.grille}>
        {grille.map(({ nom, gagnee }, i) => (
          <View
            key={nom}
            accessibilityLabel={`${nom} : ${gagnee ? 'gagné' : 'pas encore'}`}
            style={[
              styles.case,
              gagnee && styles.gagnee,
              dansUneLigne.has(i) && styles.dansUneLigne,
            ]}
          >
            <Text style={[styles.nom, dansUneLigne.has(i) && styles.nomDansUneLigne]}>{nom}</Text>
            {gagnee && (
              <Text style={[styles.croix, dansUneLigne.has(i) && styles.nomDansUneLigne]}>✕</Text>
            )}
          </View>
        ))}
      </View>
      <Text style={textes.courant}>{annoncer(lignes.length, gagnees)}</Text>
      <Text style={textes.discret}>Nouvelle grille lundi. Les cases se cochent toutes seules.</Text>
    </Carte>
  );
}

const styles = StyleSheet.create({
  grille: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 6,
    marginTop: 8,
    marginBottom: 12,
  },
  case: {
    width: '32%',
    height: 84,
    justifyContent: 'space-between',
    padding: 8,
    backgroundColor: couleurs.fondBouton,
    borderRadius: tailles.arrondi,
    borderWidth: 2,
    borderColor: couleurs.fondBouton,
  },
  gagnee: {
    borderColor: couleurs.jauneQuiPique,
  },
  dansUneLigne: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  nom: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 15,
    lineHeight: 17,
  },
  nomDansUneLigne: {
    color: couleurs.fond,
  },
  croix: {
    alignSelf: 'flex-end',
    color: couleurs.jauneQuiPique,
    fontFamily: polices.titre,
    fontSize: 18,
    lineHeight: 20,
  },
});
