import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { calculerStats, lireRangsGagnes } from '../../data/succes';
import { avancement, Badge, BADGES, NIVEAUX, RangGagne, Stats } from '../../domain/badges';
import { BarreBlocs } from '../composants/BarreBlocs';
import { Choix } from '../composants/Choix';
import { Ecran } from '../composants/Ecran';
import { FicheBadge } from '../composants/FicheBadge';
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
const PAR_RANGEE = 4;

// La vitrine. On touche un badge pour voir ce qu'il fallait faire, ou ce qu'il manque.
export function SuccesEcran({ onFini }: { onFini: () => void }) {
  const db = useSQLiteContext();
  const [stats, setStats] = useState<Stats | null>(null);
  const [gagnes, setGagnes] = useState<RangGagne[]>([]);
  // Une fiche ouverte par rangée. Fermer celle du dessus ferait sauter la page sous mon doigt.
  const [ouverts, setOuverts] = useState<string[]>([]);
  const [tri, setTri] = useState<Tri>('tous');

  useBoutonRetour(onFini);

  useEffect(() => {
    calculerStats(db).then(setStats);
    lireRangsGagnes(db).then(setGagnes);
  }, [db]);

  const rangsDe = (badge: Badge) => gagnes.filter((rang) => rang.cle === badge.cle);
  const niveau = (badge: Badge) => rangsDe(badge).at(-1)?.niveau ?? 0;
  const total = BADGES.reduce((somme, badge) => somme + niveau(badge), 0);
  const possible = BADGES.length * NIVEAUX.length;

  function choisirLesBadges(): Badge[] {
    if (tri === 'gagnes') return BADGES.filter((b) => niveau(b) > 0);
    if (tri === 'secrets') return BADGES.filter((b) => niveau(b) === 0);
    if (tri === 'tous' || !stats) return BADGES;

    const part = (badge: Badge) => avancement(badge, stats, niveau(badge));
    return BADGES.filter((b) => part(b) >= PRESQUE && niveau(b) < NIVEAUX.length).sort(
      (a, b) => part(b) - part(a)
    );
  }

  function trier(nouveau: Tri) {
    setTri(nouveau);
    setOuverts([]);
  }

  function toucher(badge: Badge, rangee: Badge[]) {
    const ailleurs = ouverts.filter((cle) => !rangee.some((b) => b.cle === cle));
    setOuverts(ouverts.includes(badge.cle) ? ailleurs : [...ailleurs, badge.cle]);
  }

  const visibles = choisirLesBadges();
  // Coupés en rangées, pour ouvrir la fiche juste sous le badge touché.
  // Avant elle s'ouvrait tout en haut, et moi je cherchais tout en bas.
  const rangees = visibles.flatMap((_, i) =>
    i % PAR_RANGEE === 0 ? [visibles.slice(i, i + PAR_RANGEE)] : []
  );

  return (
    <Ecran titre="Succès" surTitre={`${total} paliers sur ${possible}`}>
      <BarreBlocs rempli={total / possible} blocs={28} hauteur={10} />
      <View style={styles.tris}>
        <Choix options={TRIS} choisi={tri} onChoisir={trier} />
      </View>

      {visibles.length === 0 && (
        <Text style={[textes.discret, styles.rien]}>Rien ici pour l'instant. Ça va venir.</Text>
      )}
      {rangees.map((rangee) => {
        const badgeOuvert = rangee.find((badge) => ouverts.includes(badge.cle));
        return (
          <View key={rangee[0].cle}>
            <View style={styles.rangee}>
              {rangee.map((badge) => (
                <Pressable
                  key={badge.cle}
                  accessibilityRole="button"
                  accessibilityLabel={badge.nom}
                  style={styles.badge}
                  onPress={() => toucher(badge, rangee)}
                >
                  <Medaille badge={badge} niveau={niveau(badge)} />
                  <Text
                    style={[
                      styles.nom,
                      niveau(badge) === 0 && styles.pasGagne,
                      badge === badgeOuvert && styles.nomOuvert,
                    ]}
                    numberOfLines={2}
                  >
                    {badge.nom}
                  </Text>
                </Pressable>
              ))}
            </View>
            {badgeOuvert && stats && (
              <FicheBadge
                badge={badgeOuvert}
                valeur={stats[badgeOuvert.cle] ?? 0}
                rangs={rangsDe(badgeOuvert)}
              />
            )}
          </View>
        );
      })}

      <GrosBouton texte="Retour" icone="chevron-left" style="gris" onPress={onFini} />
    </Ecran>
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
  rangee: {
    flexDirection: 'row',
    marginBottom: 18,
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
  nomOuvert: {
    color: couleurs.jauneQuiPique,
  },
});
