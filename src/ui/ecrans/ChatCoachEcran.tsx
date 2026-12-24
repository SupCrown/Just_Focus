import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ApiCoachProvider, expliquerErreur } from '../../data/coach/ApiCoachProvider';
import { photographier } from '../../data/coach/changements';
import {
  ajouterMessage,
  annulerChangements,
  lireDiscussion,
  reveillerLeCoach,
} from '../../data/coach/discussion';
import { compterUnDePlus } from '../../data/succes';
import { MessageCoach } from '../../domain/coach';
import { ecrireDateCourte, lundiDe } from '../../domain/dates';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { Icone } from '../composants/Icone';
import { couleurs, polices, tailles, textes } from '../theme';
import { useBoutonRetour } from '../useBoutonRetour';
import { ReglagesCoachEcran } from './ReglagesCoachEcran';

const IDEES = [
  'Comment s’est passée ma semaine ?',
  'Mes séances sont trop longues, tu peux les raccourcir ?',
  'Je stagne au développé couché, on fait quoi ?',
];

type Props = {
  date: string;
  onFini: () => void;
};

// La discussion avec le coach. Elle s'efface chaque lundi, comme mes bonnes résolutions.
export function ChatCoachEcran({ date, onFini }: Props) {
  const db = useSQLiteContext();
  // undefined = on n'a pas encore regardé s'il est branché
  const [coach, setCoach] = useState<ApiCoachProvider | null | undefined>(undefined);
  const [messages, setMessages] = useState<MessageCoach[]>([]);
  const [question, setQuestion] = useState('');
  const [enCours, setEnCours] = useState('');
  const [erreur, setErreur] = useState('');
  const [regler, setRegler] = useState(false);

  useBoutonRetour(onFini);

  const recharger = useCallback(async () => {
    setMessages(await lireDiscussion(db, date));
  }, [db, date]);

  // Relancé en revenant des réglages : la clé ou le modèle ont pu changer
  useEffect(() => {
    if (regler) return;
    reveillerLeCoach(db).then(setCoach);
    recharger();
  }, [db, recharger, regler]);

  async function demander(texte: string) {
    const propre = texte.trim();
    if (!coach || propre === '' || enCours !== '') return;

    setQuestion('');
    setErreur('');
    setEnCours(propre);
    try {
      const avant = await photographier(db, date);
      const reponse = await coach.discuter(date, messages, propre);
      // On n'enregistre qu'après la réponse : une question sans réponse resterait bloquée là
      await ajouterMessage(db, date, { role: 'moi', texte: propre });
      await ajouterMessage(db, date, { role: 'coach', ...reponse, avant });
      await compterUnDePlus(db, 'coach');
      await recharger();
    } catch (souci) {
      setErreur(expliquerErreur(souci));
      // On rend le texte, pour ne pas avoir à le retaper avec les pouces
      setQuestion(propre);
    } finally {
      setEnCours('');
    }
  }

  async function annuler(id: number) {
    await annulerChangements(db, id);
    await recharger();
  }

  if (regler) return <ReglagesCoachEcran onFini={() => setRegler(false)} />;
  if (coach === undefined) return <Ecran titre="Coach">{null}</Ecran>;

  if (coach === null) {
    return (
      <Ecran titre="Coach" surTitre="Pas encore branché">
        <Text style={textes.courant}>
          Avec une clé API (OpenRouter ou Anthropic), un coach IA écrit ton mot du soir, répond à tes questions et peut
          adapter ton programme.
        </Text>
        <Text style={[textes.discret, styles.aide]}>
          Sans clé, l'app marche pareil avec ses messages écrits d'avance.
        </Text>
        <GrosBouton
          texte="Brancher le coach"
          icone="key-variant"
          onPress={() => setRegler(true)}
        />
        <GrosBouton texte="Retour" icone="chevron-left" style="gris" onPress={onFini} />
      </Ecran>
    );
  }

  // On annule du plus récent au plus ancien, comme une pile d'assiettes
  const dernierChangement = messages.filter((m) => m.changements !== '' && !m.annule).at(-1);

  const barreDeSaisie = (
    <View style={styles.saisie}>
      <TextInput
        accessibilityLabel="Ton message"
        style={styles.champ}
        multiline
        placeholder="Écris au coach"
        placeholderTextColor={couleurs.texteDiscret}
        selectionColor={couleurs.jauneQuiPique}
        value={question}
        onChangeText={setQuestion}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Envoyer"
        style={({ pressed }) => [styles.envoyer, pressed && styles.appuye]}
        onPress={() => demander(question)}
      >
        <Icone nom="send" couleur={couleurs.fond} />
      </Pressable>
    </View>
  );

  return (
    <Ecran
      titre="Coach"
      surTitre={`Semaine du ${ecrireDateCourte(lundiDe(date))}`}
      raccourcis={[{ nom: 'Régler le coach', icone: 'cog', onPress: () => setRegler(true) }]}
      bas={barreDeSaisie}
      suivreLeBas
    >
      {messages.length === 0 && enCours === '' && (
        <>
          <Text style={[textes.discret, styles.aide]}>
            Pose ta question, ou dis-lui ce qui ne te va pas dans ton programme.
          </Text>
          {IDEES.map((idee) => (
            <GrosBouton key={idee} texte={idee} style="gris" onPress={() => demander(idee)} />
          ))}
        </>
      )}

      {messages.map((m) => (
        <Bulle
          key={m.id}
          message={m}
          onAnnuler={m.id === dernierChangement?.id ? () => annuler(m.id) : undefined}
        />
      ))}

      {enCours !== '' && (
        <>
          <View style={[styles.bulle, styles.moi]}>
            <Text style={[textes.courant, styles.texteMoi]}>{enCours}</Text>
          </View>
          <Text style={textes.discret}>Le coach réfléchit...</Text>
        </>
      )}
      {erreur !== '' && <Text style={textes.alerte}>{erreur}</Text>}

      <GrosBouton texte="Fermer" style="texte" onPress={onFini} />
    </Ecran>
  );
}

function Bulle({ message, onAnnuler }: { message: MessageCoach; onAnnuler?: () => void }) {
  const cestMoi = message.role === 'moi';

  return (
    <View style={[styles.bulle, cestMoi && styles.moi]}>
      <Text selectable style={[textes.courant, cestMoi && styles.texteMoi]}>
        {message.texte}
      </Text>
      {message.changements !== '' && (
        <View style={styles.changements}>
          <Text style={textes.etiquette}>
            {message.annule ? 'Changement annulé' : 'Ce qui a changé'}
          </Text>
          <Text style={textes.discret}>{message.changements}</Text>
          {onAnnuler && (
            <GrosBouton texte="Annuler ce changement" icone="undo" style="gris" onPress={onAnnuler} />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  aide: {
    marginTop: 8,
    marginBottom: 4,
  },
  bulle: {
    alignSelf: 'flex-start',
    maxWidth: '90%',
    padding: 12,
    marginBottom: 10,
    backgroundColor: couleurs.fondCarte,
    borderRadius: tailles.arrondi,
  },
  moi: {
    alignSelf: 'flex-end',
    backgroundColor: couleurs.jauneQuiPique,
  },
  texteMoi: {
    color: couleurs.fond,
  },
  changements: {
    marginTop: 12,
    paddingTop: 10,
    borderTopColor: couleurs.bordure,
    borderTopWidth: 1,
  },
  saisie: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    padding: 10,
    backgroundColor: couleurs.fondCarte,
  },
  champ: {
    flex: 1,
    minHeight: tailles.doigtsMoites,
    maxHeight: 140,
    padding: 12,
    color: couleurs.texte,
    backgroundColor: couleurs.fondBouton,
    borderRadius: tailles.arrondi,
    fontFamily: polices.texte,
    fontSize: 17,
  },
  envoyer: {
    width: tailles.doigtsMoites,
    height: tailles.doigtsMoites,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.jauneQuiPique,
    borderRadius: tailles.arrondi,
  },
  appuye: {
    opacity: 0.6,
  },
});
