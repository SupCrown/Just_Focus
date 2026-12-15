import { useKeepAwake } from 'expo-keep-awake';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Journee, JOURNEE_VIDE, lireJournee, modifierJournee } from '../../data/journees';
import { oublierFinDuRepos, prevenirFinDuRepos } from '../../data/notifications';
import {
  enregistrerSerie,
  ExerciceDeSeance,
  FinDeSeance,
  repousserExercice,
  Seance,
  SerieFaite,
  supprimerSeance,
  terminerSeance,
  trouverDouleurPrecedente,
} from '../../data/seances';
import { ecrireDate } from '../../domain/dates';
import { Finition } from '../../domain/formats';
import { ecrireKg, resumerFinition } from '../../domain/textes';
import { BoutonDanger } from '../composants/BoutonDanger';
import { Carte } from '../composants/Carte';
import { CarteExercice } from '../composants/CarteExercice';
import { CaseACocher } from '../composants/CaseACocher';
import { Ecran } from '../composants/Ecran';
import { FormulaireFin } from '../composants/FormulaireFin';
import { Minuteur } from '../composants/Minuteur';
import { couleurs, polices, tailles } from '../theme';

type Props = {
  seance: Seance;
  finitions: Finition[];
  // Prévient l'écran du dessus que la base a changé
  onChange: () => Promise<void>;
};

export function SeanceEnCours({ seance, finitions, onChange }: Props) {
  // Garde l'écran allumé, sinon le téléphone s'endort pendant le repos. Moi aussi d'ailleurs.
  useKeepAwake();

  const db = useSQLiteContext();
  const [journee, setJournee] = useState<Journee>(JOURNEE_VIDE);
  const [douleurPrecedente, setDouleurPrecedente] = useState<string | null>(null);
  const [exoChoisi, setExoChoisi] = useState<number | null>(null);
  const [finDuRepos, setFinDuRepos] = useState<number | null>(null);
  const [record, setRecord] = useState<string | null>(null);

  useEffect(() => {
    lireJournee(db, seance.date).then(setJournee);
    trouverDouleurPrecedente(db, seance.id).then(setDouleurPrecedente);
  }, [db, seance.date, seance.id]);

  // L'exo ouvert : celui que j'ai touché, sinon le premier pas fini
  const pasFinis = seance.exercices.filter((exo) => exo.series.length < exo.series_visees);
  const exoOuvert = exoChoisi ?? pasFinis[0]?.id;

  function lancerRepos(secondes: number) {
    const fin = Date.now() + secondes * 1000;
    setFinDuRepos(fin);
    prevenirFinDuRepos(fin);
  }

  function arreterRepos() {
    setFinDuRepos(null);
    oublierFinDuRepos();
  }

  async function validerSerie(exo: ExerciceDeSeance, serie: SerieFaite) {
    const cestUneCorrection = serie.numero <= exo.series.length;
    const cestUnRecord = await enregistrerSerie(db, exo, serie);

    setRecord(cestUnRecord ? `${exo.nom} : ${ecrireKg(serie.kg)} × ${serie.reps}` : null);

    if (!cestUneCorrection) {
      // Repos à 0 = superset : on enchaîne, pas le temps de souffler
      if (exo.repos_s > 0) lancerRepos(exo.repos_s);
      else arreterRepos();

      // Dernière série faite : on laisse l'app ouvrir l'exo suivant
      if (serie.numero >= exo.series_visees) setExoChoisi(null);
    }

    await onChange();
  }

  async function exercicePris(exo: ExerciceDeSeance) {
    await repousserExercice(db, seance.id, exo.id);
    setExoChoisi(null);
    await onChange();
  }

  async function terminer(fin: FinDeSeance) {
    arreterRepos();
    await terminerSeance(db, seance.id, fin);
    await onChange();
  }

  async function annuler() {
    arreterRepos();
    await supprimerSeance(db, seance.id);
    await onChange();
  }

  function changerJournee(champ: keyof Journee, valeur: number | null) {
    setJournee((avant) => ({ ...avant, [champ]: valeur }));
    modifierJournee(db, seance.date, champ, valeur);
  }

  function caseFinition(supplice: Finition, i: number) {
    const texte = `${supplice.name} · ${resumerFinition(supplice)}`;

    // En minutes c'est du cardio, en secondes c'est du gainage
    if (supplice.durationMin) {
      const minutes = supplice.durationMin;
      const fait = journee.cardio_min !== null && journee.cardio_min > 0;
      return (
        <CaseACocher
          key={i}
          texte={texte}
          cochee={fait}
          onPress={() => changerJournee('cardio_min', fait ? null : minutes)}
        />
      );
    }

    const fait = journee.gainage === 1;
    return (
      <CaseACocher
        key={i}
        texte={texte}
        cochee={fait}
        onPress={() => changerJournee('gainage', fait ? 0 : 1)}
      />
    );
  }

  const bandeauDuBas = (
    <>
      {record && <Text style={styles.record}>{`Nouveau record\n${record}`}</Text>}
      {finDuRepos && (
        <Minuteur key={finDuRepos} fin={finDuRepos} onFermer={arreterRepos} />
      )}
    </>
  );

  return (
    <Ecran titre={seance.nom} sousTitre={ecrireDate(seance.date)} bas={bandeauDuBas}>
      {seance.exercices.map((exo) => (
        <CarteExercice
          key={exo.id}
          exo={exo}
          ouvert={exo.id === exoOuvert}
          onOuvrir={() => setExoChoisi(exo.id)}
          onValider={(serie) => validerSerie(exo, serie)}
          onExercicePris={pasFinis.length > 1 ? () => exercicePris(exo) : undefined}
        />
      ))}

      {finitions.length > 0 && <Carte titre="Pour finir">{finitions.map(caseFinition)}</Carte>}

      <FormulaireFin depart={seance} douleurPrecedente={douleurPrecedente} onTerminer={terminer} />

      <BoutonDanger texte="Annuler et effacer la séance" onConfirmer={annuler} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  record: {
    color: couleurs.fond,
    backgroundColor: couleurs.jauneQuiPique,
    fontFamily: polices.titre,
    fontSize: 20,
    textTransform: 'uppercase',
    textAlign: 'center',
    padding: tailles.marge / 2,
  },
});
