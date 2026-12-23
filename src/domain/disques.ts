import { trouverExo } from './catalogue';

const BARRE = 20;
// Pas de 25 kg : dans ma salle ils sont toujours pris, ou alors ils n'existent pas
const DISQUES = [20, 15, 10, 5, 2.5, 1.25];
const EXOS_A_LA_BARRE = ['squat', 'développé couché', 'hip thrust', 'soulevé de terre'];

export function seFaitALaBarre(nomExo: string): boolean {
  const exo = trouverExo(nomExo);
  // La barre EZ et la barre hexagonale ne pèsent pas 20 kg, donc le calcul serait faux
  if (exo) return exo.materiel === 'barre' && !/ez|hexagonale/i.test(exo.nom);

  return EXOS_A_LA_BARRE.some((exo) => nomExo.toLowerCase().includes(exo));
}

// Les disques à mettre de CHAQUE côté. null = impossible avec les disques de la salle.
// Fini de faire des divisions par deux entre deux séries, mon cerveau est déjà en dette d'oxygène.
export function disquesParCote(kg: number): number[] | null {
  let reste = (kg - BARRE) / 2;
  if (reste < 0) return null;

  const pile: number[] = [];
  for (const disque of DISQUES) {
    while (reste >= disque) {
      pile.push(disque);
      reste -= disque;
    }
  }

  return reste === 0 ? pile : null;
}
