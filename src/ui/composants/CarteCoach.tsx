import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { FileCoachProvider } from '../../data/coach/FileCoachProvider';
import { choisirFichierTexte, partagerJson } from '../../data/fichiers';
import { programmerRappels } from '../../data/notifications';
import { enregistrerPlan, trouverPlanDuMoment } from '../../data/plans';
import { oublierObjectif } from '../../data/reglages';
import { resumerPlan } from '../../domain/comparerPlans';
import { ajouterJours, aujourdhui, ecrireDateCourte, lundiDe } from '../../domain/dates';
import { CoachPlan } from '../../domain/formats';
import { compter } from '../../domain/textes';
import { textes } from '../theme';
import { Carte } from './Carte';
import { Choix } from './Choix';
import { GrosBouton } from './GrosBouton';

type Mode = 'fichier' | 'api';

type Props = {
  // Prévient l'écran du dessus qu'un nouveau plan est en place
  onNouveauPlan: () => void;
};

export function CarteCoach({ onNouveauPlan }: Props) {
  const db = useSQLiteContext();
  const coach = new FileCoachProvider(db);

  const [message, setMessage] = useState('');
  // Le plan qu'on vient de lire, en attente d'un oui ou d'un non
  const [enAttente, setEnAttente] = useState<{ nouveau: CoachPlan; actuel: CoachPlan } | null>(
    null
  );

  // Toutes les actions passent par là : si ça plante, on affiche l'erreur et rien d'autre ne casse
  async function tenter(action: () => Promise<void>) {
    setMessage('');
    try {
      await action();
    } catch (erreur) {
      setMessage(erreur instanceof Error ? erreur.message : String(erreur));
    }
  }

  async function exporter(lundi: string) {
    const semaine = await coach.exportWeek(lundi);
    await partagerJson(`export_${semaine.period.to}.json`, semaine);
    setMessage(
      `Export prêt : ${compter(semaine.workouts.length, 'séance')}, ${semaine.meals.length} repas.`
    );
  }

  async function importer() {
    setEnAttente(null);
    const texte = await choisirFichierTexte();
    if (texte === null) return;

    const nouveau = await coach.importPlan(texte);
    const actuel = await trouverPlanDuMoment(db, aujourdhui());
    if (actuel) setEnAttente({ nouveau, actuel });
  }

  async function appliquer() {
    if (!enAttente) return;
    const { nouveau, actuel } = enAttente;

    await enregistrerPlan(db, nouveau);
    // Même semaine refaite par le coach : ses objectifs passent avant les miens
    if (nouveau.weekStart === actuel.weekStart) await oublierObjectif(db);
    await programmerRappels(db);

    setEnAttente(null);
    setMessage('Nouveau plan enregistré. Courage.');
    onNouveauPlan();
  }

  function changerMode(mode: Mode) {
    setMessage(mode === 'api' ? 'Le mode API arrivera plus tard.' : '');
  }

  const lundi = lundiDe(aujourdhui());

  return (
    <Carte titre="Coach" icone="whistle">
      <Choix<Mode>
        options={[
          { valeur: 'fichier', nom: 'Fichier' },
          { valeur: 'api', nom: 'API (bientôt)' },
        ]}
        choisi="fichier"
        onChoisir={changerMode}
      />

      {enAttente ? (
        <PlanEnAttente
          {...enAttente}
          onAppliquer={() => tenter(appliquer)}
          onAnnuler={() => setEnAttente(null)}
        />
      ) : (
        <>
          <GrosBouton
            texte="Importer un plan"
            icone="file-import-outline"
            onPress={() => tenter(importer)}
          />
          <GrosBouton
            texte="Exporter cette semaine"
            icone="file-export-outline"
            style="gris"
            onPress={() => tenter(() => exporter(lundi))}
          />
          <GrosBouton
            texte="Exporter la semaine dernière"
            style="texte"
            onPress={() => tenter(() => exporter(ajouterJours(lundi, -7)))}
          />
        </>
      )}

      {message !== '' && <Text style={[textes.courant, styles.message]}>{message}</Text>}
    </Carte>
  );
}

type AttenteProps = {
  nouveau: CoachPlan;
  actuel: CoachPlan;
  onAppliquer: () => void;
  onAnnuler: () => void;
};

function PlanEnAttente({ nouveau, actuel, onAppliquer, onAnnuler }: AttenteProps) {
  const tropVieux = nouveau.weekStart < actuel.weekStart;

  return (
    <>
      <Text style={[textes.titre, styles.resume]}>{resumerPlan(nouveau, actuel)}</Text>
      <Text style={[textes.discret, styles.texte]}>{expliquer(nouveau, actuel)}</Text>
      {!tropVieux && <GrosBouton texte="Appliquer" icone="check-bold" onPress={onAppliquer} />}
      <GrosBouton texte="Annuler" style="gris" onPress={onAnnuler} />
    </>
  );
}

function expliquer(nouveau: CoachPlan, actuel: CoachPlan): string {
  if (nouveau.weekStart < actuel.weekStart) {
    return `Ce plan est plus vieux que l'actuel (semaine du ${ecrireDateCourte(actuel.weekStart)}), il ne servirait à rien.`;
  }
  if (nouveau.weekStart === actuel.weekStart) {
    return "Il remplace le plan de la même semaine. L'ancien reste archivé.";
  }
  if (nouveau.weekStart > aujourdhui()) {
    return `Il démarrera le lundi ${ecrireDateCourte(nouveau.weekStart)}. D'ici là, tu gardes l'actuel.`;
  }
  return "Il démarre tout de suite. L'ancien plan reste archivé.";
}

const styles = StyleSheet.create({
  resume: {
    marginTop: 16,
  },
  texte: {
    marginTop: 4,
  },
  message: {
    marginTop: 12,
  },
});
