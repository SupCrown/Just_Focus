import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { CheckIn, enregistrerCheckIn, lireCheckIn } from '../../data/journees';
import { ecrireQuantite, enSaisie, lireNombre } from '../../domain/textes';
import { couleurs } from '../theme';
import { Carte } from './Carte';
import { ChampTexte } from './ChampTexte';
import { Choix } from './Choix';
import { GrosBouton } from './GrosBouton';

const NOTES = [1, 2, 3, 4, 5].map((n) => ({ valeur: n, nom: String(n) }));

// Le bilan du soir, en 20 secondes chrono
export function CarteCheckIn({ date }: { date: string }) {
  const db = useSQLiteContext();
  const [fait, setFait] = useState<CheckIn | null>(null);
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => {
    lireCheckIn(db, date).then(setFait);
    setOuvert(false);
  }, [db, date]);

  if (!fait) return null;

  async function enregistrer(checkIn: CheckIn) {
    await enregistrerCheckIn(db, date, checkIn);
    setFait(checkIn);
    setOuvert(false);
  }

  if (ouvert) {
    return <Formulaire depart={fait} onEnregistrer={enregistrer} />;
  }

  const resume = resumer(fait);

  return (
    <Carte titre="Check-in du soir">
      {resume !== '' && <Text style={styles.texte}>{resume}</Text>}
      <GrosBouton
        texte={resume === '' ? 'Faire le check-in' : 'Modifier'}
        discret
        onPress={() => setOuvert(true)}
      />
    </Carte>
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

type FormulaireProps = { depart: CheckIn; onEnregistrer: (checkIn: CheckIn) => void };

function Formulaire({ depart, onEnregistrer }: FormulaireProps) {
  // Vide au départ, pas de "8 h" par défaut : je veux mes vraies nuits, même les nulles
  const [sommeil, setSommeil] = useState(enSaisie(depart.sommeil_h));
  const [energie, setEnergie] = useState(depart.energie);
  const [moral, setMoral] = useState(depart.moral);
  const [note, setNote] = useState(depart.note);

  const heures = lireNombre(sommeil);
  // Plus de 24 h de sommeil par jour : un rêve, mais non
  const sommeilPossible = sommeil === '' || (heures !== null && heures <= 24);

  return (
    <Carte titre="Check-in du soir" enAvant>
      <ChampTexte
        nom="Sommeil de la nuit dernière (heures)"
        saisie={sommeil}
        onChange={setSommeil}
        chiffres
      />
      <Text style={styles.texte}>Énergie (1 = à plat, 5 = au top)</Text>
      <Choix options={NOTES} choisi={energie} onChoisir={setEnergie} />
      <Text style={styles.texte}>Moral (1 = bas, 5 = au top)</Text>
      <Choix options={NOTES} choisi={moral} onChoisir={setMoral} />
      <ChampTexte nom="Un mot sur la journée (facultatif)" saisie={note} onChange={setNote} />

      {sommeilPossible ? (
        <GrosBouton
          texte="Enregistrer le check-in"
          onPress={() => onEnregistrer({ sommeil_h: heures, energie, moral, note: note.trim() })}
        />
      ) : (
        <Text style={styles.texte}>Vérifie les heures de sommeil.</Text>
      )}
    </Carte>
  );
}

const styles = StyleSheet.create({
  texte: {
    color: couleurs.texte,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 12,
  },
});
