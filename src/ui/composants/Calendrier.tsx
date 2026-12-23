import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { lireJours } from '../../data/jours';
import { trouverPlan } from '../../data/plans';
import { lireObjectif } from '../../data/reglages';
import { Bilan } from '../../domain/bouffe';
import {
  changerDeMois,
  ecrireMois,
  finDuMois,
  JOURS,
  jourDeLaSemaine,
  NOMS_DES_JOURS,
} from '../../domain/dates';
import { JourResume, niveauDeChaleur } from '../../domain/jours';
import { compter } from '../../domain/textes';
import { chaleur, couleurs, polices, tailles, textes } from '../theme';
import { Carte } from './Carte';
import { Fleche } from './Fleche';
import { Icone } from './Icone';

type Props = {
  aujourdhui: string;
  onOuvrir: (date: string) => void;
};

// Un mois de ma vie en carrés plus ou moins jaunes
export function Calendrier({ aujourdhui, onOuvrir }: Props) {
  const db = useSQLiteContext();
  // Le premier jour du mois affiché
  const [mois, setMois] = useState(`${aujourdhui.slice(0, 7)}-01`);
  const [jours, setJours] = useState<JourResume[]>([]);
  const [objectif, setObjectif] = useState<Bilan>({ kcal: 0, proteines: 0 });

  useFocusEffect(
    useCallback(() => {
      async function charger() {
        const plan = await trouverPlan(db, aujourdhui);
        if (plan) setObjectif(await lireObjectif(db, plan));
        setJours(await lireJours(db, mois, finDuMois(mois)));
      }
      charger();
    }, [db, mois, aujourdhui])
  );

  // Les cases vides avant le 1er, pour que le lundi tombe sous le "L"
  const casesVides = JOURS.indexOf(jourDeLaSemaine(jours[0]?.date ?? mois));
  const seances = jours.filter((jour) => jour.seance).length;
  const cestCeMois = mois.slice(0, 7) === aujourdhui.slice(0, 7);

  return (
    <Carte>
      <View style={styles.entete}>
        <Fleche
          nom="Mois d’avant"
          icone="chevron-left"
          onPress={() => setMois(changerDeMois(mois, -1))}
        />
        <View style={styles.titres}>
          <Text style={textes.titre}>{ecrireMois(mois)}</Text>
          <Text style={textes.discret}>{compter(seances, 'séance')}</Text>
        </View>
        <Fleche
          nom="Mois d’après"
          icone="chevron-right"
          cachee={cestCeMois}
          onPress={() => setMois(changerDeMois(mois, 1))}
        />
      </View>

      <View style={styles.grille}>
        {JOURS.map((jour) => (
          <View key={jour} style={styles.place}>
            <Text style={[textes.etiquette, styles.lettre]}>{NOMS_DES_JOURS[jour][0]}</Text>
          </View>
        ))}
        {Array.from({ length: casesVides }, (_, i) => (
          <View key={`vide-${i}`} style={styles.place} />
        ))}
        {jours.map((jour) => {
          const niveau = niveauDeChaleur(jour, objectif);
          const futur = jour.date > aujourdhui;
          return (
            <View key={jour.date} style={styles.place}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Ouvrir le ${Number(jour.date.slice(8))}`}
                style={({ pressed }) => [
                  styles.case,
                  { backgroundColor: futur ? couleurs.fondCarte : chaleur[niveau] },
                  jour.date === aujourdhui && styles.jourMeme,
                  pressed && styles.appuye,
                ]}
                onPress={() => onOuvrir(jour.date)}
              >
                <Text
                  style={[styles.numero, niveau >= 3 && styles.surJaune, futur && styles.futur]}
                >
                  {Number(jour.date.slice(8))}
                </Text>
                {jour.seance && (
                  <Icone
                    nom="dumbbell"
                    taille={13}
                    couleur={niveau >= 3 ? couleurs.fond : couleurs.texte}
                  />
                )}
              </Pressable>
            </View>
          );
        })}
      </View>

      <View style={styles.legende}>
        <Text style={textes.discret}>Vide</Text>
        {chaleur.map((couleur) => (
          <View key={couleur} style={[styles.echantillon, { backgroundColor: couleur }]} />
        ))}
        <Text style={textes.discret}>Journée remplie</Text>
      </View>
    </Carte>
  );
}

const styles = StyleSheet.create({
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titres: {
    flex: 1,
    alignItems: 'center',
  },
  appuye: {
    opacity: 0.6,
  },
  grille: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    marginHorizontal: -2,
  },
  // 7 colonnes. 100 / 7 = 14,2857... d'où le chiffre bizarre.
  place: {
    width: '14.28%',
    padding: 2,
  },
  lettre: {
    textAlign: 'center',
  },
  case: {
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tailles.arrondi,
  },
  jourMeme: {
    borderColor: couleurs.texte,
    borderWidth: 2,
  },
  numero: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 16,
    lineHeight: 18,
  },
  surJaune: {
    color: couleurs.fond,
  },
  futur: {
    color: couleurs.texteDiscret,
  },
  legende: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 12,
  },
  echantillon: {
    width: 18,
    height: 12,
  },
});
