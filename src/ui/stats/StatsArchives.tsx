import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Text } from 'react-native';

import { lireDernieresSeances, SeanceResumee } from '../../data/historique';
import { ecrireDate } from '../../domain/dates';
import { compter } from '../../domain/textes';
import { Calendrier } from '../composants/Calendrier';
import { Carte } from '../composants/Carte';
import { CarteCapsule } from '../composants/CarteCapsule';
import { CarteCasier } from '../composants/CarteCasier';
import { LigneBouton } from '../composants/LigneBouton';
import { textes } from '../theme';

type Props = {
  aujourdhui: string;
  onOuvrir: (date: string) => void;
};

// Le grenier : tout ce qui est vieux, mais qu'on ne jette pas
export function StatsArchives({ aujourdhui, onOuvrir }: Props) {
  const db = useSQLiteContext();
  const [seances, setSeances] = useState<SeanceResumee[]>([]);

  useFocusEffect(
    useCallback(() => {
      lireDernieresSeances(db, 10).then(setSeances);
    }, [db])
  );

  return (
    <>
      <Calendrier aujourdhui={aujourdhui} onOuvrir={onOuvrir} />

      <Carte titre="Dernières séances" icone="history">
        {seances.length === 0 && <Text style={textes.discret}>Aucune pour l'instant.</Text>}
        {seances.map((seance) => (
          <LigneBouton
            key={seance.id}
            nom={seance.nom}
            sousNom={raconter(seance)}
            detail={compter(seance.series, 'série')}
            onPress={() => onOuvrir(seance.date)}
          />
        ))}
      </Carte>

      <CarteCasier />
      <CarteCapsule date={aujourdhui} />
    </>
  );
}

function raconter(seance: SeanceResumee): string {
  const morceaux = [
    ecrireDate(seance.date),
    seance.douleur === 1 && `douleur : ${seance.douleur_zone}`,
    seance.ressenti,
  ];
  return morceaux.filter(Boolean).join(' · ');
}
