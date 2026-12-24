import { useEffect, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Journee } from '../../data/journees';
import { ecrireQuantite, lireEntier } from '../../domain/textes';
import { couleurs, polices, tailles, textes } from '../theme';
import { Carte } from './Carte';
import { Icone, NomIcone } from './Icone';

const GOURDES = [1, 2, 3, 4];
const LITRES_PAR_GOURDE = 0.75;

type Props = {
  journee: Journee;
  onChange: (champ: keyof Journee, valeur: number | null) => void;
};

export function SuiviDuJour({ journee, onChange }: Props) {
  const litres = ecrireQuantite(journee.gourdes * LITRES_PAR_GOURDE);

  return (
    <>
      <Carte titre="Eau" icone="water" aDroite={`${litres} / 3 L`}>
        <View style={styles.ligne}>
          {GOURDES.map((numero) => {
            const bue = numero <= journee.gourdes;
            return (
              <Pressable
                key={numero}
                accessibilityRole="button"
                accessibilityLabel={`Gourde ${numero}`}
                style={[styles.gourde, bue && styles.allumee]}
                // Rappuyer sur la dernière gourde bue l'annule (on ne juge pas)
                onPress={() =>
                  onChange('gourdes', numero === journee.gourdes ? numero - 1 : numero)
                }
              >
                <Icone
                  nom="bottle-soda"
                  taille={32}
                  couleur={bue ? couleurs.fond : couleurs.texteDiscret}
                />
              </Pressable>
            );
          })}
        </View>
      </Carte>

      <View style={styles.tuiles}>
        <TuileOuiNon
          nom="Créatine"
          icone="pill"
          oui={journee.creatine === 1}
          onPress={() => onChange('creatine', journee.creatine ? 0 : 1)}
        />
        <TuileOuiNon
          nom="Gainage"
          icone="yoga"
          oui={journee.gainage === 1}
          onPress={() => onChange('gainage', journee.gainage ? 0 : 1)}
        />
      </View>

      <View style={styles.tuiles}>
        <TuileChiffre
          nom="Pas"
          icone="shoe-print"
          valeur={journee.pas}
          onChange={(v) => onChange('pas', v)}
        />
        <TuileChiffre
          nom="Cardio (min)"
          icone="run-fast"
          valeur={journee.cardio_min}
          onChange={(v) => onChange('cardio_min', v)}
        />
      </View>
    </>
  );
}

type OuiNonProps = { nom: string; icone: NomIcone; oui: boolean; onPress: () => void };

function TuileOuiNon({ nom, icone, oui, onPress }: OuiNonProps) {
  const couleur = oui ? couleurs.fond : couleurs.texte;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={nom}
      accessibilityState={{ checked: oui }}
      style={[styles.tuile, oui && styles.allumee]}
      onPress={onPress}
    >
      <View style={styles.entete}>
        <Icone nom={icone} taille={26} couleur={couleur} />
        {oui && <Icone nom="check-bold" couleur={couleur} />}
      </View>
      <Text style={[textes.titre, { color: couleur }]}>{nom}</Text>
    </Pressable>
  );
}

type ChiffreProps = {
  nom: string;
  icone: NomIcone;
  valeur: number | null;
  onChange: (valeur: number | null) => void;
};

function TuileChiffre({ nom, icone, valeur, onChange }: ChiffreProps) {
  // Pendant que je tape, la case n'écoute que moi. La montre attendra son tour.
  const [saisie, setSaisie] = useState<string | null>(null);

  // Fermer le clavier avec le geste retour, Android n'appelle pas ça "quitter la case". Moi si.
  useEffect(() => {
    const oreille = Keyboard.addListener('keyboardDidHide', () => setSaisie(null));
    return () => oreille.remove();
  }, []);

  function taper(texte: string) {
    const chiffres = texte.replace(/\D/g, '');
    setSaisie(chiffres);
    onChange(lireEntier(chiffres));
  }

  return (
    <View style={styles.tuile}>
      <View style={styles.entete}>
        <Text style={textes.etiquette}>{nom}</Text>
        <Icone nom={icone} taille={20} couleur={couleurs.texteDiscret} />
      </View>
      <TextInput
        accessibilityLabel={nom}
        style={styles.champ}
        keyboardType="number-pad"
        maxLength={6}
        selectionColor={couleurs.jauneQuiPique}
        placeholder="0"
        placeholderTextColor={couleurs.bordure}
        value={saisie ?? (valeur === null ? '' : String(valeur))}
        onChangeText={taper}
        onBlur={() => setSaisie(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  gourde: {
    flex: 1,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.fondBouton,
    borderRadius: tailles.arrondi,
  },
  allumee: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  tuiles: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  tuile: {
    flex: 1,
    minHeight: 92,
    justifyContent: 'space-between',
    padding: 14,
    backgroundColor: couleurs.fondCarte,
    borderRadius: tailles.arrondi,
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  champ: {
    height: 48,
    padding: 0,
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 38,
  },
});
