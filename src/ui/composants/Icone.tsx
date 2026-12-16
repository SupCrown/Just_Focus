import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { ComponentProps } from 'react';

import { couleurs } from '../theme';

// La liste complète des noms : https://pictogrammers.com/library/mdi
// J'y suis entré pour chercher une haltère. J'en suis ressorti 40 minutes plus tard.
export type NomIcone = ComponentProps<typeof MaterialCommunityIcons>['name'];

type Props = {
  nom: NomIcone;
  taille?: number;
  couleur?: string;
};

export function Icone({ nom, taille = 22, couleur = couleurs.texte }: Props) {
  return <MaterialCommunityIcons name={nom} size={taille} color={couleur} />;
}
