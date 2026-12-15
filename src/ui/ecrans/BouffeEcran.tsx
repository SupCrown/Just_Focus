import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Favori, lireFavoris } from '../../data/favoris';
import { trouverPlan } from '../../data/plans';
import { lireObjectif } from '../../data/reglages';
import { lireRepas, Repas } from '../../data/repas';
import {
  additionner,
  Bilan,
  Ingredient,
  NOMS_DES_REPAS,
  repasProbable,
} from '../../domain/bouffe';
import { ajouterJours, ecrireDate } from '../../domain/dates';
import { ecrireKcal, ecrirePortion } from '../../domain/textes';
import { BarreObjectif } from '../composants/BarreObjectif';
import { Carte } from '../composants/Carte';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { LigneBouton } from '../composants/LigneBouton';
import { couleurs } from '../theme';
import { useDateDuJour } from '../useDateDuJour';
import { AlimentsEcran } from './AlimentsEcran';
import { RepasEcran } from './RepasEcran';

export function BouffeEcran() {
  const db = useSQLiteContext();
  const vraieDate = useDateDuJour();
  // 0 = aujourd'hui, 1 = hier... pour noter le dîner qu'on avait "oublié"
  const [joursEnArriere, setJoursEnArriere] = useState(0);
  const date = ajouterJours(vraieDate, -joursEnArriere);

  const [repas, setRepas] = useState<Repas[]>([]);
  const [favoris, setFavoris] = useState<Favori[]>([]);
  const [objectif, setObjectif] = useState<Bilan | null>(null);
  const [repasOuvert, setRepasOuvert] = useState<Repas | null>(null);
  const [voirAliments, setVoirAliments] = useState(false);

  const recharger = useCallback(async () => {
    const plan = await trouverPlan(db, date);
    if (plan) setObjectif(await lireObjectif(db, plan));
    setRepas(await lireRepas(db, date, date));
    setFavoris(await lireFavoris(db));
  }, [db, date]);

  useFocusEffect(
    useCallback(() => {
      recharger();
    }, [recharger])
  );

  const revenirALaListe = useCallback(() => {
    setRepasOuvert(null);
    setVoirAliments(false);
    recharger();
  }, [recharger]);

  if (!objectif) {
    return <Ecran titre="Bouffe">{null}</Ecran>;
  }

  if (voirAliments) {
    return <AlimentsEcran onFini={revenirALaListe} />;
  }

  if (repasOuvert) {
    const autresRepas = repas.filter((r) => r.id !== repasOuvert.id);
    return (
      <RepasEcran
        depart={repasOuvert}
        dejaMange={additionner(autresRepas.flatMap((r) => r.ingredients))}
        objectif={objectif}
        onFini={revenirALaListe}
      />
    );
  }

  function nouveauRepas(ingredients: Ingredient[]) {
    setRepasOuvert({
      id: null,
      date,
      type: repasProbable(new Date().getHours()),
      ingredients,
    });
  }

  const total = additionner(repas.flatMap((r) => r.ingredients));

  return (
    <Ecran titre="Bouffe" sousTitre={ecrireDate(date)}>
      <Carte>
        <BarreObjectif
          nom="Calories"
          valeur={total.kcal}
          objectif={objectif.kcal}
          unite="kcal"
        />
        <BarreObjectif
          nom="Protéines"
          valeur={total.proteines}
          objectif={objectif.proteines}
          unite="g"
          petite
        />
        <GrosBouton texte="Ajouter un repas" onPress={() => nouveauRepas([])} />
      </Carte>

      {favoris.length > 0 && (
        <Carte titre="Favoris">
          {favoris.map((favori) => (
            <LigneBouton
              key={favori.id}
              nom={favori.nom}
              detail={ecrireKcal(additionner(favori.ingredients).kcal)}
              onPress={() => nouveauRepas(favori.ingredients)}
            />
          ))}
        </Carte>
      )}

      {repas.map((r) => (
        <Carte key={r.id} titre={NOMS_DES_REPAS[r.type]}>
          {r.ingredients.map((ing, i) => (
            <Text key={i} style={styles.ingredient}>
              {ing.nom} – {ecrirePortion(ing.quantite, ing.unite)}
            </Text>
          ))}
          <LigneBouton
            nom={ecrireKcal(additionner(r.ingredients).kcal)}
            detail="Modifier"
            onPress={() => setRepasOuvert(r)}
          />
        </Carte>
      ))}

      <View style={styles.jours}>
        <View style={styles.moitie}>
          <GrosBouton
            texte="Jour d'avant"
            discret
            onPress={() => setJoursEnArriere(joursEnArriere + 1)}
          />
        </View>
        {joursEnArriere > 0 && (
          <View style={styles.moitie}>
            <GrosBouton texte="Aujourd'hui" discret onPress={() => setJoursEnArriere(0)} />
          </View>
        )}
      </View>
      <GrosBouton texte="Mes aliments" discret onPress={() => setVoirAliments(true)} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  ingredient: {
    color: couleurs.texteDiscret,
    fontSize: 15,
    lineHeight: 22,
  },
  jours: {
    flexDirection: 'row',
    gap: 10,
  },
  moitie: {
    flex: 1,
  },
});
