import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { lireCheckIn } from '../../data/journees';
import { trouverDerniereDouleur } from '../../data/seances';
import { alleger, conseilDeForme, raccourcir } from '../../domain/adapter';
import { ajouterJours } from '../../domain/dates';
import { JourPrevu } from '../../domain/formats';
import { compterSeries, estimerMinutes } from '../../domain/seance';
import { compter, resumerExercice } from '../../domain/textes';
import { useSante } from '../SanteProvider';
import { textes } from '../theme';
import { AfficheSeance } from './AfficheSeance';
import { CartePliable } from './CartePliable';
import { Choix } from './Choix';

// 0 = j'ai tout mon temps, donc jamais
const TEMPS = [
  { valeur: 0, nom: 'Tout' },
  { valeur: 45, nom: '45 min' },
  { valeur: 30, nom: '30 min' },
  { valeur: 20, nom: '20 min' },
];

const FORMES = [
  { valeur: 'bien', nom: 'Ça va' },
  { valeur: 'a plat', nom: 'Je suis à plat' },
];

type Props = {
  date: string;
  jour: JourPrevu;
  onCommencer: (jour: JourPrevu, allegee: boolean) => void;
};

// La séance du jour, avec de quoi l'adapter si je manque de temps ou de sommeil
export function SeanceDuJour({ date, jour, onCommencer }: Props) {
  const db = useSQLiteContext();
  const [ouvert, setOuvert] = useState(false);
  const [temps, setTemps] = useState(0);
  const [forme, setForme] = useState('bien');
  const [conseil, setConseil] = useState('');
  const { recu } = useSante();

  useEffect(() => {
    async function prendreDesNouvelles() {
      // Le check-in se fait le soir : le matin, le dernier connu est celui d'hier.
      // Le sommeil, lui, arrive de la montre dès le réveil. Donc chacun son tour.
      const duJour = await lireCheckIn(db, date);
      const hier = await lireCheckIn(db, ajouterJours(date, -1));
      const sommeil = duJour.sommeil_h ?? hier.sommeil_h;
      const energie = duJour.energie ?? hier.energie;
      setConseil(conseilDeForme(sommeil, energie, await trouverDerniereDouleur(db)));
    }
    prendreDesNouvelles();
  }, [db, date, recu]);

  const allegee = forme === 'a plat';
  const enForme = allegee ? alleger(jour) : jour;
  const seance = temps > 0 ? raccourcir(enForme, temps) : enForme;
  const adaptee = seance !== jour;

  const details = [
    compter(seance.exercises.length, 'exo'),
    compter(compterSeries(seance), 'série'),
    `~${estimerMinutes(seance)} min`,
  ];

  return (
    <>
      <AfficheSeance
        etiquette={adaptee ? 'Séance adaptée' : 'Séance du jour'}
        nom={jour.session}
        details={details.join(' · ')}
        bouton="Commencer la séance"
        icone="play"
        onPress={() => onCommencer(seance, allegee)}
      />

      <CartePliable
        titre="Adapter la séance"
        icone="tune-variant"
        resume={conseil || 'Pas le temps ? Pas la forme ?'}
        ouverte={ouvert}
        onBasculer={() => setOuvert(!ouvert)}
      >
        {conseil !== '' && <Text style={textes.discret}>{conseil}</Text>}

        <Text style={[textes.etiquette, styles.question]}>Tu as combien de temps ?</Text>
        <Choix options={TEMPS} choisi={temps} onChoisir={setTemps} />

        <Text style={[textes.etiquette, styles.question]}>Et la forme ?</Text>
        <Choix options={FORMES} choisi={forme} onChoisir={setForme} />

        {adaptee && (
          <>
            <Text style={[textes.etiquette, styles.question]}>Ce qui reste</Text>
            {seance.exercises.map((exo, i) => (
              <Text key={i} style={textes.courant}>
                {exo.name} · {resumerExercice(exo)}
              </Text>
            ))}
          </>
        )}
        {allegee && (
          <Text style={[textes.discret, styles.question]}>
            Une série et 10 % de moins par exo. Tes prochaines charges ne baisseront pas pour ça.
          </Text>
        )}
      </CartePliable>
    </>
  );
}

const styles = StyleSheet.create({
  question: {
    marginTop: 14,
  },
});
