import { useState } from 'react';
import { Text } from 'react-native';

import { FinDeSeance } from '../../data/seances';
import { textes } from '../theme';
import { Carte } from './Carte';
import { CaseACocher } from './CaseACocher';
import { ChampTexte } from './ChampTexte';
import { Choix } from './Choix';
import { GrosBouton } from './GrosBouton';

// Des boutons plutôt qu'un texte libre : sinon "dos", "bas du dos" et "mon pauvre dos"
// sont trois zones différentes et l'app ne voit pas que c'est toujours le même problème.
const ZONES = [
  'nuque',
  'épaule',
  'coude',
  'poignet',
  'haut du dos',
  'bas du dos',
  'hanche',
  'genou',
  'cheville',
  'autre',
];

type Props = {
  depart: FinDeSeance;
  douleurPrecedente: string | null;
  // Toutes les séries sont faites ? Alors "Terminer" devient le bouton principal
  toutEstFait: boolean;
  onTerminer: (fin: FinDeSeance) => void;
};

export function FormulaireFin({ depart, douleurPrecedente, toutEstFait, onTerminer }: Props) {
  const [ressenti, setRessenti] = useState(depart.ressenti);
  const [mal, setMal] = useState(depart.douleur === 1);
  const [zone, setZone] = useState(depart.douleur_zone);
  const [note, setNote] = useState(depart.douleur_note);
  const [zoneOubliee, setZoneOubliee] = useState(false);

  const encoreLaMemeDouleur = mal && zone !== '' && zone === douleurPrecedente;

  function terminer() {
    if (mal && zone === '') {
      setZoneOubliee(true);
      return;
    }
    onTerminer({
      ressenti: ressenti.trim(),
      douleur: mal ? 1 : 0,
      douleur_zone: mal ? zone : '',
      douleur_note: mal ? note.trim() : '',
    });
  }

  return (
    <Carte titre="Fin de séance" icone="flag-checkered">
      <ChampTexte nom="Ressenti (facultatif)" saisie={ressenti} onChange={setRessenti} roman />

      <CaseACocher texte="J'ai eu mal quelque part" cochee={mal} onPress={() => setMal(!mal)} />

      {mal && (
        <>
          <Choix
            options={ZONES.map((nom) => ({ valeur: nom, nom }))}
            choisi={zone}
            onChoisir={setZone}
          />

          {zoneOubliee && zone === '' && <Text style={textes.alerte}>Choisis où tu as mal.</Text>}

          <ChampTexte nom="Détail (facultatif)" saisie={note} onChange={setNote} roman />
        </>
      )}

      {/* Pas de blague ici. Si ça s'affiche, il faut vraiment écouter. */}
      {encoreLaMemeDouleur && (
        <Text style={textes.alerte}>
          Douleur répétée : lève le pied et parles-en à un médecin.
        </Text>
      )}

      <GrosBouton
        texte="Terminer la séance"
        icone="flag-checkered"
        style={toutEstFait ? 'jaune' : 'gris'}
        onPress={terminer}
      />
    </Carte>
  );
}
