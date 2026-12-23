import { useKeepAwake } from 'expo-keep-awake';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Journee, JOURNEE_VIDE, lireJournee, modifierJournee } from '../../data/journees';
import { oublierFinDuRepos, prevenirFinDuRepos } from '../../data/notifications';
import { remplacerDansLePlan, trouverDerniereFois } from '../../data/plans';
import {
  commenterExercice,
  enregistrerSerie,
  ExerciceDeSeance,
  FinDeSeance,
  remplacerExercice,
  repousserExercice,
  Seance,
  supprimerSeance,
  terminerSeance,
  trouverDernierCommentaire,
  trouverDouleurPrecedente,
  trouverFantome,
} from '../../data/seances';
import { chargeSuivante, DerniereFois } from '../../domain/adaptatif';
import { ExoDuCatalogue } from '../../domain/catalogue';
import { ecrireDate } from '../../domain/dates';
import { Finition } from '../../domain/formats';
import { Serie } from '../../domain/progression';
import { ecrireKg, resumerFinition } from '../../domain/textes';
import { BarreBlocs } from '../composants/BarreBlocs';
import { BoutonDanger } from '../composants/BoutonDanger';
import { Carte } from '../composants/Carte';
import { CarteExercice } from '../composants/CarteExercice';
import { CaseACocher } from '../composants/CaseACocher';
import { DuelFantome } from '../composants/DuelFantome';
import { Ecran } from '../composants/Ecran';
import { FormulaireFin } from '../composants/FormulaireFin';
import { Icone } from '../composants/Icone';
import { Minuteur } from '../composants/Minuteur';
import { couleurs, polices, textes } from '../theme';

type Passe = { derniere: DerniereFois | null; commentaire: string };

type Props = {
  seance: Seance;
  finitions: Finition[];
  // Prévient l'écran du dessus que la base a changé
  onChange: () => Promise<void>;
  onTerminee: (seanceId: number) => Promise<void>;
};

export function SeanceEnCours({ seance, finitions, onChange, onTerminee }: Props) {
  // Garde l'écran allumé, sinon le téléphone s'endort pendant le repos. Moi aussi d'ailleurs.
  useKeepAwake();

  const db = useSQLiteContext();
  const [journee, setJournee] = useState<Journee>(JOURNEE_VIDE);
  const [douleurPrecedente, setDouleurPrecedente] = useState<string | null>(null);
  // Pour chaque nom d'exercice, ce que j'ai fait et écrit la dernière fois
  const [passe, setPasse] = useState<Record<string, Passe>>({});
  const [exoChoisi, setExoChoisi] = useState<number | null>(null);
  const [repos, setRepos] = useState<{ fin: number; duree: number } | null>(null);
  const [record, setRecord] = useState<string | null>(null);
  const [fantome, setFantome] = useState<Seance | null>(null);

  useEffect(() => {
    lireJournee(db, seance.date).then(setJournee);
    trouverDouleurPrecedente(db, seance.id).then(setDouleurPrecedente);
  }, [db, seance.date, seance.id]);

  async function chercherLePasse(nomExo: string): Promise<Passe> {
    return {
      derniere: await trouverDerniereFois(db, nomExo),
      commentaire: await trouverDernierCommentaire(db, nomExo, seance.id),
    };
  }

  useEffect(() => {
    async function chercherLesDernieresFois() {
      const trouve: Record<string, Passe> = {};
      for (const exo of seance.exercices) {
        trouve[exo.nom] = await chercherLePasse(exo.nom);
      }
      setPasse(trouve);
    }
    chercherLesDernieresFois();
    trouverFantome(db, seance).then(setFantome);
    // Une seule fois par séance : le passé ne change pas pendant que je transpire
  }, [db, seance.id]);

  // Change un exo. Si j'ai déjà fait le nouveau, on repart de la bonne charge.
  async function remplacer(
    exo: ExerciceDeSeance,
    nouveau: ExoDuCatalogue,
    pourToujours: boolean
  ) {
    const sonPasse = await chercherLePasse(nouveau.nom);
    const objectif = { name: nouveau.nom, sets: exo.series_visees, reps: exo.reps_visees };
    const kg = sonPasse.derniere ? chargeSuivante(objectif, sonPasse.derniere) : null;

    await remplacerExercice(db, seance.id, exo, nouveau.nom, kg);
    if (pourToujours) {
      await remplacerDansLePlan(db, seance.date, seance.nom, exo.nom, nouveau.nom);
    }
    setPasse((avant) => ({ ...avant, [nouveau.nom]: sonPasse }));
    setExoChoisi(null);
    await onChange();
  }

  // L'exo ouvert : celui que j'ai touché, sinon le premier pas fini
  const pasFinis = seance.exercices.filter((exo) => exo.series.length < exo.series_visees);
  const exoOuvert = exoChoisi ?? pasFinis[0]?.id;

  const faites = seance.exercices.reduce((total, exo) => total + exo.series.length, 0);
  const prevues = seance.exercices.reduce((total, exo) => total + exo.series_visees, 0);

  function lancerRepos(fin: number, duree: number) {
    setRepos({ fin, duree });
    prevenirFinDuRepos(fin);
  }

  function arreterRepos() {
    setRepos(null);
    oublierFinDuRepos();
  }

  function decalerRepos(secondes: number) {
    if (!repos) return;
    const fin = repos.fin + secondes * 1000;
    const reste = Math.ceil((fin - Date.now()) / 1000);

    if (reste <= 0) arreterRepos();
    else lancerRepos(fin, Math.max(repos.duree, reste));
  }

  async function validerSerie(exo: ExerciceDeSeance, serie: Serie & { numero: number }) {
    const cestUneCorrection = serie.numero <= exo.series.length;
    const cestUnRecord = await enregistrerSerie(db, exo, serie);

    setRecord(cestUnRecord ? `${exo.nom} : ${ecrireKg(serie.kg)} × ${serie.reps}` : null);

    if (!cestUneCorrection) {
      // Repos à 0 = superset : on enchaîne, pas le temps de souffler
      if (exo.repos_s > 0) lancerRepos(Date.now() + exo.repos_s * 1000, exo.repos_s);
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
    await onTerminee(seance.id);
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
      {record && (
        <View style={styles.record}>
          <Icone nom="trophy" taille={26} couleur={couleurs.fond} />
          <View style={styles.texteRecord}>
            <Text style={styles.titreRecord}>Nouveau record</Text>
            <Text style={styles.detailRecord}>{record}</Text>
          </View>
        </View>
      )}
      {repos && (
        <Minuteur
          key={repos.fin}
          fin={repos.fin}
          duree={repos.duree}
          onDecaler={decalerRepos}
          onFermer={arreterRepos}
        />
      )}
    </>
  );

  return (
    <Ecran
      titre={seance.nom}
      surTitre={ecrireDate(seance.date) + (seance.allegee ? ' · allégée' : '')}
      bas={bandeauDuBas}
    >
      {prevues > 0 && (
        <View style={styles.avancement}>
          <BarreBlocs rempli={faites / prevues} blocs={prevues} hauteur={12} />
          <Text style={[textes.etiquette, styles.compteur]}>
            {faites} / {prevues} séries
          </Text>
        </View>
      )}

      {fantome && <DuelFantome seance={seance} fantome={fantome} />}

      {seance.exercices.map((exo) => (
        <CarteExercice
          // Le nom dans la clé : un exo remplacé repart avec une carte toute propre
          key={`${exo.id}-${exo.nom}`}
          exo={exo}
          derniereFois={passe[exo.nom]?.derniere?.series ?? []}
          dernierCommentaire={passe[exo.nom]?.commentaire ?? ''}
          onCommenter={(mot) => commenterExercice(db, exo.id, mot)}
          ouvert={exo.id === exoOuvert}
          onOuvrir={() => setExoChoisi(exo.id)}
          onValider={(serie) => validerSerie(exo, serie)}
          onRemplacer={(nouveau, pourToujours) => remplacer(exo, nouveau, pourToujours)}
          onExercicePris={pasFinis.length > 1 ? () => exercicePris(exo) : undefined}
        />
      ))}

      {finitions.length > 0 && (
        <Carte titre="Pour finir" icone="run-fast">
          {finitions.map(caseFinition)}
        </Carte>
      )}

      <FormulaireFin
        depart={seance}
        douleurPrecedente={douleurPrecedente}
        toutEstFait={pasFinis.length === 0}
        onTerminer={terminer}
      />

      <BoutonDanger texte="Annuler et effacer la séance" onConfirmer={annuler} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  avancement: {
    marginTop: -6,
    marginBottom: 16,
  },
  compteur: {
    marginTop: 6,
  },
  record: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: couleurs.jauneQuiPique,
  },
  texteRecord: {
    flex: 1,
  },
  titreRecord: {
    ...textes.affiche,
    color: couleurs.fond,
    fontSize: 24,
    lineHeight: 26,
  },
  detailRecord: {
    color: couleurs.fond,
    fontFamily: polices.gras,
    fontSize: 16,
  },
});
