import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { lireBingo } from '../../data/bingos';
import {
  checkInOublie,
  Journee,
  JOURNEE_VIDE,
  lireDatesDesCheckIns,
  lireJournee,
  modifierJournee,
} from '../../data/journees';
import { programmerRappels } from '../../data/notifications';
import { trouverPlanDuMoment } from '../../data/plans';
import { lireObjectif } from '../../data/reglages';
import { lireBilanDuJour } from '../../data/repas';
import {
  commencerSeance,
  lireDatesDesSeances,
  rouvrirSeance,
  Seance,
  trouverSeanceEnCours,
  trouverSeanceFinie,
} from '../../data/seances';
import { verifierBadges } from '../../data/succes';
import { BadgeGagne } from '../../domain/badges';
import { Bilan } from '../../domain/bouffe';
import { ajouterJours, ecrireDate, jourDeLaSemaine, lundiDe } from '../../domain/dates';
import { CoachPlan, estUnJourDeRepos, JourPrevu } from '../../domain/formats';
import { faireLeBilan, semainesDAffilee } from '../../domain/seance';
import { compter } from '../../domain/textes';
import { AfficheSeance } from '../composants/AfficheSeance';
import { BandeauSemaine } from '../composants/BandeauSemaine';
import { BarreObjectif } from '../composants/BarreObjectif';
import { CapsuleOuverte } from '../composants/CapsuleOuverte';
import { Carte } from '../composants/Carte';
import { CarteCheckIn } from '../composants/CarteCheckIn';
import { CarteMotDuSoir } from '../composants/CarteMotDuSoir';
import { CartePoids } from '../composants/CartePoids';
import { CarteQuete } from '../composants/CarteQuete';
import { CarteSante } from '../composants/CarteSante';
import { ChiffresDeSeance } from '../composants/ChiffresDeSeance';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { Icone } from '../composants/Icone';
import { LigneBouton } from '../composants/LigneBouton';
import { NouveauxBadges } from '../composants/NouveauxBadges';
import { SeanceDuJour } from '../composants/SeanceDuJour';
import { SuiviDuJour } from '../composants/SuiviDuJour';
import type { ListeOnglets } from '../Navigation';
import { useSante } from '../SanteProvider';
import { couleurs, textes } from '../theme';
import { useDateDuJour } from '../useDateDuJour';
import { useMotDuSoir } from '../useMotDuSoir';
import { ChatCoachEcran } from './ChatCoachEcran';
import { JourEcran } from './JourEcran';
import { SuccesEcran } from './SuccesEcran';

export function AujourdhuiEcran({ navigation }: BottomTabScreenProps<ListeOnglets, 'Aujourdhui'>) {
  const db = useSQLiteContext();
  const date = useDateDuJour();
  const hier = ajouterJours(date, -1);

  const [plan, setPlan] = useState<CoachPlan | null>(null);
  const [objectif, setObjectif] = useState<Bilan | null>(null);
  const [bilan, setBilan] = useState<Bilan>({ kcal: 0, proteines: 0 });
  const [journee, setJournee] = useState<Journee>(JOURNEE_VIDE);
  const [enCours, setEnCours] = useState<Seance | null>(null);
  const [finie, setFinie] = useState<Seance | null>(null);
  const [faites, setFaites] = useState<string[]>([]);
  const [checkIns, setCheckIns] = useState<string[]>([]);
  const [oubliHier, setOubliHier] = useState(false);
  const [nouveaux, setNouveaux] = useState<BadgeGagne[]>([]);
  // L'écran ouvert par-dessus celui-ci, avec les boutons en haut à droite
  const [parDessus, setParDessus] = useState<'succes' | 'coach' | null>(null);
  // Le jour ouvert en touchant la semaine
  const [jourOuvert, setJourOuvert] = useState<string | null>(null);
  const { mot, coachEcrit, relire: relireLeMot, ecrire: ecrireLeMot } = useMotDuSoir(date);
  const { recu } = useSante();

  const recharger = useCallback(async () => {
    const planDuMoment = await trouverPlanDuMoment(db, date);
    if (planDuMoment) setObjectif(await lireObjectif(db, planDuMoment));
    setPlan(planDuMoment);
    setBilan(await lireBilanDuJour(db, date));
    setJournee(await lireJournee(db, date));
    setEnCours(await trouverSeanceEnCours(db));
    setFinie(await trouverSeanceFinie(db, date));
    setFaites(await lireDatesDesSeances(db));
    setCheckIns(await lireDatesDesCheckIns(db, lundiDe(date), date));
    setOubliHier(await checkInOublie(db, hier));
    await relireLeMot();

    // Hier aussi : le lundi, il reste peut-être une case du dimanche à cocher
    await lireBingo(db, hier);
    await lireBingo(db, date);

    // Les badges restent affichés jusqu'au prochain retour sur l'onglet
    setNouveaux(await verifierBadges(db));
  }, [db, date, hier, relireLeMot]);

  // On relit tout à chaque fois qu'on revient sur l'onglet
  useFocusEffect(
    useCallback(() => {
      recharger();
    }, [recharger])
  );

  // La montre a envoyé du nouveau : on relit juste le suivi, pour garder les badges à l'écran
  useEffect(() => {
    lireJournee(db, date).then(setJournee);
  }, [db, date, recu]);

  async function changerSuivi(champ: keyof Journee, valeur: number | null) {
    // L'écran d'abord, la base ensuite : sinon la case met du temps à se cocher et on s'énerve
    setJournee((avant) => ({ ...avant, [champ]: valeur }));
    await modifierJournee(db, date, champ, valeur);
    // Gourde bue = plus besoin du rappel
    if (champ === 'gourdes') await programmerRappels(db);
  }

  const fermer = useCallback(() => {
    setParDessus(null);
    setJourOuvert(null);
    // Le coach a pu changer le programme pendant qu'on discutait
    recharger();
  }, [recharger]);

  async function apresCheckIn() {
    await recharger();
    await ecrireLeMot();
  }

  // En attendant le plan on n'affiche rien, ça dure moins longtemps qu'un clignement d'œil
  if (!plan || !objectif) {
    return (
      <Ecran titre="Aujourd'hui" surTitre={ecrireDate(date)}>
        {null}
      </Ecran>
    );
  }

  if (parDessus === 'succes') return <SuccesEcran onFini={fermer} />;
  if (parDessus === 'coach') return <ChatCoachEcran date={date} onFini={fermer} />;
  if (jourOuvert) return <JourEcran depart={jourOuvert} onFini={fermer} />;

  const jour = plan.days.find((j) => j.weekday === jourDeLaSemaine(date));
  const semaines = semainesDAffilee(faites, date);

  async function allerSouffrir(seance: JourPrevu, allegee: boolean) {
    await commencerSeance(db, date, seance, allegee);
    navigation.navigate('Seance');
  }

  async function finalementPasFini(seance: Seance) {
    await rouvrirSeance(db, seance.id);
    navigation.navigate('Seance');
  }

  function blocSeance() {
    if (enCours) {
      const dejaFaites = enCours.exercices.reduce((total, exo) => total + exo.series.length, 0);
      return (
        <AfficheSeance
          etiquette="Séance en cours"
          nom={enCours.nom}
          details={`${compter(dejaFaites, 'série')} au compteur`}
          bouton="Reprendre la séance"
          icone="play"
          onPress={() => navigation.navigate('Seance')}
        />
      );
    }

    if (finie) {
      const series = finie.exercices.flatMap((exo) => exo.series);
      return (
        <Carte titre={finie.nom} icone="check-bold" aDroite="Terminée">
          <ChiffresDeSeance bilan={faireLeBilan(series, finie.debut, finie.fin)} />
          <GrosBouton
            texte="Rouvrir la séance"
            style="texte"
            onPress={() => finalementPasFini(finie)}
          />
        </Carte>
      );
    }

    if (jour && !estUnJourDeRepos(jour)) {
      return <SeanceDuJour date={date} jour={jour} onCommencer={allerSouffrir} />;
    }

    return (
      <Carte titre="Repos" icone="weather-night">
        <Text style={[textes.discret, styles.repos]}>Rien à soulever aujourd'hui. Profite.</Text>
      </Carte>
    );
  }

  return (
    <Ecran
      titre="Aujourd'hui"
      surTitre={ecrireDate(date)}
      raccourcis={[
        { nom: 'Coach', icone: 'chat', onPress: () => setParDessus('coach') },
        { nom: 'Succès', icone: 'trophy', onPress: () => setParDessus('succes') },
      ]}
    >
      <BandeauSemaine
        plan={plan}
        date={date}
        faites={faites}
        checkIns={checkIns}
        onOuvrir={setJourOuvert}
      />

      {oubliHier && (
        <Carte enAvant>
          <LigneBouton
            nom="Check-in d'hier oublié"
            sousNom="20 secondes et on n'en parle plus"
            icone="history"
            onPress={() => setJourOuvert(hier)}
          />
        </Carte>
      )}

      <CarteSante date={date} />

      {semaines > 1 && (
        <View style={styles.ligne}>
          <Icone nom="fire" couleur={couleurs.jauneQuiPique} />
          <Text style={textes.courant}>{semaines} semaines d'affilée. Lâche rien.</Text>
        </View>
      )}

      <CapsuleOuverte date={date} />
      {mot && <CarteMotDuSoir mot={mot} enAttente={coachEcrit} />}
      <NouveauxBadges gagnes={nouveaux} />
      {blocSeance()}
      <CarteQuete date={date} onReussie={recharger} />

      {plan.coachNotes !== '' && (
        <View style={styles.ligne}>
          <Icone nom="note-text-outline" couleur={couleurs.texteDiscret} />
          <Text style={[textes.discret, styles.motDuCoach]}>{plan.coachNotes}</Text>
        </View>
      )}

      <Carte titre="Bouffe" icone="food-drumstick">
        <View style={styles.barres}>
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
        </View>
      </Carte>

      <SuiviDuJour key={date} journee={journee} onChange={changerSuivi} />
      <CartePoids date={date} />
      <CarteCheckIn date={date} onEnregistre={apresCheckIn} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  motDuCoach: {
    flex: 1,
  },
  repos: {
    marginTop: 6,
  },
  barres: {
    marginTop: 14,
  },
});
