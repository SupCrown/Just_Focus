import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { trouverPlanDuMoment } from '../../data/plans';
import {
  commencerSeance,
  lireDatesDesSeances,
  lireSeance,
  Seance,
  trouverFantome,
  trouverSeanceEnCours,
} from '../../data/seances';
import { verifierBadges } from '../../data/succes';
import { BadgeGagne } from '../../domain/badges';
import {
  ajouterJours,
  ecrireDateCourte,
  Jour,
  jourDeLaSemaine,
  JOURS,
  lundiDe,
} from '../../domain/dates';
import { CoachPlan, JourPrevu } from '../../domain/formats';
import { CarteJour } from '../composants/CarteJour';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { useDateDuJour } from '../useDateDuJour';
import { BilanEcran } from './BilanEcran';
import { CatalogueEcran } from './CatalogueEcran';
import { SeanceEnCours } from './SeanceEnCours';

// Trois écrans en un : la séance si elle est commencée, le bilan juste après,
// et le reste du temps le programme de la semaine
export function SeanceEcran() {
  const db = useSQLiteContext();
  const date = useDateDuJour();
  const [plan, setPlan] = useState<CoachPlan | null>(null);
  const [seance, setSeance] = useState<Seance | null>(null);
  const [terminee, setTerminee] = useState<Seance | null>(null);
  const [badges, setBadges] = useState<BadgeGagne[]>([]);
  const [fantome, setFantome] = useState<Seance | null>(null);
  const [faites, setFaites] = useState<string[]>([]);
  const [voirCatalogue, setVoirCatalogue] = useState(false);
  // Le jour déplié dans la liste. Au début, aujourd'hui.
  const [jourOuvert, setJourOuvert] = useState<Jour | null>(jourDeLaSemaine(date));

  const recharger = useCallback(async () => {
    setSeance(await trouverSeanceEnCours(db));
    setPlan(await trouverPlanDuMoment(db, date));
    setFaites(await lireDatesDesSeances(db));
  }, [db, date]);

  useFocusEffect(
    useCallback(() => {
      recharger();
    }, [recharger])
  );

  const fermerBilan = useCallback(() => setTerminee(null), []);
  const fermerCatalogue = useCallback(() => setVoirCatalogue(false), []);

  async function commencer(jour: JourPrevu) {
    await commencerSeance(db, date, jour);
    await recharger();
  }

  async function montrerLeBilan(seanceId: number) {
    const finie = await lireSeance(db, seanceId);
    setTerminee(finie);
    setFantome(finie && (await trouverFantome(db, finie)));
    setBadges(await verifierBadges(db));
    await recharger();
  }

  if (seance) {
    const jour = plan?.days.find((j) => j.session === seance.nom);
    return (
      <SeanceEnCours
        key={seance.id}
        seance={seance}
        finitions={jour?.finishers ?? []}
        onChange={recharger}
        onTerminee={montrerLeBilan}
      />
    );
  }

  if (terminee) {
    return (
      <BilanEcran seance={terminee} badges={badges} fantome={fantome} onFini={fermerBilan} />
    );
  }

  if (voirCatalogue) {
    return <CatalogueEcran onFini={fermerCatalogue} />;
  }

  const lundi = lundiDe(date);

  return (
    <Ecran titre="Programme" surTitre={`Semaine du ${ecrireDateCourte(lundi)}`}>
      {plan?.days.map((jour) => (
        <CarteJour
          key={jour.weekday}
          jour={jour}
          cestAujourdhui={jour.weekday === jourDeLaSemaine(date)}
          fait={faites.includes(ajouterJours(lundi, JOURS.indexOf(jour.weekday)))}
          ouvert={jour.weekday === jourOuvert}
          onBasculer={() => setJourOuvert(jour.weekday === jourOuvert ? null : jour.weekday)}
          onCommencer={() => commencer(jour)}
        />
      ))}
      <GrosBouton
        texte="Catalogue d'exercices"
        icone="book-open-variant"
        style="gris"
        onPress={() => setVoirCatalogue(true)}
      />
    </Ecran>
  );
}
