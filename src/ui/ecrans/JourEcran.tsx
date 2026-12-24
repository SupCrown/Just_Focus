import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Text } from 'react-native';

import {
  Journee,
  lireDatesDesCheckIns,
  lireJournee,
  modifierJournee,
} from '../../data/journees';
import { lireJours } from '../../data/jours';
import { trouverPlan } from '../../data/plans';
import { lireObjectif } from '../../data/reglages';
import {
  commencerSeance,
  lireSeancesFinies,
  rouvrirSeance,
  Seance,
  trouverSeanceEnCours,
} from '../../data/seances';
import { compterUnDePlus } from '../../data/succes';
import {
  ajouterJours,
  ecrireDate,
  ecrireIlYA,
  jourDeLaSemaine,
  joursEntre,
} from '../../domain/dates';
import { estUnJourDeRepos, JourPrevu } from '../../domain/formats';
import { Bilan } from '../../domain/bouffe';
import { JourResume } from '../../domain/jours';
import { BilanDuJour } from '../composants/BilanDuJour';
import { Carte } from '../composants/Carte';
import { CarteCheckIn } from '../composants/CarteCheckIn';
import { CarteJour } from '../composants/CarteJour';
import { CarteMotDuSoir } from '../composants/CarteMotDuSoir';
import { CartePoids } from '../composants/CartePoids';
import { CarteSante } from '../composants/CarteSante';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { SuiviDuJour } from '../composants/SuiviDuJour';
import { Tribunal } from '../composants/Tribunal';
import type { ListeOnglets } from '../Navigation';
import { useSante } from '../SanteProvider';
import { textes } from '../theme';
import { useBoutonRetour } from '../useBoutonRetour';
import { useDateDuJour } from '../useDateDuJour';
import { useMotDuSoir } from '../useMotDuSoir';

type Props = {
  // Le jour affiché en premier. Ensuite on se promène avec les flèches.
  depart: string;
  onFini: () => void;
};

// Le bilan d'une journée. La machine à remonter le temps, mais seulement pour noter des gourdes.
export function JourEcran({ depart, onFini }: Props) {
  const [date, setDate] = useState(depart);

  useBoutonRetour(onFini);

  // "key" : changer de jour recommence l'écran de zéro. Sinon le check-in de lundi se retrouve mardi.
  return <UnJour key={date} date={date} onChanger={setDate} onFini={onFini} />;
}

type JourProps = { date: string; onChanger: (date: string) => void; onFini: () => void };

type Contenu = {
  resume: JourResume;
  objectif: Bilan;
  prevu: JourPrevu | null;
  seances: Seance[];
  journee: Journee;
  // Une séance commencée et pas terminée, ce jour-là ou un autre
  enCours: Seance | null;
};

function UnJour({ date, onChanger, onFini }: JourProps) {
  const db = useSQLiteContext();
  const navigation = useNavigation<BottomTabNavigationProp<ListeOnglets>>();
  const maintenant = useDateDuJour();
  const [contenu, setContenu] = useState<Contenu | null>(null);
  const { mot, coachEcrit, ecrire } = useMotDuSoir(date);
  // Change quand la montre envoie du nouveau, et ça relance la lecture
  const { recu } = useSante();

  const recharger = useCallback(async () => {
    const [resume] = await lireJours(db, date, date);
    const plan = await trouverPlan(db, date);
    const objectif = plan ? await lireObjectif(db, plan) : { kcal: 0, proteines: 0 };
    const seances = await lireSeancesFinies(db, date, date);

    setContenu({
      resume,
      objectif,
      prevu: plan?.days.find((j) => j.weekday === jourDeLaSemaine(date)) ?? null,
      seances,
      journee: await lireJournee(db, date),
      enCours: await trouverSeanceEnCours(db),
    });
  }, [db, date]);

  useFocusEffect(
    useCallback(() => {
      recharger();
    }, [recharger, recu])
  );

  const ecart = joursEntre(date, maintenant);
  const passe = ecart > 0;

  // L'écran d'abord, la base ensuite. Dans l'autre sens, les chiffres tapés vite disparaissent.
  async function changerSuivi(champ: keyof Journee, valeur: number | null) {
    setContenu((avant) => avant && { ...avant, journee: { ...avant.journee, [champ]: valeur } });
    await modifierJournee(db, date, champ, valeur);
    const [resume] = await lireJours(db, date, date);
    setContenu((avant) => avant && { ...avant, resume });
  }

  async function apresCheckIn() {
    // Enregistrer un formulaire vide ne compte pas. Je le sais, j'ai essayé.
    const fait = (await lireDatesDesCheckIns(db, date, date)).length > 0;
    if (passe && fait && contenu && !contenu.resume.checkIn) {
      await compterUnDePlus(db, 'rattrapages');
    }
    await recharger();
    await ecrire();
  }

  async function rattraperLaSeance(prevu: JourPrevu) {
    await commencerSeance(db, date, prevu);
    navigation.navigate('Seance');
  }

  async function corrigerLaSeance(seance: Seance) {
    await rouvrirSeance(db, seance.id);
    navigation.navigate('Seance');
  }

  function blocSeance({ prevu, seances, enCours }: Contenu) {
    const derniere = seances[seances.length - 1];
    if (enCours) {
      // Une seule séance ouverte à la fois, donc celle-là passe avant le reste
      return (
        <Carte titre="Séance pas terminée" icone="dumbbell">
          <Text style={textes.courant}>
            {enCours.nom}, {ecrireDate(enCours.date).toLowerCase()}. Termine-la avant de toucher aux
            autres.
          </Text>
          <GrosBouton
            texte="Aller à la séance"
            icone="play"
            style="gris"
            onPress={() => navigation.navigate('Seance')}
          />
        </Carte>
      );
    }
    if (derniere) {
      return (
        <GrosBouton
          texte="Corriger la séance"
          icone="pencil"
          style="gris"
          onPress={() => corrigerLaSeance(derniere)}
        />
      );
    }
    if (passe && prevu && !estUnJourDeRepos(prevu)) {
      return <Tribunal date={date} onRattraper={() => rattraperLaSeance(prevu)} />;
    }
    return null;
  }

  function contenuDuJour(tout: Contenu) {
    if (ecart < 0) {
      return (
        <>
          {tout.prevu && !estUnJourDeRepos(tout.prevu) ? (
            <CarteJour jour={tout.prevu} cestAujourdhui={false} fait={false} ouvert />
          ) : (
            <Carte titre="Repos" icone="weather-night" />
          )}
          <Text style={textes.discret}>
            Pas encore arrivé. L'app note le passé, pour l'avenir il faudra voir avec une voyante.
          </Text>
        </>
      );
    }

    return (
      <>
        <CarteCheckIn date={date} enRetard={passe} onEnregistre={apresCheckIn} />
        <BilanDuJour jour={tout.resume} seances={tout.seances} objectif={tout.objectif} />
        <CarteSante date={date} />
        {blocSeance(tout)}
        {mot && <CarteMotDuSoir mot={mot} enAttente={coachEcrit} />}
        <GrosBouton
          texte="Noter un repas ce jour-là"
          icone="food-drumstick"
          style="gris"
          onPress={() => navigation.navigate('Bouffe', { date })}
        />
        <Text style={[textes.etiquette, { marginTop: 24, marginBottom: 8 }]}>À compléter</Text>
        <SuiviDuJour journee={tout.journee} onChange={changerSuivi} />
        <CartePoids date={date} />
      </>
    );
  }

  return (
    <Ecran
      titre={ecrireDate(date)}
      surTitre={ecrireIlYA(ecart)}
      raccourcis={[
        {
          nom: 'Jour d’avant',
          icone: 'chevron-left',
          onPress: () => onChanger(ajouterJours(date, -1)),
        },
        {
          nom: 'Jour d’après',
          icone: 'chevron-right',
          onPress: () => onChanger(ajouterJours(date, 1)),
        },
      ]}
    >
      {contenu && contenuDuJour(contenu)}
      <GrosBouton texte="Retour" icone="chevron-left" style="texte" onPress={onFini} />
    </Ecran>
  );
}
