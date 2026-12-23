import { Pressable, StyleSheet, Text, View } from 'react-native';

import { NOMS_DES_JOURS } from '../../domain/dates';
import { estUnJourDeRepos, JourPrevu } from '../../domain/formats';
import { compterSeries, estimerMinutes } from '../../domain/seance';
import { compter, resumerExercice, resumerFinition } from '../../domain/textes';
import { couleurs, polices, tailles, textes } from '../theme';
import { GrosBouton } from './GrosBouton';
import { Icone } from './Icone';

type Props = {
  jour: JourPrevu;
  cestAujourdhui: boolean;
  fait: boolean;
  ouvert: boolean;
  // Absents = juste pour regarder
  onBasculer?: () => void;
  onCommencer?: () => void;
};

// Un jour du programme. Fermé : le nom et la durée. Ouvert : tous les exercices.
export function CarteJour({ jour, cestAujourdhui, fait, ouvert, onBasculer, onCommencer }: Props) {
  if (estUnJourDeRepos(jour)) {
    return (
      <View style={[styles.carte, styles.entete, styles.repos]}>
        <Pastille jour={jour} active={false} />
        <Text style={[textes.titre, styles.nomRepos]}>{jour.session}</Text>
        <Icone nom="weather-night" couleur={couleurs.texteDiscret} />
      </View>
    );
  }

  return (
    <View style={styles.carte}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={jour.session}
        accessibilityState={{ expanded: ouvert }}
        style={styles.entete}
        onPress={onBasculer}
      >
        <Pastille jour={jour} active={cestAujourdhui} />
        <View style={styles.noms}>
          <Text style={textes.titre}>{jour.session}</Text>
          <Text style={textes.discret}>
            {compter(jour.exercises.length, 'exo')} · {compter(compterSeries(jour), 'série')} · ~
            {estimerMinutes(jour)} min
          </Text>
        </View>
        {fait && <Icone nom="check-bold" couleur={couleurs.jauneQuiPique} />}
        {onBasculer && (
          <Icone nom={ouvert ? 'chevron-up' : 'chevron-down'} couleur={couleurs.texteDiscret} />
        )}
      </Pressable>

      {ouvert && (
        <View style={styles.contenu}>
          {jour.exercises.map((exo, i) => (
            <Ligne key={i} nom={exo.name} detail={resumerExercice(exo)} />
          ))}
          {jour.finishers.map((supplice, i) => (
            <Ligne key={i} nom={supplice.name} detail={resumerFinition(supplice)} />
          ))}
          {onCommencer && (
            <GrosBouton
              texte={fait ? 'Refaire' : 'Commencer'}
              icone="play"
              style={cestAujourdhui && !fait ? 'jaune' : 'gris'}
              onPress={onCommencer}
            />
          )}
        </View>
      )}
    </View>
  );
}

// "LUN", "MAR"... dans un petit carré
function Pastille({ jour, active }: { jour: JourPrevu; active: boolean }) {
  return (
    <View style={[styles.pastille, active && styles.pastilleActive]}>
      <Text style={[styles.lettres, active && styles.lettresActives]}>
        {NOMS_DES_JOURS[jour.weekday].slice(0, 3)}
      </Text>
    </View>
  );
}

function Ligne({ nom, detail }: { nom: string; detail: string }) {
  return (
    <View style={styles.ligne}>
      <Text style={[textes.courant, styles.noms]}>{nom}</Text>
      <Text style={styles.detail}>{detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: couleurs.fondCarte,
    borderRadius: tailles.arrondi,
    marginBottom: 8,
  },
  entete: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
  },
  repos: {
    minHeight: 56,
    backgroundColor: 'transparent',
    paddingRight: 14,
  },
  nomRepos: {
    flex: 1,
    color: couleurs.texteDiscret,
  },
  noms: {
    flex: 1,
  },
  pastille: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.fondBouton,
    borderRadius: tailles.arrondi,
  },
  pastilleActive: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  lettres: {
    color: couleurs.texteDiscret,
    fontFamily: polices.titre,
    fontSize: 18,
    textTransform: 'uppercase',
  },
  lettresActives: {
    color: couleurs.fond,
  },
  contenu: {
    paddingHorizontal: tailles.marge,
    paddingBottom: tailles.marge,
  },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tailles.marge,
    paddingVertical: 8,
    borderTopColor: couleurs.bordure,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  detail: {
    color: couleurs.texteDiscret,
    fontFamily: polices.titre,
    fontSize: 17,
  },
});
