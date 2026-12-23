import { StyleSheet, Text, View } from 'react-native';

import { ecrireDateAvecAnnee, jourDeLaSemaine, NOMS_DES_JOURS } from '../../domain/dates';
import { codeBarres, direMerci, LigneTicket } from '../../domain/ticket';
import { couleurs, polices } from '../theme';

const PAPIER = '#F4F1E8';
const ENCRE = '#1A1A1A';
const DENTS = 30;

type Props = { date: string; lignes: LigneTicket[] };

// Un vrai ticket de caisse, avec les bords déchirés et tout.
// Le seul endroit clair de l'app : à ne pas ouvrir à 3 h du matin.
export function Ticket({ date, lignes }: Props) {
  return (
    <View style={styles.ticket}>
      <BordDechire enHaut />
      <View style={styles.papier}>
        <Text style={styles.enseigne}>Just Focus</Text>
        <Text style={[styles.encre, styles.centre]}>
          {NOMS_DES_JOURS[jourDeLaSemaine(date)]} {ecrireDateAvecAnnee(date)}
        </Text>

        {lignes.map((ligne, i) => (
          <Ligne key={i} ligne={ligne} />
        ))}

        <View style={styles.codeBarres}>
          {codeBarres(date).map(([trait, vide], i) => (
            <View key={i} style={[styles.barre, { width: trait * 1.6, marginRight: vide * 1.6 }]} />
          ))}
        </View>
        <Text style={[styles.encre, styles.centre]}>* {direMerci(date)} *</Text>
      </View>
      <BordDechire />
    </View>
  );
}

function Ligne({ ligne }: { ligne: LigneTicket }) {
  if (ligne.type === 'pointilles') {
    return (
      <Text style={[styles.encre, styles.pointilles]} numberOfLines={1} ellipsizeMode="clip">
        {'- '.repeat(40)}
      </Text>
    );
  }
  if (ligne.type === 'titre') return <Text style={[styles.encre, styles.gras]}>{ligne.texte}</Text>;

  return (
    <View style={styles.article}>
      <Text style={[styles.encre, styles.nom, ligne.gras && styles.gras]} numberOfLines={1}>
        {ligne.nom}
      </Text>
      <Text style={[styles.encre, ligne.gras && styles.gras]}>{ligne.prix}</Text>
    </View>
  );
}

// Une rangée de petits carrés tournés à 45°, dont on ne voit que la moitié
function BordDechire({ enHaut = false }: { enHaut?: boolean }) {
  return (
    <View style={styles.bord}>
      {Array.from({ length: DENTS }, (_, i) => (
        <View key={i} style={[styles.dent, { top: enHaut ? 3 : -8 }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  ticket: {
    marginBottom: 16,
  },
  papier: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: PAPIER,
  },
  enseigne: {
    color: ENCRE,
    fontFamily: polices.affiche,
    fontSize: 34,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  encre: {
    color: ENCRE,
    // La police des machines à écrire, déjà dans Android
    fontFamily: 'monospace',
    fontSize: 14,
    lineHeight: 21,
    textTransform: 'uppercase',
  },
  centre: {
    textAlign: 'center',
  },
  gras: {
    fontWeight: 'bold',
  },
  pointilles: {
    marginVertical: 4,
    opacity: 0.6,
  },
  article: {
    flexDirection: 'row',
    gap: 12,
  },
  nom: {
    flex: 1,
  },
  codeBarres: {
    flexDirection: 'row',
    justifyContent: 'center',
    height: 46,
    marginTop: 16,
    marginBottom: 8,
  },
  barre: {
    backgroundColor: ENCRE,
  },
  bord: {
    height: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    overflow: 'hidden',
    backgroundColor: couleurs.fond,
  },
  dent: {
    width: 11,
    height: 11,
    backgroundColor: PAPIER,
    transform: [{ rotate: '45deg' }],
  },
});
