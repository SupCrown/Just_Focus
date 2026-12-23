import { StyleSheet, Text, View } from 'react-native';

import { Seance } from '../../data/seances';
import { Bilan } from '../../domain/bouffe';
import { JourResume, peserExo, remplissage } from '../../domain/jours';
import { faireLeBilan } from '../../domain/seance';
import { compter } from '../../domain/textes';
import { couleurs, polices, textes } from '../theme';
import { BarreBlocs } from './BarreBlocs';
import { BarreObjectif } from './BarreObjectif';
import { Carte } from './Carte';
import { ChiffresDeSeance } from './ChiffresDeSeance';

type Props = { jour: JourResume; seances: Seance[]; objectif: Bilan };

// Ce que j'ai vraiment fait ce jour-là, à ne pas confondre avec ce que je raconte
export function BilanDuJour({ jour, seances, objectif }: Props) {
  const part = remplissage(jour, objectif);

  return (
    <>
      <Carte titre="Le bilan" icone="clipboard-check-outline">
        <View style={styles.ligne}>
          <Text style={[textes.affiche, styles.part]}>{part} %</Text>
          <Text style={[textes.discret, styles.legende]}>
            de la journée remplie : séance, bouffe, eau, sommeil et check-in
          </Text>
        </View>
        <BarreBlocs rempli={part / 100} />
      </Carte>

      {seances.map((seance) => (
        <SeanceFaite key={seance.id} seance={seance} />
      ))}

      <Carte titre="Bouffe" icone="food-drumstick">
        {jour.kcal > 0 ? (
          <View style={styles.barres}>
            <BarreObjectif
              nom="Calories"
              valeur={jour.kcal}
              objectif={objectif.kcal}
              unite="kcal"
              petite
            />
            <BarreObjectif
              nom="Protéines"
              valeur={jour.proteines}
              objectif={objectif.proteines}
              unite="g"
              petite
            />
          </View>
        ) : (
          <Text style={textes.discret}>Aucun repas noté ce jour-là.</Text>
        )}
      </Carte>
    </>
  );
}

function SeanceFaite({ seance }: { seance: Seance }) {
  const series = seance.exercices.flatMap((exo) => exo.series);

  return (
    <Carte titre={seance.nom} icone="check-bold" aDroite="Terminée">
      <ChiffresDeSeance bilan={faireLeBilan(series, seance.debut, seance.fin)} />
      <View style={styles.exos}>
        {seance.exercices
          .filter((exo) => exo.series.length > 0)
          .map((exo) => (
            <View key={exo.id} style={styles.exo}>
              <View style={styles.nom}>
                <Text style={textes.courant}>{exo.nom}</Text>
                <Text style={textes.discret}>{compter(exo.series.length, 'série')}</Text>
              </View>
              <Text style={styles.poids}>{peserExo(exo.series)}</Text>
            </View>
          ))}
      </View>
    </Carte>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 4,
    marginBottom: 10,
  },
  part: {
    color: couleurs.jauneQuiPique,
    fontSize: 58,
    lineHeight: 62,
  },
  legende: {
    flex: 1,
  },
  barres: {
    marginTop: -8,
  },
  exos: {
    marginTop: 14,
  },
  exo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderTopColor: couleurs.bordure,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  nom: {
    flex: 1,
  },
  poids: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 20,
  },
});
