import { Ecran } from '../composants/Ecran';
import { PancarteTravaux } from '../composants/PancarteTravaux';

export function SeanceEcran() {
  return (
    <Ecran titre="Séance">
      <PancarteTravaux texte="Bientôt ici : les exercices, les charges et le minuteur de repos." />
    </Ecran>
  );
}
