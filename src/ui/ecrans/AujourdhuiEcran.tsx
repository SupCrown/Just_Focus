import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Journee, JOURNEE_VIDE, lireJournee, modifierJournee } from '../../data/journees';
import { programmerRappels } from '../../data/notifications';
import { trouverPlanDuMoment } from '../../data/plans';
import { lireObjectif } from '../../data/reglages';
import { lireBilanDuJour } from '../../data/repas';
import {
  commencerSeance,
  rouvrirSeance,
  Seance,
  trouverSeanceEnCours,
  trouverSeanceFinie,
} from '../../data/seances';
import { Bilan } from '../../domain/bouffe';
import { ecrireDate, jourDeLaSemaine } from '../../domain/dates';
import { CoachPlan, estUnJourDeRepos } from '../../domain/formats';
import { compter } from '../../domain/textes';
import { BarreObjectif } from '../composants/BarreObjectif';
import { Carte } from '../composants/Carte';
import { CarteCheckIn } from '../composants/CarteCheckIn';
import { CartePoids } from '../composants/CartePoids';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { SuiviDuJour } from '../composants/SuiviDuJour';
import type { ListeOnglets } from '../Navigation';
import { couleurs } from '../theme';
import { useDateDuJour } from '../useDateDuJour';

export function AujourdhuiEcran({ navigation }: BottomTabScreenProps<ListeOnglets, 'Aujourdhui'>) {
  const db = useSQLiteContext();
  const date = useDateDuJour();

  const [plan, setPlan] = useState<CoachPlan | null>(null);
  const [objectif, setObjectif] = useState<Bilan | null>(null);
  const [bilan, setBilan] = useState<Bilan>({ kcal: 0, proteines: 0 });
  const [journee, setJournee] = useState<Journee>(JOURNEE_VIDE);
  const [enCours, setEnCours] = useState<Seance | null>(null);
  const [finie, setFinie] = useState<Seance | null>(null);

  const recharger = useCallback(async () => {
    const planDuMoment = await trouverPlanDuMoment(db, date);
    if (planDuMoment) setObjectif(await lireObjectif(db, planDuMoment));
    setPlan(planDuMoment);
    setBilan(await lireBilanDuJour(db, date));
    setJournee(await lireJournee(db, date));
    setEnCours(await trouverSeanceEnCours(db));
    setFinie(await trouverSeanceFinie(db, date));
  }, [db, date]);

  // On relit tout à chaque fois qu'on revient sur l'onglet
  useFocusEffect(
    useCallback(() => {
      recharger();
    }, [recharger])
  );

  async function changerSuivi(champ: keyof Journee, valeur: number | null) {
    // L'écran d'abord, la base ensuite : sinon la case met du temps à se cocher et on s'énerve
    setJournee((avant) => ({ ...avant, [champ]: valeur }));
    await modifierJournee(db, date, champ, valeur);
    // Gourde bue = plus besoin du rappel
    if (champ === 'gourdes') await programmerRappels(db);
  }

  // En attendant le plan on n'affiche rien, ça dure moins longtemps qu'un clignement d'œil
  if (!plan || !objectif) {
    return <Ecran titre="Aujourd'hui">{null}</Ecran>;
  }

  const jour = plan.days.find((j) => j.weekday === jourDeLaSemaine(date));

  async function allerSouffrir() {
    if (jour) await commencerSeance(db, date, jour);
    navigation.navigate('Seance');
  }

  async function finalementPasFini(seance: Seance) {
    await rouvrirSeance(db, seance.id);
    navigation.navigate('Seance');
  }

  function carteSeance() {
    if (enCours) {
      return (
        <Carte titre={enCours.nom} enAvant>
          <Text style={styles.texte}>Séance en cours.</Text>
          <GrosBouton
            texte="Reprendre la séance"
            onPress={() => navigation.navigate('Seance')}
          />
        </Carte>
      );
    }

    if (finie) {
      return (
        <Carte titre={finie.nom}>
          <Text style={styles.texte}>Séance terminée. {resumerSeance(finie)}</Text>
          <GrosBouton
            texte="Rouvrir la séance"
            discret
            onPress={() => finalementPasFini(finie)}
          />
        </Carte>
      );
    }

    if (jour && !estUnJourDeRepos(jour)) {
      const programme = [...jour.exercises, ...jour.finishers].map((truc) => truc.name);
      return (
        <Carte titre={jour.session} enAvant>
          <Text style={styles.texte}>{programme.join(' · ')}</Text>
          <GrosBouton texte="Commencer la séance" onPress={allerSouffrir} />
        </Carte>
      );
    }

    return (
      <Carte titre="Repos">
        <Text style={styles.texte}>Rien à soulever aujourd'hui. Profite.</Text>
      </Carte>
    );
  }

  return (
    <Ecran titre="Aujourd'hui" sousTitre={ecrireDate(date)}>
      {plan.coachNotes !== '' && <Text style={styles.motDuCoach}>{plan.coachNotes}</Text>}

      {carteSeance()}

      <Carte titre="Bouffe">
        <BarreObjectif
          nom="Calories"
          valeur={bilan.kcal}
          objectif={objectif.kcal}
          unite="kcal"
        />
        <BarreObjectif
          nom="Protéines"
          valeur={bilan.proteines}
          objectif={objectif.proteines}
          unite="g"
          petite
        />
      </Carte>

      <SuiviDuJour journee={journee} onChange={changerSuivi} />
      <CarteCheckIn date={date} />
      <CartePoids date={date} />
    </Ecran>
  );
}

// "18 séries au compteur."
function resumerSeance(seance: Seance): string {
  const total = seance.exercices.reduce((somme, exo) => somme + exo.series.length, 0);
  return `${compter(total, 'série')} au compteur.`;
}

const styles = StyleSheet.create({
  motDuCoach: {
    color: couleurs.texteDiscret,
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 16,
  },
  texte: {
    color: couleurs.texteDiscret,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 6,
  },
});
