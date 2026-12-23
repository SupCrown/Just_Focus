import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { queteReussie, reussirQuete } from '../../data/succes';
import { queteDuJour } from '../../domain/quetes';
import { textes } from '../theme';
import { Carte } from './Carte';
import { GrosBouton } from './GrosBouton';

type Props = {
  date: string;
  onReussie: () => void;
};

// N'apparaît que les jours de quête. Le reste du temps, elle fait la morte.
export function CarteQuete({ date, onReussie }: Props) {
  const db = useSQLiteContext();
  const [reussie, setReussie] = useState(false);
  const quete = queteDuJour(date);

  useEffect(() => {
    queteReussie(db, date).then(setReussie);
  }, [db, date]);

  if (!quete) return null;

  async function valider(cle: string) {
    await reussirQuete(db, date, cle);
    setReussie(true);
    onReussie();
  }

  return (
    <Carte
      titre={reussie ? 'Quête réussie' : 'Quête surprise'}
      icone="sword-cross"
      aDroite={reussie ? undefined : 'Jusqu’à minuit'}
      enAvant={!reussie}
    >
      <Text style={[textes.affiche, styles.titre]}>{quete.titre}</Text>
      <Text style={textes.discret}>{quete.detail}</Text>
      {!reussie && (
        <>
          <GrosBouton texte="C'est fait" icone="check-bold" onPress={() => valider(quete.cle)} />
          <Text style={[textes.discret, styles.prudence]}>
            Mal quelque part ? Passe ton tour, il y en aura une autre.
          </Text>
        </>
      )}
    </Carte>
  );
}

const styles = StyleSheet.create({
  titre: {
    fontSize: 28,
    lineHeight: 31,
    marginTop: 6,
    marginBottom: 4,
  },
  prudence: {
    marginTop: 10,
    textAlign: 'center',
  },
});
