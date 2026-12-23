import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { calculerStats, lireNiveauxGagnes } from '../../data/succes';
import { Badge, BADGES, NIVEAUX, Stats } from '../../domain/badges';
import { ecrireNombre } from '../../domain/textes';
import { BarreBlocs } from '../composants/BarreBlocs';
import { Carte } from '../composants/Carte';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { Medaille } from '../composants/Medaille';
import { couleurs, textes } from '../theme';
import { useBoutonRetour } from '../useBoutonRetour';

// La vitrine. On touche un badge pour voir ce qu'il manque.
export function SuccesEcran({ onFini }: { onFini: () => void }) {
  const db = useSQLiteContext();
  const [stats, setStats] = useState<Stats | null>(null);
  const [gagnes, setGagnes] = useState<Record<string, number>>({});
  const [ouvert, setOuvert] = useState<string | null>(null);

  useBoutonRetour(onFini);

  useEffect(() => {
    calculerStats(db).then(setStats);
    lireNiveauxGagnes(db).then(setGagnes);
  }, [db]);

  const total = Object.values(gagnes).reduce((somme, niveau) => somme + niveau, 0);
  const possible = BADGES.length * NIVEAUX.length;
  const badgeOuvert = BADGES.find((b) => b.cle === ouvert);

  return (
    <Ecran titre="Succès" surTitre={`${total} paliers sur ${possible}`}>
      <BarreBlocs rempli={total / possible} blocs={28} hauteur={10} />
      <View style={styles.espace} />

      {badgeOuvert && stats && (
        <DetailBadge
          badge={badgeOuvert}
          niveau={gagnes[badgeOuvert.cle] ?? 0}
          valeur={stats[badgeOuvert.cle] ?? 0}
        />
      )}

      <View style={styles.vitrine}>
        {BADGES.map((badge) => {
          const niveau = gagnes[badge.cle] ?? 0;
          return (
            <Pressable
              key={badge.cle}
              accessibilityRole="button"
              accessibilityLabel={badge.nom}
              style={styles.badge}
              onPress={() => setOuvert(ouvert === badge.cle ? null : badge.cle)}
            >
              <Medaille badge={badge} niveau={niveau} />
              <Text style={[styles.nom, niveau === 0 && styles.pasGagne]} numberOfLines={2}>
                {badge.nom}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <GrosBouton texte="Retour" icone="chevron-left" style="gris" onPress={onFini} />
    </Ecran>
  );
}

function DetailBadge({ badge, niveau, valeur }: { badge: Badge; niveau: number; valeur: number }) {
  const prochain = badge.paliers[niveau];

  return (
    <Carte titre={badge.nom} aDroite={niveau > 0 ? NIVEAUX[niveau - 1] : 'à gagner'} enAvant>
      {prochain === undefined ? (
        <Text style={textes.courant}>Platine. Il n'y a rien au-dessus, tu peux souffler.</Text>
      ) : (
        <>
          <Text style={textes.courant}>
            {NIVEAUX[niveau]} : {badge.but.replace('{n}', ecrireNombre(prochain))}
          </Text>
          <Text style={[textes.discret, styles.compteur]}>
            {ecrireNombre(valeur)} / {ecrireNombre(prochain)}
          </Text>
          <BarreBlocs rempli={Math.min(1, valeur / prochain)} hauteur={10} />
        </>
      )}
    </Carte>
  );
}

const styles = StyleSheet.create({
  espace: {
    height: 20,
  },
  vitrine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 18,
    marginBottom: 12,
  },
  badge: {
    width: '25%',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 4,
  },
  nom: {
    ...textes.discret,
    color: couleurs.texte,
    fontSize: 13,
    lineHeight: 16,
    textAlign: 'center',
  },
  pasGagne: {
    color: couleurs.texteDiscret,
  },
  compteur: {
    marginBottom: 6,
  },
});
