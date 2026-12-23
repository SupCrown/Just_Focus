import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ajouterJours, JOURS, lundiDe, NOMS_DES_JOURS } from '../../domain/dates';
import { CoachPlan, estUnJourDeRepos } from '../../domain/formats';
import { couleurs, tailles, textes } from '../theme';
import { Icone } from './Icone';

type Props = {
  plan: CoachPlan;
  date: string;
  // Les dates où une séance a été faite
  faites: string[];
  // Les dates où le check-in est rempli
  checkIns: string[];
  onOuvrir: (date: string) => void;
};

// Les 7 jours de la semaine : jaune = fait, haltère = prévu, lune = repos.
// Le petit trait en dessous, c'est le check-in. On touche un jour pour ouvrir son bilan.
export function BandeauSemaine({ plan, date, faites, checkIns, onOuvrir }: Props) {
  const lundi = lundiDe(date);

  return (
    <View style={styles.bandeau}>
      {JOURS.map((nomDuJour, i) => {
        const dateDuJour = ajouterJours(lundi, i);
        const prevu = plan.days.find((j) => j.weekday === nomDuJour);
        const repos = !prevu || estUnJourDeRepos(prevu);
        const fait = faites.includes(dateDuJour);
        const cestAujourdhui = dateDuJour === date;

        return (
          <Pressable
            key={nomDuJour}
            accessibilityRole="button"
            accessibilityLabel={`Bilan de ${NOMS_DES_JOURS[nomDuJour].toLowerCase()}`}
            style={({ pressed }) => [styles.jour, pressed && styles.appuye]}
            onPress={() => onOuvrir(dateDuJour)}
          >
            <Text style={[textes.etiquette, cestAujourdhui && styles.lettreDuJour]}>
              {NOMS_DES_JOURS[nomDuJour][0]}
            </Text>
            <View
              style={[styles.case, cestAujourdhui && styles.caseDuJour, fait && styles.caseFaite]}
            >
              {fait ? (
                <Icone nom="check-bold" couleur={couleurs.fond} />
              ) : (
                <Icone
                  nom={repos ? 'weather-night' : 'dumbbell'}
                  taille={repos ? 16 : 20}
                  couleur={cestAujourdhui ? couleurs.texte : couleurs.texteDiscret}
                />
              )}
            </View>
            {/* Les jours qui ne sont pas encore arrivés n'ont rien à se reprocher */}
            <View
              style={[
                styles.trait,
                dateDuJour <= date && styles.traitVide,
                checkIns.includes(dateDuJour) && styles.traitPlein,
              ]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bandeau: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 16,
  },
  jour: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  appuye: {
    opacity: 0.6,
  },
  trait: {
    alignSelf: 'stretch',
    height: 4,
  },
  traitVide: {
    backgroundColor: couleurs.bordure,
  },
  traitPlein: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  lettreDuJour: {
    color: couleurs.texte,
  },
  case: {
    alignSelf: 'stretch',
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.fondCarte,
    borderRadius: tailles.arrondi,
    borderWidth: 2,
    borderColor: couleurs.fondCarte,
  },
  caseDuJour: {
    borderColor: couleurs.texte,
  },
  caseFaite: {
    backgroundColor: couleurs.jauneQuiPique,
    borderColor: couleurs.jauneQuiPique,
  },
});
