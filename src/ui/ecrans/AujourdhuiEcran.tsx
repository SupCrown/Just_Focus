import { Ecran } from '../composants/Ecran';
import { PancarteTravaux } from '../composants/PancarteTravaux';

export function AujourdhuiEcran() {
  return (
    <Ecran titre="Aujourd'hui">
      <PancarteTravaux texte="Bientôt ici : la séance du jour, les calories et les petits suivis." />
    </Ecran>
  );
}
