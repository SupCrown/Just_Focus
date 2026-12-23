import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Capsule, lireCapsules, scellerCapsule } from '../../data/capsules';
import { ecrireDateAvecAnnee } from '../../domain/dates';
import { textes } from '../theme';
import { CartePliable } from './CartePliable';
import { ChampTexte } from './ChampTexte';
import { Choix } from './Choix';
import { GrosBouton } from './GrosBouton';

// En jours
const DUREES = [
  { valeur: 30, nom: '1 mois' },
  { valeur: 91, nom: '3 mois' },
  { valeur: 182, nom: '6 mois' },
];

// Écrire à mon moi du futur. S'il saute encore les mollets, c'est qu'il n'a pas écouté.
export function CarteCapsule({ date }: { date: string }) {
  const db = useSQLiteContext();
  const [ouverte, setOuverte] = useState(false);
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [texte, setTexte] = useState('');
  const [jours, setJours] = useState(91);

  const recharger = useCallback(async () => setCapsules(await lireCapsules(db)), [db]);

  useFocusEffect(
    useCallback(() => {
      recharger();
    }, [recharger])
  );

  async function sceller() {
    await scellerCapsule(db, date, jours, texte.trim());
    setTexte('');
    await recharger();
  }

  const fermees = capsules.filter((c) => !c.lue);
  const lues = capsules.filter((c) => c.lue);

  return (
    <CartePliable
      titre="Capsule temporelle"
      icone="timer-sand"
      resume={
        fermees.length > 0
          ? `La prochaine s'ouvre le ${ecrireDateAvecAnnee(fermees[0].ouverture)}`
          : 'Écris-toi un message pour dans 3 mois'
      }
      ouverte={ouverte}
      onBasculer={() => setOuverte(!ouverte)}
    >
      {fermees.map((c) => (
        <Text key={c.id} style={textes.discret}>
          Scellée le {ecrireDateAvecAnnee(c.creee)}, elle s'ouvre le{' '}
          {ecrireDateAvecAnnee(c.ouverture)}. Interdit de tricher.
        </Text>
      ))}

      <ChampTexte nom="Ton message" saisie={texte} onChange={setTexte} roman />
      <Text style={[textes.etiquette, styles.question]}>À ouvrir dans</Text>
      <Choix options={DUREES} choisi={jours} onChoisir={setJours} />
      {texte.trim() !== '' && (
        <GrosBouton texte="Sceller la capsule" icone="lock" onPress={sceller} />
      )}
      <Text style={[textes.discret, styles.question]}>
        Elle s'ouvrira toute seule sur l'écran Aujourd'hui, avec le chemin parcouru entre-temps.
      </Text>

      {lues.map((c) => (
        <View key={c.id} style={styles.question}>
          <Text style={textes.etiquette}>Écrite le {ecrireDateAvecAnnee(c.creee)}</Text>
          <Text style={textes.courant}>{c.texte}</Text>
        </View>
      ))}
    </CartePliable>
  );
}

const styles = StyleSheet.create({
  question: {
    marginTop: 14,
  },
});
