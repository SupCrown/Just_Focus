import { StyleSheet, Text, View } from 'react-native';

import { enqueter, Groupe, Piste } from '../../domain/enquete';
import { JourResume } from '../../domain/jours';
import { compter, ecrireQuantite } from '../../domain/textes';
import { chaleur, couleurs, polices, textes } from '../theme';
import { Carte } from './Carte';

// Au-delà, plus personne ne lit. Même moi.
const PISTES_MAX = 4;

// L'inspecteur compare mes jours entre eux et cherche ce qui me réussit
export function CarteEnquete({ jours }: { jours: JourResume[] }) {
  const pistes = enqueter(jours).slice(0, PISTES_MAX);

  return (
    <Carte titre="L'enquête" icone="magnify" aDroite="90 jours">
      {pistes.length === 0 ? (
        <Text style={textes.discret}>
          L'inspecteur manque d'indices. Remplis tes check-ins : il lui faut au moins 5 jours de
          chaque côté pour comparer.
        </Text>
      ) : (
        <>
          {pistes.map((piste) => (
            <UnePiste key={piste.question} piste={piste} />
          ))}
          <Text style={[textes.discret, styles.note]}>
            Un indice n'est pas une preuve : deux choses peuvent bouger ensemble par hasard.
          </Text>
        </>
      )}
    </Carte>
  );
}

function UnePiste({ piste }: { piste: Piste }) {
  const { question, conclusion, unite, avec, sans } = piste;
  // Les notes sont sur 5. Pour les heures, la barre pleine vaut 10 h.
  const plein = unite === '/5' ? 5 : 10;
  // Rien trouvé = pas de gagnant, sinon on accuse sans preuve
  const net = conclusion !== 'Rien trouvé';

  return (
    <View style={styles.piste}>
      <Text style={textes.courant}>{question}</Text>
      <Text style={[textes.etiquette, net && styles.trouve]}>
        {conclusion}
      </Text>
      <Barre groupe={avec} unite={unite} plein={plein} gagne={net && avec.moyenne > sans.moyenne} />
      <Barre groupe={sans} unite={unite} plein={plein} gagne={net && sans.moyenne > avec.moyenne} />
    </View>
  );
}

type BarreProps = { groupe: Groupe; unite: string; plein: number; gagne: boolean };

function Barre({ groupe, unite, plein, gagne }: BarreProps) {
  const part = Math.min(1, groupe.moyenne / plein);
  return (
    <View style={styles.ligne}>
      <View style={styles.noms}>
        <Text style={textes.discret}>
          {groupe.nom} ({compter(groupe.jours, 'jour')})
        </Text>
        <Text style={styles.valeur}>
          {ecrireQuantite(groupe.moyenne)}
          {unite === 'h' ? ' h' : unite}
        </Text>
      </View>
      <View style={styles.rail}>
        <View style={[styles.barre, { width: `${part * 100}%` }, gagne && styles.barreGagnante]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  piste: {
    paddingVertical: 12,
    borderTopColor: couleurs.bordure,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  trouve: {
    color: couleurs.jauneQuiPique,
  },
  ligne: {
    marginTop: 8,
  },
  noms: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  valeur: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 18,
  },
  rail: {
    height: 10,
    marginTop: 4,
    backgroundColor: couleurs.fondBouton,
  },
  barre: {
    height: 10,
    backgroundColor: chaleur[2],
  },
  barreGagnante: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  note: {
    marginTop: 4,
  },
});
