import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { expliquerErreur } from '../../data/coach/ApiCoachProvider';
import { reveillerLeCoach } from '../../data/coach/discussion';
import { Journee, JOURNEE_VIDE, lireJournee, modifierJournee } from '../../data/journees';
import {
  enregistrerMotDuSoir,
  lireMotDuSoir,
  MotDuSoir,
  preparerMotDuSoir,
} from '../../data/motsDuSoir';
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
import { ecrireDate, jourDeLaSemaine } from '../../domain/dates';
import { CoachPlan, estUnJourDeRepos } from '../../domain/formats';
import {
  compterSeries,
  estimerMinutes,
  faireLeBilan,
  semainesDAffilee,
} from '../../domain/seance';
import { compter } from '../../domain/textes';
import { AfficheSeance } from '../composants/AfficheSeance';
import { BandeauSemaine } from '../composants/BandeauSemaine';
import { BarreObjectif } from '../composants/BarreObjectif';
import { Carte } from '../composants/Carte';
import { CarteCheckIn } from '../composants/CarteCheckIn';
import { CarteMotDuSoir } from '../composants/CarteMotDuSoir';
import { CartePoids } from '../composants/CartePoids';
import { CarteQuete } from '../composants/CarteQuete';
import { ChiffresDeSeance } from '../composants/ChiffresDeSeance';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { Icone } from '../composants/Icone';
import { NouveauxBadges } from '../composants/NouveauxBadges';
import { SuiviDuJour } from '../composants/SuiviDuJour';
import type { ListeOnglets } from '../Navigation';
import { couleurs, textes } from '../theme';
import { useDateDuJour } from '../useDateDuJour';
import { ChatCoachEcran } from './ChatCoachEcran';
import { SuccesEcran } from './SuccesEcran';

export function AujourdhuiEcran({ navigation }: BottomTabScreenProps<ListeOnglets, 'Aujourdhui'>) {
  const db = useSQLiteContext();
  const date = useDateDuJour();

  const [plan, setPlan] = useState<CoachPlan | null>(null);
  const [objectif, setObjectif] = useState<Bilan | null>(null);
  const [bilan, setBilan] = useState<Bilan>({ kcal: 0, proteines: 0 });
  const [journee, setJournee] = useState<Journee>(JOURNEE_VIDE);
  const [enCours, setEnCours] = useState<Seance | null>(null);
  const [finie, setFinie] = useState<Seance | null>(null);
  const [faites, setFaites] = useState<string[]>([]);
  const [mot, setMot] = useState<MotDuSoir | null>(null);
  const [nouveaux, setNouveaux] = useState<BadgeGagne[]>([]);
  // Le coach est en train d'écrire son mot du soir
  const [coachEcrit, setCoachEcrit] = useState(false);
  // L'écran ouvert par-dessus celui-ci, avec les boutons en haut à droite
  const [parDessus, setParDessus] = useState<'succes' | 'coach' | null>(null);

  const recharger = useCallback(async () => {
    const planDuMoment = await trouverPlanDuMoment(db, date);
    if (planDuMoment) setObjectif(await lireObjectif(db, planDuMoment));
    setPlan(planDuMoment);
    setBilan(await lireBilanDuJour(db, date));
    setJournee(await lireJournee(db, date));
    setEnCours(await trouverSeanceEnCours(db));
    setFinie(await trouverSeanceFinie(db, date));
    setFaites(await lireDatesDesSeances(db));
    setMot(await lireMotDuSoir(db, date));

    // Les badges restent affichés jusqu'au prochain retour sur l'onglet
    setNouveaux(await verifierBadges(db));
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

  const fermer = useCallback(() => {
    setParDessus(null);
    // Le coach a pu changer le programme pendant qu'on discutait
    recharger();
  }, [recharger]);

  async function apresCheckIn() {
    // D'abord un mot écrit d'avance, pour ne jamais rester sans rien
    await enregistrerMotDuSoir(db, await preparerMotDuSoir(db, date));
    await recharger();

    // Ensuite, si le coach est branché, le sien prend la place
    const coach = await reveillerLeCoach(db);
    if (!coach) return;
    setCoachEcrit(true);
    try {
      const texte = await coach.ecrireMotDuSoir(date);
      await enregistrerMotDuSoir(db, { date, texte, auteur: 'coach' });
      setMot(await lireMotDuSoir(db, date));
    } catch (erreur) {
      // Tant pis, on garde le premier. Pas de message d'erreur à 22 h, c'est inhumain.
      console.warn('Mot du coach raté :', expliquerErreur(erreur));
    } finally {
      setCoachEcrit(false);
    }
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

  const jour = plan.days.find((j) => j.weekday === jourDeLaSemaine(date));
  const semaines = semainesDAffilee(faites, date);

  async function allerSouffrir() {
    if (jour) await commencerSeance(db, date, jour);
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
      const details = [
        compter(jour.exercises.length, 'exo'),
        compter(compterSeries(jour), 'série'),
        `~${estimerMinutes(jour)} min`,
      ];
      return (
        <AfficheSeance
          etiquette="Séance du jour"
          nom={jour.session}
          details={details.join(' · ')}
          bouton="Commencer la séance"
          icone="play"
          onPress={allerSouffrir}
        />
      );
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
      <BandeauSemaine plan={plan} date={date} faites={faites} />

      {semaines > 1 && (
        <View style={styles.ligne}>
          <Icone nom="fire" couleur={couleurs.jauneQuiPique} />
          <Text style={textes.courant}>{semaines} semaines d'affilée. Lâche rien.</Text>
        </View>
      )}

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

      <SuiviDuJour journee={journee} onChange={changerSuivi} />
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
