import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { FinDeSeance } from '../../data/seances';
import { couleurs, tailles } from '../theme';
import { Carte } from './Carte';
import { CaseACocher } from './CaseACocher';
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
  onTerminer: (fin: FinDeSeance) => void;
};

export function FormulaireFin({ depart, douleurPrecedente, onTerminer }: Props) {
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
    <Carte titre="Fin de séance">
      <TextInput
        accessibilityLabel="Ressenti"
        style={styles.champ}
        multiline
        placeholder="Ressenti (facultatif)"
        placeholderTextColor={couleurs.texteDiscret}
        value={ressenti}
        onChangeText={setRessenti}
      />

      <CaseACocher texte="J'ai eu mal quelque part" cochee={mal} onPress={() => setMal(!mal)} />

      {mal && (
        <>
          <View style={styles.zones}>
            {ZONES.map((nom) => (
              <Pressable
                key={nom}
                accessibilityRole="button"
                style={[styles.zone, nom === zone && styles.zoneChoisie]}
                onPress={() => setZone(nom)}
              >
                <Text style={[styles.zoneTexte, nom === zone && styles.zoneTexteChoisie]}>
                  {nom}
                </Text>
              </Pressable>
            ))}
          </View>

          {zoneOubliee && zone === '' && <Text style={styles.alerte}>Choisis où tu as mal.</Text>}

          <TextInput
            accessibilityLabel="Détail de la douleur"
            style={styles.champ}
            multiline
            placeholder="Détail (facultatif)"
            placeholderTextColor={couleurs.texteDiscret}
            value={note}
            onChangeText={setNote}
          />
        </>
      )}

      {/* Pas de blague ici. Si ça s'affiche, il faut vraiment écouter. */}
      {encoreLaMemeDouleur && (
        <Text style={styles.alerte}>
          Douleur répétée : lève le pied et parles-en à un médecin.
        </Text>
      )}

      <GrosBouton texte="Terminer la séance" onPress={terminer} />
    </Carte>
  );
}

const styles = StyleSheet.create({
  champ: {
    minHeight: tailles.doigtsMoites,
    color: couleurs.texte,
    backgroundColor: couleurs.fond,
    borderColor: couleurs.bordure,
    borderWidth: tailles.bordure,
    borderRadius: tailles.arrondi,
    padding: 12,
    marginTop: 12,
    fontSize: 16,
  },
  zones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  zone: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderColor: couleurs.bordure,
    borderWidth: tailles.bordure,
    borderRadius: tailles.arrondi,
  },
  zoneChoisie: {
    backgroundColor: couleurs.jauneQuiPique,
    borderColor: couleurs.jauneQuiPique,
  },
  zoneTexte: {
    color: couleurs.texte,
    fontSize: 15,
  },
  zoneTexteChoisie: {
    color: couleurs.fond,
  },
  alerte: {
    color: couleurs.jauneQuiPique,
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 12,
  },
});
