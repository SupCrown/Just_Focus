import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Choix } from '../composants/Choix';
import { Ecran } from '../composants/Ecran';
import { StatsArchives } from '../stats/StatsArchives';
import { StatsCorps } from '../stats/StatsCorps';
import { StatsForce } from '../stats/StatsForce';
import { StatsSemaine } from '../stats/StatsSemaine';
import { useDateDuJour } from '../useDateDuJour';
import { ExerciceEcran } from './ExerciceEcran';
import { JourEcran } from './JourEcran';

type Vue = 'semaine' | 'force' | 'corps' | 'archives';

const VUES: { valeur: Vue; nom: string }[] = [
  { valeur: 'semaine', nom: 'Semaine' },
  { valeur: 'force', nom: 'Force' },
  { valeur: 'corps', nom: 'Corps' },
  { valeur: 'archives', nom: 'Archives' },
];

// Avant, tout était sur une seule page. Il fallait défiler jusqu'à avoir mal au pouce.
// C'était ma meilleure séance d'avant-bras de la semaine.
export function HistoriqueEcran() {
  const date = useDateDuJour();
  const [vue, setVue] = useState<Vue>('semaine');
  const [exoOuvert, setExoOuvert] = useState<string | null>(null);
  const [jourOuvert, setJourOuvert] = useState<string | null>(null);

  const fermer = useCallback(() => {
    setExoOuvert(null);
    setJourOuvert(null);
  }, []);

  if (exoOuvert) return <ExerciceEcran nom={exoOuvert} onFini={fermer} />;
  if (jourOuvert) return <JourEcran depart={jourOuvert} onFini={fermer} />;

  return (
    <Ecran titre="Stats" surTitre="Les chiffres ne mentent pas">
      <View style={styles.vues}>
        <Choix options={VUES} choisi={vue} onChoisir={setVue} />
      </View>

      {vue === 'semaine' && <StatsSemaine aujourdhui={date} onOuvrir={setJourOuvert} />}
      {vue === 'force' && <StatsForce aujourdhui={date} onOuvrirExo={setExoOuvert} />}
      {vue === 'corps' && <StatsCorps aujourdhui={date} />}
      {vue === 'archives' && <StatsArchives aujourdhui={date} onOuvrir={setJourOuvert} />}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  vues: {
    marginTop: -8,
    marginBottom: 16,
  },
});
