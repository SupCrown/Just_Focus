import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { enregistrerMesure, lireMesures } from '../../data/mesures';
import { enSaisie, lireNombre } from '../../domain/textes';
import { couleurs } from '../theme';
import { Carte } from './Carte';
import { ChampTexte } from './ChampTexte';
import { GrosBouton } from './GrosBouton';

// La pesée du matin. Deux ou trois fois par semaine suffisent, pas besoin d'en faire une religion.
export function CartePoids({ date }: { date: string }) {
  const db = useSQLiteContext();
  const [poids, setPoids] = useState('');
  const [taille, setTaille] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    lireMesures(db, date, date).then(([mesure]) => {
      setPoids(enSaisie(mesure?.poids_kg ?? null));
      setTaille(enSaisie(mesure?.tour_de_taille_cm ?? null));
      setMessage('');
    });
  }, [db, date]);

  async function enregistrer() {
    const poids_kg = lireNombre(poids);
    const tour_de_taille_cm = lireNombre(taille);

    // Entre 30 et 300 kg. En dehors, c'est une faute de frappe (j'espère).
    const poidsBizarre = poids !== '' && (poids_kg === null || poids_kg < 30 || poids_kg > 300);
    const tailleBizarre = taille !== '' && (tour_de_taille_cm === null || tour_de_taille_cm < 30);

    if (poidsBizarre || tailleBizarre) {
      setMessage('Vérifie les chiffres, il y a un truc bizarre.');
      return;
    }

    await enregistrerMesure(db, { date, poids_kg, tour_de_taille_cm });
    setMessage('Enregistré.');
  }

  function modifier(setChamp: (saisie: string) => void) {
    return (saisie: string) => {
      setChamp(saisie);
      setMessage('');
    };
  }

  return (
    <Carte titre="Poids du matin">
      <ChampTexte nom="Poids (kg)" saisie={poids} onChange={modifier(setPoids)} chiffres />
      <ChampTexte
        nom="Tour de taille (cm, une fois par semaine si tu veux)"
        saisie={taille}
        onChange={modifier(setTaille)}
        chiffres
      />
      {message !== '' && <Text style={styles.message}>{message}</Text>}
      <GrosBouton texte="Enregistrer le poids" discret onPress={enregistrer} />
    </Carte>
  );
}

const styles = StyleSheet.create({
  message: {
    color: couleurs.texte,
    fontSize: 15,
    marginTop: 12,
  },
});
