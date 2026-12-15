import { Ecran } from '../composants/Ecran';
import { PancarteTravaux } from '../composants/PancarteTravaux';

export function BouffeEcran() {
  return (
    <Ecran titre="Bouffe">
      <PancarteTravaux texte="Bientôt ici : les repas et les aliments." />
    </Ecran>
  );
}
