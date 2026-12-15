import { Ecran } from '../composants/Ecran';
import { PancarteTravaux } from '../composants/PancarteTravaux';

export function HistoriqueEcran() {
  return (
    <Ecran titre="Historique">
      <PancarteTravaux texte="Bientôt ici : les anciennes séances, le poids et les courbes." />
    </Ecran>
  );
}
