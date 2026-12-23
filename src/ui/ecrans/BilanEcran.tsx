import { StyleSheet, Text } from 'react-native';

import { Seance } from '../../data/seances';
import { ecrireDate } from '../../domain/dates';
import { BadgeGagne } from '../../domain/badges';
import { faireLeBilan } from '../../domain/seance';
import { ecrireKg } from '../../domain/textes';
import { Carte } from '../composants/Carte';
import { ChiffresDeSeance } from '../composants/ChiffresDeSeance';
import { DuelFantome } from '../composants/DuelFantome';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { NouveauxBadges } from '../composants/NouveauxBadges';
import { textes } from '../theme';
import { useBoutonRetour } from '../useBoutonRetour';

type Props = {
  seance: Seance;
  badges: BadgeGagne[];
  fantome: Seance | null;
  onFini: () => void;
};

// L'écran d'après la séance. Le seul que je lis assis par terre.
export function BilanEcran({ seance, badges, fantome, onFini }: Props) {
  useBoutonRetour(onFini);

  const series = seance.exercices.flatMap((exo) => exo.series);
  const records = seance.exercices.flatMap((exo) =>
    exo.series.filter((s) => s.record === 1).map((s) => ({ ...s, nom: exo.nom }))
  );

  return (
    <Ecran titre="Bien joué" surTitre={`${seance.nom} · ${ecrireDate(seance.date)}`}>
      <Carte titre="La séance" icone="weight-lifter">
        <ChiffresDeSeance bilan={faireLeBilan(series, seance.debut, seance.fin)} />
      </Carte>

      {fantome && <DuelFantome seance={seance} fantome={fantome} fini />}

      {records.length > 0 && (
        <Carte titre="Records battus" icone="trophy">
          {records.map((r, i) => (
            <Text key={i} style={[textes.courant, styles.record]}>
              {r.nom} : {ecrireKg(r.kg)} × {r.reps}
            </Text>
          ))}
        </Carte>
      )}

      <NouveauxBadges gagnes={badges} />

      <GrosBouton texte="OK" icone="check-bold" onPress={onFini} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  record: {
    marginTop: 8,
  },
});
