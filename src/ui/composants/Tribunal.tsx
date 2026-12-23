import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { compterExcuse, lireExcuse, plaider, retirerExcuse } from '../../data/excuses';
import { juger, Motif, MOTIFS, Verdict } from '../../domain/tribunal';
import { textes } from '../theme';
import { Carte } from './Carte';
import { Choix } from './Choix';
import { GrosBouton } from './GrosBouton';

type Props = {
  date: string;
  // "En fait je l'ai faite" : rouvre la séance à la bonne date
  onRattraper: () => void;
};

// Séance ratée ? On plaide sa cause, et le verdict tombe
export function Tribunal({ date, onRattraper }: Props) {
  const db = useSQLiteContext();
  // undefined = le greffier cherche encore le dossier
  const [motif, setMotif] = useState<Motif | null | undefined>(undefined);
  const [verdict, setVerdict] = useState<Verdict | null>(null);

  useEffect(() => {
    lireExcuse(db, date).then(setMotif);
  }, [db, date]);

  useEffect(() => {
    if (!motif) return setVerdict(null);
    compterExcuse(db, motif, date).then((deja) => setVerdict(juger(motif, date, deja)));
  }, [db, motif, date]);

  if (motif === undefined) return null;

  async function plaiderPour(choisi: Motif) {
    await plaider(db, date, choisi);
    setMotif(choisi);
  }

  async function faireAppel() {
    await retirerExcuse(db, date);
    setMotif(null);
  }

  return (
    <Carte titre="Le tribunal" icone="gavel" enAvant={!motif}>
      {verdict && motif ? (
        <>
          <Text style={textes.discret}>
            Motif : {MOTIFS.find((m) => m.valeur === motif)?.nom.toLowerCase()}
          </Text>
          <Text style={[textes.affiche, styles.decision]}>{verdict.decision}</Text>
          <Text style={textes.courant}>{verdict.texte}</Text>
          <GrosBouton texte="Faire appel" style="texte" onPress={faireAppel} />
        </>
      ) : (
        <>
          <Text style={textes.courant}>
            Une séance était prévue ce jour-là. Qu'as-tu à dire pour ta défense ?
          </Text>
          <Choix options={MOTIFS} choisi={null} onChoisir={plaiderPour} />
          <GrosBouton
            texte="Je l'ai faite, à noter"
            icone="pencil"
            style="gris"
            onPress={onRattraper}
          />
        </>
      )}
    </Carte>
  );
}

const styles = StyleSheet.create({
  decision: {
    fontSize: 38,
    lineHeight: 42,
    marginTop: 6,
  },
});
