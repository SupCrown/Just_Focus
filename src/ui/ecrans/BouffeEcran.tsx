import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { lireAliments } from '../../data/aliments';
import { Favori, lireFavoris } from '../../data/favoris';
import { trouverPlan } from '../../data/plans';
import { lireObjectif } from '../../data/reglages';
import { enregistrerRepas, lireRepas, Repas } from '../../data/repas';
import {
  additionner,
  Aliment,
  Bilan,
  ICONES_DES_REPAS,
  ideesDeProteines,
  Ingredient,
  NOMS_DES_REPAS,
  repasProbable,
} from '../../domain/bouffe';
import { ajouterJours, ecrireDate, joursEntre } from '../../domain/dates';
import { TYPES_DE_REPAS } from '../../domain/formats';
import { ecrireKcal, ecrireNombre, ecrirePortion } from '../../domain/textes';
import { AjoutRapide } from '../composants/AjoutRapide';
import { BarreObjectif } from '../composants/BarreObjectif';
import { Carte } from '../composants/Carte';
import { DeuxBoutons } from '../composants/DeuxBoutons';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { Icone, NomIcone } from '../composants/Icone';
import { LigneBouton } from '../composants/LigneBouton';
import type { ListeOnglets } from '../Navigation';
import { couleurs, tailles, textes } from '../theme';
import { useDateDuJour } from '../useDateDuJour';
import { AlimentsEcran } from './AlimentsEcran';
import { FicheAliment } from './FicheAliment';
import { RepasEcran } from './RepasEcran';

export function BouffeEcran({ route }: BottomTabScreenProps<ListeOnglets, 'Bouffe'>) {
  const db = useSQLiteContext();
  const vraieDate = useDateDuJour();
  // 0 = aujourd'hui, 1 = hier... pour noter le dîner qu'on avait "oublié"
  const [joursEnArriere, setJoursEnArriere] = useState(0);
  const date = ajouterJours(vraieDate, -joursEnArriere);

  // Nouveau jour, nouvelle assiette
  useEffect(() => setJoursEnArriere(0), [vraieDate]);

  const [repas, setRepas] = useState<Repas[]>([]);
  const [repasDHier, setRepasDHier] = useState<Repas[]>([]);
  const [favoris, setFavoris] = useState<Favori[]>([]);
  const [aliments, setAliments] = useState<Aliment[]>([]);
  const [objectif, setObjectif] = useState<Bilan | null>(null);
  const [repasOuvert, setRepasOuvert] = useState<Repas | null>(null);
  const [voirAliments, setVoirAliments] = useState(false);
  const [creerAliment, setCreerAliment] = useState(false);
  const [ajoutRapide, setAjoutRapide] = useState(false);

  // Un repas est en train d'être noté : interdit de changer de jour dans son dos
  const saisieEnCours = useRef(false);
  saisieEnCours.current = ajoutRapide || repasOuvert !== null;

  // Je suis allé voir ailleurs avec un repas ouvert. Ça se paie si je l'annule (voir annuler)
  const partiEnPleineSaisie = useRef(false);

  // En partant, on revient à aujourd'hui. Sinon le dîner de ce soir finit dans l'assiette de lundi.
  useFocusEffect(
    useCallback(() => {
      return () => {
        partiEnPleineSaisie.current = saisieEnCours.current;
        if (!saisieEnCours.current) setJoursEnArriere(0);
      };
    }, [])
  );

  // On arrive depuis le bilan d'un jour passé : on ouvre directement ce jour-là
  const demande = route.params;
  useEffect(() => {
    if (!demande) return;
    const memeJour = (repasOuvert?.date ?? date) === demande.date;

    function ouvrirCeJour(jour: string) {
      partiEnPleineSaisie.current = false;
      setJoursEnArriere(joursEntre(jour, vraieDate));
      setVoirAliments(false);
      setCreerAliment(false);
      if (memeJour) return;
      setRepasOuvert(null);
      setAjoutRapide(false);
    }

    if (memeJour || !saisieEnCours.current) {
      ouvrirCeJour(demande.date);
    } else {
      Alert.alert('Repas pas validé', 'Un repas d’un autre jour est resté ouvert. On le jette ?', [
        { text: 'Le garder', style: 'cancel' },
        { text: 'Le jeter', style: 'destructive', onPress: () => ouvrirCeJour(demande.date) },
      ]);
    }
    // Sans vraieDate dans la liste, exprès : sinon demain matin il rouvre encore ce vieux jour
  }, [demande]);

  // Quand on change de jour, deux lectures peuvent se croiser : seule la dernière a raison
  const dateVoulue = useRef(date);

  const recharger = useCallback(async () => {
    dateVoulue.current = date;
    const hier = ajouterJours(date, -1);
    // Avant mon tout premier programme, il n'y a pas d'objectif : on prend celui d'aujourd'hui
    const plan = (await trouverPlan(db, date)) ?? (await trouverPlan(db, vraieDate));
    const sonObjectif = plan && (await lireObjectif(db, plan));
    const sesRepas = await lireRepas(db, date, date);
    const ceuxDHier = await lireRepas(db, hier, hier);
    if (dateVoulue.current !== date) return;

    if (sonObjectif) setObjectif(sonObjectif);
    setRepas(dansLOrdre(sesRepas));
    setRepasDHier(ceuxDHier);
    setFavoris(await lireFavoris(db));
    setAliments(await lireAliments(db));
  }, [db, date, vraieDate]);

  useFocusEffect(
    useCallback(() => {
      recharger();
    }, [recharger])
  );

  const revenirALaListe = useCallback(() => {
    partiEnPleineSaisie.current = false;
    setRepasOuvert(null);
    setAjoutRapide(false);
    setVoirAliments(false);
    setCreerAliment(false);
    recharger();
  }, [recharger]);

  // Un repas validé, on reste sur son jour pour le voir. Un repas annulé après être allé
  // voir ailleurs, on revient à aujourd'hui : plus personne ne pense à lundi.
  const annuler = useCallback(() => {
    if (partiEnPleineSaisie.current) setJoursEnArriere(0);
    revenirALaListe();
  }, [revenirALaListe]);

  if (!objectif) {
    return <Ecran titre="Bouffe">{null}</Ecran>;
  }

  if (voirAliments) {
    return <AlimentsEcran onFini={annuler} />;
  }

  if (creerAliment) {
    return <FicheAliment aliment={null} onFini={annuler} onAnnuler={annuler} />;
  }

  if (repasOuvert) {
    const autresRepas = repas.filter((r) => r.id !== repasOuvert.id);
    return (
      <RepasEcran
        depart={repasOuvert}
        dejaMange={additionner(autresRepas.flatMap((r) => r.ingredients))}
        objectif={objectif}
        onFini={revenirALaListe}
        onAnnuler={annuler}
      />
    );
  }

  function nouveauRepas(ingredients: Ingredient[], type = repasProbable(new Date().getHours())) {
    setRepasOuvert({ id: null, date, type, ingredients });
  }

  // Un ajout rapide = un repas avec un seul truc dedans
  async function ajouterVite(ingredient: Ingredient) {
    const type = repasProbable(new Date().getHours());
    await enregistrerRepas(db, { id: null, date, type, ingredients: [ingredient] });
    revenirALaListe();
  }

  const total = additionner(repas.flatMap((r) => r.ingredients));
  const manque = objectif.proteines - total.proteines;
  const idees = ideesDeProteines(aliments, manque);

  return (
    <Ecran titre="Bouffe" surTitre={ecrireDate(date)}>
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
        <GrosBouton texte="Ajouter un repas" icone="plus" onPress={() => nouveauRepas([])} />
        <DeuxBoutons
          gauche={
            <GrosBouton
              texte="Ajout rapide"
              icone="lightning-bolt"
              style="gris"
              onPress={() => setAjoutRapide(true)}
            />
          }
          droite={
            <GrosBouton
              texte="Nouvel aliment"
              icone="food-apple"
              style="gris"
              onPress={() => setCreerAliment(true)}
            />
          }
        />
      </Carte>

      {ajoutRapide && (
        <AjoutRapide
          jour={joursEnArriere > 0 ? ecrireDate(date) : undefined}
          onAjouter={ajouterVite}
          onAnnuler={annuler}
        />
      )}

      {idees.length > 0 && (
        <Carte titre={`Il manque ${ecrireNombre(manque)} g de protéines`} icone="arm-flex">
          <Text style={[textes.discret, styles.idees]}>
            Par exemple{' '}
            {idees.map((i) => `${ecrirePortion(i.quantite, i.unite)} de ${i.nom.toLowerCase()}`).join(', ou ')}.
          </Text>
        </Carte>
      )}

      {repas.map((r) => (
        <CarteRepas key={r.id} repas={r} onPress={() => setRepasOuvert(r)} />
      ))}

      {favoris.length > 0 && (
        <Carte titre="Favoris" icone="star">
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

      {/* Manger la même chose deux jours de suite, ça a un nom : le meal prep. Ou la flemme. */}
      {repasDHier.length > 0 && (
        <Carte titre="Comme la veille" icone="repeat">
          {repasDHier.map((r) => (
            <LigneBouton
              key={r.id}
              nom={NOMS_DES_REPAS[r.type]}
              sousNom={r.ingredients.map((ing) => ing.nom).join(' · ')}
              detail={ecrireKcal(additionner(r.ingredients).kcal)}
              onPress={() => nouveauRepas(r.ingredients, r.type)}
            />
          ))}
        </Carte>
      )}

      <GrosBouton
        texte="Mes aliments et favoris"
        icone="food-apple"
        style="gris"
        onPress={() => setVoirAliments(true)}
      />
      {joursEnArriere > 0 && (
        <GrosBouton
          texte="Revenir à aujourd'hui"
          icone="chevron-right"
          style="gris"
          onPress={() => setJoursEnArriere(0)}
        />
      )}
      <GrosBouton
        texte="Voir le jour d'avant"
        icone="chevron-left"
        style="texte"
        onPress={() => {
          // Ce jour-là, je l'ai choisi exprès : annuler ne m'en chasse plus
          partiEnPleineSaisie.current = false;
          setJoursEnArriere(joursEnArriere + 1);
        }}
      />
    </Ecran>
  );
}

// Le petit-déj d'abord, même si je l'ai noté à 22 h en culpabilisant
function dansLOrdre(repas: Repas[]): Repas[] {
  return repas
    .slice()
    .sort((a, b) => TYPES_DE_REPAS.indexOf(a.type) - TYPES_DE_REPAS.indexOf(b.type));
}

// Un repas déjà validé. On touche la carte pour le modifier.
function CarteRepas({ repas, onPress }: { repas: Repas; onPress: () => void }) {
  const total = additionner(repas.ingredients);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Modifier : ${NOMS_DES_REPAS[repas.type]}`}
      style={({ pressed }) => [styles.repas, pressed && styles.appuye]}
      onPress={onPress}
    >
      <View style={styles.entete}>
        <Icone nom={ICONES_DES_REPAS[repas.type] as NomIcone} couleur={couleurs.jauneQuiPique} />
        <Text style={[textes.titre, styles.nomRepas]}>{NOMS_DES_REPAS[repas.type]}</Text>
        <Text style={textes.titre}>{ecrireNombre(total.kcal)}</Text>
        <Text style={textes.discret}>kcal</Text>
      </View>
      {repas.ingredients.map((ing, i) => (
        <View key={i} style={styles.ingredient}>
          <Text style={[textes.discret, styles.nomRepas]}>{ing.nom}</Text>
          <Text style={textes.discret}>{ecrirePortion(ing.quantite, ing.unite)}</Text>
        </View>
      ))}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  idees: {
    marginTop: 6,
  },
  repas: {
    padding: tailles.marge,
    marginBottom: 12,
    backgroundColor: couleurs.fondCarte,
    borderRadius: tailles.arrondi,
  },
  appuye: {
    opacity: 0.6,
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  nomRepas: {
    flex: 1,
  },
  ingredient: {
    flexDirection: 'row',
    gap: 12,
  },
});
