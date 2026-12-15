import { Ecran } from '../composants/Ecran';
import { PancarteTravaux } from '../composants/PancarteTravaux';

export function ReglagesEcran() {
  return (
    <Ecran titre="Réglages">
      <PancarteTravaux texte="Bientôt ici : les objectifs, les rappels et les fichiers." />
    </Ecran>
  );
}
