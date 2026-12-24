import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { CheckIn, enregistrerCheckIn, lireCheckIn } from '../../data/journees';
import { ecrireQuantite, enSaisie, lireNombre } from '../../domain/textes';
import { useSante } from '../SanteProvider';
import { textes } from '../theme';
import { CartePliable } from './CartePliable';
import { ChampTexte } from './ChampTexte';
import { Choix } from './Choix';
import { GrosBouton } from './GrosBouton';

const NOTES = [1, 2, 3, 4, 5].map((n) => ({ valeur: n, nom: String(n) }));

type Props = {
  date: string;
  // Un jour déjà passé : on l'ouvre direct s'il n'est pas rempli
  enRetard?: boolean;
  onEnregistre: () => void;
};

// Le bilan du soir, en 20 secondes chrono
export function CarteCheckIn({ date, enRetard = false, onEnregistre }: Props) {
  const db = useSQLiteContext();
  const [fait, setFait] = useState<CheckIn | null>(null);
  const [ouverte, setOuverte] = useState(false);
  const { recu } = useSante();

  useEffect(() => {
    lireCheckIn(db, date).then((checkIn) => {
      setFait(checkIn);
      const vide = checkIn.energie === null && checkIn.moral === null && checkIn.note === '';
      setOuverte(enRetard && vide);
    });
  }, [db, date, enRetard]);

  // La montre vient de donner mes heures de sommeil : on les affiche, sans refermer la carte
  useEffect(() => {
    lireCheckIn(db, date).then(setFait);
  }, [db, date, recu]);

  if (!fait) return null;

  async function enregistrer(checkIn: CheckIn) {
    await enregistrerCheckIn(db, date, checkIn);
    setFait(checkIn);
    setOuverte(false);
    onEnregistre();
  }

  return (
    <CartePliable
      titre={enRetard ? 'Check-in de ce jour-là' : 'Check-in du soir'}
      icone="sleep"
      resume={resumer(fait) || 'Sommeil, énergie, moral : 20 secondes'}
      ouverte={ouverte}
      onBasculer={() => setOuverte(!ouverte)}
    >
      <Formulaire depart={fait} enRetard={enRetard} onEnregistrer={enregistrer} />
    </CartePliable>
  );
}

// "Sommeil 8 h · Énergie 3/5 · Moral 4/5", avec seulement ce qui est rempli
function resumer(c: CheckIn): string {
  const morceaux = [
    c.sommeil_h !== null && `Sommeil ${ecrireQuantite(c.sommeil_h)} h`,
    c.energie !== null && `Énergie ${c.energie}/5`,
    c.moral !== null && `Moral ${c.moral}/5`,
    c.note,
  ];
  return morceaux.filter(Boolean).join(' · ');
}

type FormulaireProps = {
  depart: CheckIn;
  enRetard: boolean;
  onEnregistrer: (checkIn: CheckIn) => void;
};

function Formulaire({ depart, enRetard, onEnregistrer }: FormulaireProps) {
  // Vide au départ, pas de "8 h" par défaut : je veux mes vraies nuits, même les nulles.
  // null = pas encore touché : si la montre arrive entre-temps, son chiffre s'affiche.
  const [saisi, setSaisi] = useState<string | null>(null);
  const sommeil = saisi ?? enSaisie(depart.sommeil_h);
  const [energie, setEnergie] = useState(depart.energie);
  const [moral, setMoral] = useState(depart.moral);
  const [note, setNote] = useState(depart.note);

  const heures = lireNombre(sommeil);
  // Plus de 24 h de sommeil par jour : un rêve, mais non
  const sommeilPossible = sommeil === '' || (heures !== null && heures <= 24);

  return (
    <>
      <ChampTexte
        nom={enRetard ? 'Sommeil de la nuit d’avant (heures)' : 'Sommeil de la nuit dernière (heures)'}
        saisie={sommeil}
        onChange={setSaisi}
        chiffres
      />
      <Text style={[textes.discret, styles.question]}>Énergie (1 = à plat, 5 = au top)</Text>
      <Choix options={NOTES} choisi={energie} onChoisir={setEnergie} />
      <Text style={[textes.discret, styles.question]}>Moral (1 = bas, 5 = au top)</Text>
      <Choix options={NOTES} choisi={moral} onChoisir={setMoral} />
      <ChampTexte nom="Un mot sur la journée (facultatif)" saisie={note} onChange={setNote} />

      {sommeilPossible ? (
        <GrosBouton
          texte="Enregistrer le check-in"
          icone="check"
          onPress={() => onEnregistrer({ sommeil_h: heures, energie, moral, note: note.trim() })}
        />
      ) : (
        <Text style={textes.alerte}>Vérifie les heures de sommeil.</Text>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  question: {
    marginTop: 14,
  },
});
