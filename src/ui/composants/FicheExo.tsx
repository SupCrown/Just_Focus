import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ExoDuCatalogue, Materiel } from '../../domain/catalogue';
import { Dessin, DESSINS } from '../../domain/dessins';
import { couleurs, tailles, textes } from '../theme';
import { Bonhomme } from './Bonhomme';

const NOMS_DU_MATERIEL: Record<Materiel, string> = {
  barre: 'Barre',
  haltères: 'Haltères',
  machine: 'Machine',
  poulie: 'Poulie',
  corps: 'Poids du corps',
};

// Le dessin du mouvement, un conseil et les muscles qui vont faire mal demain
export function FicheExo({ exo }: { exo: ExoDuCatalogue }) {
  const [largeur, setLargeur] = useState(0);
  const { poses, conseil }: Dessin = DESSINS[exo.dessin];
  const cote = Math.min(170, (largeur - 8) / 2);

  return (
    <View style={styles.fiche} onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}>
      {largeur > 0 && (
        <View style={styles.dessins}>
          {poses.map((pose, i) => (
            <View key={i} style={styles.dessin}>
              <Bonhomme pose={pose} taille={cote} />
              {poses.length > 1 && (
                <Text style={[textes.etiquette, styles.legende]}>{i === 0 ? 'Départ' : 'Arrivée'}</Text>
              )}
            </View>
          ))}
        </View>
      )}
      <Text style={[textes.courant, styles.conseil]}>{conseil}</Text>
      <Text style={textes.discret}>{decrireExo(exo)}</Text>
    </View>
  );
}

// "Haltères · biceps (et avant-bras)"
export function decrireExo(exo: ExoDuCatalogue): string {
  const aussi = exo.aussi.length > 0 ? ` (et ${exo.aussi.join(', ')})` : '';
  return `${NOMS_DU_MATERIEL[exo.materiel]} · ${exo.muscle}${aussi}`;
}

const styles = StyleSheet.create({
  fiche: {
    marginTop: 12,
  },
  dessins: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dessin: {
    backgroundColor: couleurs.fond,
    borderRadius: tailles.arrondi,
  },
  legende: {
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 6,
  },
  conseil: {
    marginTop: 10,
    marginBottom: 4,
  },
});
