import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { calculerStats, lireNiveauxGagnes } from '../../data/succes';
import { avancement, Badge, BADGES, NIVEAUX, Stats } from '../../domain/badges';
import { ecrireNombre } from '../../domain/textes';
import { BarreBlocs } from '../composants/BarreBlocs';
import { Carte } from '../composants/Carte';
import { Choix } from '../composants/Choix';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { Medaille } from '../composants/Medaille';
import { couleurs, textes } from '../theme';
import { useBoutonRetour } from '../useBoutonRetour';

type Tri = 'tous' | 'presque' | 'gagnes' | 'secrets';

const TRIS: { valeur: Tri; nom: string }[] = [
  { valeur: 'tous', nom: 'Tous' },
  { valeur: 'presque', nom: 'Presque' },
  { valeur: 'gagnes', nom: 'Gagnés' },
  { valeur: 'secrets', nom: 'À gagner' },
];

// "Presque" = à moins de la moitié du chemin du prochain palier, les plus proches en premier
const PRESQUE = 0.5;

// La vitrine. On touche un badge pour voir ce qu'il manque.
export function SuccesEcran({ onFini }: { onFini: () => void }) {
  const db = useSQLiteContext();
  const [stats, setStats] = useState<Stats | null>(null);
  const [gagnes, setGagnes] = useState<Record<string, number>>({});
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [tri, setTri] = useState<Tri>('tous');

  useBoutonRetour(onFini);

  useEffect(() => {
    calculerStats(db).then(setStats);
    lireNiveauxGagnes(db).then(setGagnes);
  }, [db]);

  const total = Object.values(gagnes).reduce((somme, niveau) => somme + niveau, 0);
  const possible = BADGES.length * NIVEAUX.length;
  const badgeOuvert = BADGES.find((b) => b.cle === ouvert);

  function choisirLesBadges(): Badge[] {
    const niveau = (badge: Badge) => gagnes[badge.cle] ?? 0;
    if (tri === 'gagnes') return BADGES.filter((b) => niveau(b) > 0);
    if (tri === 'secrets') return BADGES.filter((b) => niveau(b) === 0);
    if (tri === 'tous' || !stats) return BADGES;

    const part = (badge: Badge) => avancement(badge, stats, niveau(badge));
    return BADGES.filter((b) => part(b) >= PRESQUE && niveau(b) < NIVEAUX.length).sort(
      (a, b) => part(b) - part(a)
    );
  }

  const visibles = choisirLesBadges();

  return (
    <Ecran titre="Succès" surTitre={`${total} paliers sur ${possible}`}>
      <BarreBlocs rempli={total / possible} blocs={28} hauteur={10} />
      <View style={styles.tris}>
        <Choix options={TRIS} choisi={tri} onChoisir={setTri} />
      </View>

      {badgeOuvert && stats && (
        <DetailBadge
          badge={badgeOuvert}
          niveau={gagnes[badgeOuvert.cle] ?? 0}
          valeur={stats[badgeOuvert.cle] ?? 0}
        />
      )}

      {visibles.length === 0 && (
        <Text style={[textes.discret, styles.rien]}>Rien ici pour l'instant. Ça va venir.</Text>
      )}
      <View style={styles.vitrine}>
        {visibles.map((badge) => {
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
  tris: {
    marginTop: 8,
    marginBottom: 20,
  },
  rien: {
    marginBottom: 16,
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
