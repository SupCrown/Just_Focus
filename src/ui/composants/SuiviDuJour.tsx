import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Journee } from '../../data/journees';
import { lireEntier } from '../../domain/textes';
import { couleurs, polices, tailles } from '../theme';
import { Carte } from './Carte';
import { CaseACocher } from './CaseACocher';

const GOURDES = [1, 2, 3, 4];
const LITRES_PAR_GOURDE = 0.75;

type Props = {
  journee: Journee;
  onChange: (champ: keyof Journee, valeur: number | null) => void;
};

export function SuiviDuJour({ journee, onChange }: Props) {
  const litres = String(journee.gourdes * LITRES_PAR_GOURDE).replace('.', ',');

  return (
    <Carte titre="Suivi du jour">
      <CaseACocher
        texte="Créatine"
        cochee={journee.creatine === 1}
        onPress={() => onChange('creatine', journee.creatine ? 0 : 1)}
      />
      <CaseACocher
        texte="Gainage"
        cochee={journee.gainage === 1}
        onPress={() => onChange('gainage', journee.gainage ? 0 : 1)}
      />

      <Text style={styles.nom}>Eau : {litres} L sur 3 L</Text>
      <View style={styles.gourdes}>
        {GOURDES.map((numero) => {
          const bue = numero <= journee.gourdes;
          return (
            <Pressable
              key={numero}
              accessibilityRole="button"
              accessibilityLabel={`Gourde ${numero}`}
              style={[styles.gourde, bue && styles.gourdeBue]}
              // Rappuyer sur la dernière gourde bue l'annule (on ne juge pas)
              onPress={() => onChange('gourdes', numero === journee.gourdes ? numero - 1 : numero)}
            >
              <Text style={[styles.numero, bue && styles.numeroBu]}>{numero}</Text>
            </Pressable>
          );
        })}
      </View>

      <ChampSuivi nom="Pas" valeur={journee.pas} onChange={(v) => onChange('pas', v)} />
      <ChampSuivi
        nom="Cardio (minutes)"
        valeur={journee.cardio_min}
        onChange={(v) => onChange('cardio_min', v)}
      />
    </Carte>
  );
}

type ChampProps = {
  nom: string;
  valeur: number | null;
  onChange: (valeur: number | null) => void;
};

function ChampSuivi({ nom, valeur, onChange }: ChampProps) {
  return (
    <View style={styles.ligne}>
      <Text style={styles.nomChamp}>{nom}</Text>
      <TextInput
        accessibilityLabel={nom}
        style={styles.champ}
        keyboardType="number-pad"
        maxLength={6}
        placeholder="–"
        placeholderTextColor={couleurs.texteDiscret}
        value={valeur === null ? '' : String(valeur)}
        onChangeText={(saisie) => onChange(lireEntier(saisie))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  nom: {
    color: couleurs.texte,
    fontSize: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  gourdes: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  gourde: {
    flex: 1,
    height: tailles.doigtsMoites,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: couleurs.texteDiscret,
    borderWidth: tailles.bordure,
    borderRadius: tailles.arrondi,
  },
  gourdeBue: {
    backgroundColor: couleurs.jauneQuiPique,
    borderColor: couleurs.jauneQuiPique,
  },
  numero: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 22,
  },
  numeroBu: {
    color: couleurs.fond,
  },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  nomChamp: {
    color: couleurs.texte,
    fontSize: 16,
  },
  champ: {
    width: 120,
    height: tailles.doigtsMoites,
    color: couleurs.texte,
    backgroundColor: couleurs.fond,
    borderColor: couleurs.bordure,
    borderWidth: tailles.bordure,
    borderRadius: tailles.arrondi,
    fontFamily: polices.titre,
    fontSize: 22,
    textAlign: 'center',
  },
});
