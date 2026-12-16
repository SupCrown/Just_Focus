import { useState } from 'react';

import { GrosBouton } from './GrosBouton';

type Props = {
  texte: string;
  onConfirmer: () => void;
};

// Premier appui : on demande. Deuxième appui : tant pis, tu l'auras voulu.
export function BoutonDanger({ texte, onConfirmer }: Props) {
  const [vraimentSur, setVraimentSur] = useState(false);

  return (
    <GrosBouton
      texte={vraimentSur ? 'Sûr ? Appuie encore' : texte}
      icone={vraimentSur ? 'alert' : 'trash-can-outline'}
      style={vraimentSur ? 'gris' : 'texte'}
      onPress={() => (vraimentSur ? onConfirmer() : setVraimentSur(true))}
    />
  );
}
