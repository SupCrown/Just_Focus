import { StyleSheet, Text } from 'react-native';

import { MotDuSoir } from '../../data/motsDuSoir';
import { textes } from '../theme';
import { Carte } from './Carte';

type Props = {
  mot: MotDuSoir;
  // Le coach est en train d'en écrire un meilleur
  enAttente?: boolean;
};

// Le message de fin de journée, juste après le check-in
export function CarteMotDuSoir({ mot, enAttente = false }: Props) {
  return (
    <Carte
      titre="Le mot du soir"
      icone="weather-night"
      aDroite={enAttente ? 'Le coach écrit...' : mot.auteur === 'coach' ? 'Ton coach' : undefined}
      enAvant
    >
      <Text style={[textes.courant, styles.texte]}>{mot.texte}</Text>
    </Carte>
  );
}

const styles = StyleSheet.create({
  texte: {
    marginTop: 4,
  },
});
