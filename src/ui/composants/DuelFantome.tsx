import { StyleSheet, Text, View } from 'react-native';

import { Seance } from '../../data/seances';
import { ecrireDateCourte } from '../../domain/dates';
import { affronter } from '../../domain/fantome';
import { ecrireNombre } from '../../domain/textes';
import { couleurs, tailles, textes } from '../theme';
import { BarreBlocs } from './BarreBlocs';
import { Icone } from './Icone';

type Props = {
  seance: Seance;
  fantome: Seance;
  // Après la séance on compare les totaux, pas le même moment
  fini?: boolean;
};

const enKilos = (kg: number) => `${ecrireNombre(Math.round(kg))} kg`;
const toutesLesSeries = (seance: Seance) => seance.exercices.flatMap((exo) => exo.series);

export function DuelFantome({ seance, fantome, fini = false }: Props) {
  const { moi, lui, sonTotal } = affronter(toutesLesSeries(seance), toutesLesSeries(fantome));
  // Tout au poids du corps : il n'y a rien à peser, donc pas de duel
  if (sonTotal === 0) return null;

  const ecart = moi - (fini ? sonTotal : lui);

  return (
    <View style={styles.carte}>
      <View style={styles.ligne}>
        <Icone nom="ghost" couleur={ecart > 0 ? couleurs.jauneQuiPique : couleurs.texteDiscret} />
        <Text style={[textes.courant, styles.verdict]}>{direLeVerdict(ecart, fini, moi)}</Text>
      </View>
      <BarreBlocs rempli={moi / Math.max(moi, sonTotal)} hauteur={8} />
      <Text style={[textes.discret, styles.detail]}>
        Toi {enKilos(moi)} · ton fantôme du {ecrireDateCourte(fantome.date)} {enKilos(sonTotal)}
      </Text>
    </View>
  );
}

function direLeVerdict(ecart: number, fini: boolean, moi: number): string {
  if (fini) {
    if (ecart > 0) return `Fantôme battu de ${enKilos(ecart)}`;
    return ecart === 0 ? 'Égalité avec ton fantôme' : `Ton fantôme gagne de ${enKilos(-ecart)}`;
  }
  if (moi === 0) return 'Ton fantôme t’attend';
  if (ecart === 0) return 'À égalité avec ton fantôme';
  return ecart > 0
    ? `${enKilos(ecart)} d'avance sur ton fantôme`
    : `${enKilos(-ecart)} de retard sur ton fantôme`;
}

const styles = StyleSheet.create({
  carte: {
    padding: 12,
    marginBottom: 12,
    backgroundColor: couleurs.fondCarte,
    borderRadius: tailles.arrondi,
  },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  verdict: {
    flex: 1,
  },
  detail: {
    marginTop: 8,
  },
});
