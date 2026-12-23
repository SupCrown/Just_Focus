import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TonnageSemaine } from '../../data/historique';
import { ecrireDateCourte } from '../../domain/dates';
import { ecrireNombre } from '../../domain/textes';
import { chaleur, couleurs, polices, textes } from '../theme';

const HAUTEUR = 120;

// Une barre par semaine. On touche une barre pour lire son chiffre.
export function BarresTonnage({ semaines }: { semaines: TonnageSemaine[] }) {
  const [choisie, setChoisie] = useState<string | null>(null);

  // Le "1" évite de diviser par zéro les mois où j'ai "fait une pause"
  const max = Math.max(1, ...semaines.map((s) => s.kg));
  const affichee = semaines.find((s) => s.lundi === choisie) ?? semaines[semaines.length - 1];
  if (!affichee) return null;

  return (
    <>
      <Text style={styles.valeur}>
        {ecrireNombre(affichee.kg)} <Text style={styles.unite}>kg</Text>
      </Text>
      <Text style={textes.etiquette}>Semaine du {ecrireDateCourte(affichee.lundi)}</Text>

      <View style={styles.barres}>
        {semaines.map((semaine) => (
          <Pressable
            key={semaine.lundi}
            accessibilityRole="button"
            accessibilityLabel={`Semaine du ${ecrireDateCourte(semaine.lundi)} : ${ecrireNombre(semaine.kg)} kg`}
            style={styles.colonne}
            onPress={() => setChoisie(semaine.lundi)}
          >
            <View
              style={[
                styles.barre,
                { height: Math.max(3, (semaine.kg / max) * HAUTEUR) },
                semaine === affichee && styles.barreChoisie,
              ]}
            />
          </Pressable>
        ))}
      </View>
      <View style={styles.dates}>
        <Text style={textes.discret}>{ecrireDateCourte(semaines[0].lundi)}</Text>
        <Text style={textes.discret}>cette semaine</Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  valeur: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 46,
    lineHeight: 52,
    marginTop: 4,
  },
  unite: {
    color: couleurs.texteDiscret,
    fontSize: 22,
  },
  barres: {
    height: HAUTEUR,
    flexDirection: 'row',
    gap: 4,
    marginTop: 14,
    borderBottomColor: couleurs.bordure,
    borderBottomWidth: 1,
  },
  colonne: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  barre: {
    backgroundColor: chaleur[2],
  },
  barreChoisie: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  dates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
});
