import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Text } from 'react-native';

import { enregistrerMesure, lireMesures } from '../../data/mesures';
import { enSaisie, lireNombre } from '../../domain/textes';
import { textes } from '../theme';
import { CartePliable } from './CartePliable';
import { ChampTexte } from './ChampTexte';
import { GrosBouton } from './GrosBouton';

// La pesée du matin. Deux ou trois fois par semaine suffisent, pas besoin d'en faire une religion.
export function CartePoids({ date }: { date: string }) {
  const db = useSQLiteContext();
  const [poids, setPoids] = useState('');
  const [taille, setTaille] = useState('');
  const [erreur, setErreur] = useState('');
  const [ouverte, setOuverte] = useState(false);
  const [resume, setResume] = useState('');

  useEffect(() => {
    lireMesures(db, date, date).then(([mesure]) => {
      setPoids(enSaisie(mesure?.poids_kg ?? null));
      setTaille(enSaisie(mesure?.tour_de_taille_cm ?? null));
      setResume(resumer(mesure?.poids_kg ?? null, mesure?.tour_de_taille_cm ?? null));
      setOuverte(false);
    });
  }, [db, date]);

  async function enregistrer() {
    const poids_kg = lireNombre(poids);
    const tour_de_taille_cm = lireNombre(taille);

    // Entre 30 et 300 kg. En dehors, c'est une faute de frappe (j'espère).
    const poidsBizarre = poids !== '' && (poids_kg === null || poids_kg < 30 || poids_kg > 300);
    const tailleBizarre = taille !== '' && (tour_de_taille_cm === null || tour_de_taille_cm < 30);

    if (poidsBizarre || tailleBizarre) {
      setErreur('Vérifie les chiffres, il y a un truc bizarre.');
      return;
    }

    await enregistrerMesure(db, { date, poids_kg, tour_de_taille_cm });
    setErreur('');
    setResume(resumer(poids_kg, tour_de_taille_cm));
    setOuverte(false);
  }

  return (
    <CartePliable
      titre="Poids du matin"
      icone="scale-bathroom"
      resume={resume || 'Pas encore noté'}
      ouverte={ouverte}
      onBasculer={() => setOuverte(!ouverte)}
    >
      <ChampTexte nom="Poids (kg)" saisie={poids} onChange={setPoids} chiffres />
      <ChampTexte
        nom="Tour de taille (cm, une fois par semaine si tu veux)"
        saisie={taille}
        onChange={setTaille}
        chiffres
      />
      {erreur !== '' && <Text style={textes.alerte}>{erreur}</Text>}
      <GrosBouton texte="Enregistrer le poids" icone="check" onPress={enregistrer} />
    </CartePliable>
  );
}

function resumer(poids: number | null, taille: number | null): string {
  const morceaux = [
    poids !== null && `${enSaisie(poids)} kg`,
    taille !== null && `${enSaisie(taille)} cm de tour de taille`,
  ];
  return morceaux.filter(Boolean).join(' · ');
}
