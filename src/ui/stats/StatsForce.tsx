import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import {
  ExerciceConnu,
  ExoLourd,
  lireExercicesConnus,
  lireLesPlusLourds,
  lireTonnages,
  lireTonnageTotal,
  TonnageSemaine,
} from '../../data/historique';
import { comparer, prochainObjet } from '../../domain/objets';
import { ecrireKg, ecrireNombre } from '../../domain/textes';
import { BarreBlocs } from '../composants/BarreBlocs';
import { BarresTonnage } from '../composants/BarresTonnage';
import { Carte } from '../composants/Carte';
import { CarteMuscles } from '../composants/CarteMuscles';
import { GrosBouton } from '../composants/GrosBouton';
import { LigneBouton } from '../composants/LigneBouton';
import { Podium } from '../composants/Podium';
import { textes } from '../theme';

const SEMAINES = 12;
const EXOS_VISIBLES = 6;

type Props = {
  aujourdhui: string;
  onOuvrirExo: (nom: string) => void;
};

export function StatsForce({ aujourdhui, onOuvrirExo }: Props) {
  const db = useSQLiteContext();
  const [semaines, setSemaines] = useState<TonnageSemaine[]>([]);
  const [total, setTotal] = useState(0);
  const [exercices, setExercices] = useState<ExerciceConnu[]>([]);
  const [lourds, setLourds] = useState<ExoLourd[]>([]);
  const [toutVoir, setToutVoir] = useState(false);

  useFocusEffect(
    useCallback(() => {
      lireTonnages(db, aujourdhui, SEMAINES).then(setSemaines);
      lireTonnageTotal(db).then(setTotal);
      lireExercicesConnus(db).then(setExercices);
      lireLesPlusLourds(db).then(setLourds);
    }, [db, aujourdhui])
  );

  const objet = comparer(total);
  const prochain = prochainObjet(total);
  // Les plus faits d'abord : ceux que je cherche à chaque fois
  const parHabitude = exercices.slice().sort((a, b) => b.fois - a.fois);
  const visibles = toutVoir ? parHabitude : parHabitude.slice(0, EXOS_VISIBLES);

  return (
    <>
      <Carte titre="Kilos soulevés" icone="weight-kilogram" aDroite="12 semaines">
        <BarresTonnage semaines={semaines} />
      </Carte>

      <Carte titre="Depuis le début" icone="elephant">
        <Text style={[textes.affiche, styles.total]}>{ecrireNombre(total)} kg</Text>
        <Text style={textes.courant}>
          {objet ? `À peu près ${objet}.` : 'Pas encore de quoi impressionner un piano.'}
        </Text>
        {prochain && (
          <>
            <Text style={[textes.discret, styles.prochain]}>
              Prochain : {prochain.nom}, encore {ecrireNombre(prochain.manque)} kg
            </Text>
            <BarreBlocs rempli={prochain.part} hauteur={12} />
          </>
        )}
      </Carte>

      <Carte titre="Le podium" icone="trophy" aDroite="Les plus lourds">
        <Podium exercices={lourds} onOuvrir={onOuvrirExo} />
      </Carte>

      <Carte titre="Records" icone="arm-flex">
        {exercices.length === 0 && <Text style={textes.discret}>Rien avant la première séance.</Text>}
        {visibles.map((exo) => (
          <LigneBouton
            key={exo.nom}
            nom={exo.nom}
            sousNom={`Fait ${exo.fois} fois`}
            detail={`${ecrireKg(exo.kg)} × ${exo.reps}`}
            onPress={() => onOuvrirExo(exo.nom)}
          />
        ))}
        {exercices.length > EXOS_VISIBLES && (
          <GrosBouton
            texte={toutVoir ? 'Réduire' : `Voir les ${exercices.length}`}
            icone={toutVoir ? 'chevron-up' : 'chevron-down'}
            style="gris"
            onPress={() => setToutVoir(!toutVoir)}
          />
        )}
      </Carte>

      <CarteMuscles date={aujourdhui} />
    </>
  );
}

const styles = StyleSheet.create({
  total: {
    marginTop: 4,
  },
  prochain: {
    marginTop: 12,
    marginBottom: 6,
  },
});
