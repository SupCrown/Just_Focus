import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ExerciceDeSeance, SerieFaite } from '../../data/seances';
import { calculerEchauffement, meriteUnEchauffement } from '../../domain/echauffement';
import { hautDeFourchette } from '../../domain/progression';
import { ecrireDuree, ecrireKg } from '../../domain/textes';
import { couleurs, polices, tailles } from '../theme';
import { Carte } from './Carte';
import { GrosBouton } from './GrosBouton';
import { SerieAFaire } from './SerieAFaire';

type Props = {
  exo: ExerciceDeSeance;
  ouvert: boolean;
  onOuvrir: () => void;
  onValider: (serie: SerieFaite) => void;
  // Absent quand c'est le dernier exo : il n'y a plus rien d'autre à faire en attendant
  onExercicePris?: () => void;
};

export function CarteExercice({ exo, ouvert, onOuvrir, onValider, onExercicePris }: Props) {
  // Le numéro de la série qu'on corrige, si on en corrige une
  const [aCorriger, setACorriger] = useState<number | null>(null);

  const faites = exo.series.length;
  const fini = faites >= exo.series_visees;

  if (!ouvert) {
    return (
      <Pressable accessibilityRole="button" onPress={onOuvrir}>
        <Carte>
          <View style={styles.ligne}>
            <Text style={[styles.nomFerme, fini && styles.nomFini]}>{exo.nom}</Text>
            <Text style={styles.compteur}>
              {fini ? 'Fait' : `${faites} / ${exo.series_visees}`}
            </Text>
          </View>
        </Carte>
      </Pressable>
    );
  }

  const derniereCharge = faites > 0 ? exo.series[faites - 1].kg : exo.kg_vises;
  const serieACorriger = exo.series.find((s) => s.numero === aCorriger);

  function corriger(kg: number, reps: number) {
    if (aCorriger !== null) onValider({ numero: aCorriger, kg, reps });
    setACorriger(null);
  }

  return (
    <Carte titre={exo.nom} enAvant>
      <Text style={styles.objectif}>
        {exo.series_visees} × {exo.reps_visees} · {ecrireKg(exo.kg_vises)}
      </Text>
      <Text style={styles.info}>
        {exo.echec_permis
          ? "Dernière série : échec autorisé"
          : `Garde ${exo.reserve} reps en réserve`}
        {exo.repos_s > 0 && ` · Repos ${ecrireDuree(exo.repos_s)}`}
      </Text>
      {exo.consigne !== '' && <Text style={styles.info}>{exo.consigne}</Text>}

      {faites === 0 && exo.kg_vises !== null && meriteUnEchauffement(exo.nom) && (
        <Echauffement kg={exo.kg_vises} />
      )}

      {exo.series.map((serie) => (
        <Pressable
          key={serie.numero}
          accessibilityRole="button"
          accessibilityLabel={`Corriger la série ${serie.numero}`}
          style={styles.serieFaite}
          onPress={() => setACorriger(serie.numero)}
        >
          <Text style={styles.serieTexte}>
            Série {serie.numero} : {ecrireKg(serie.kg)} × {serie.reps}
          </Text>
          <Text style={styles.info}>Corriger</Text>
        </Pressable>
      ))}

      {serieACorriger ? (
        <SerieAFaire
          key={`correction-${serieACorriger.numero}`}
          numero={serieACorriger.numero}
          kgDepart={serieACorriger.kg}
          repsDepart={serieACorriger.reps}
          onValider={corriger}
        />
      ) : (
        !fini && (
          <SerieAFaire
            // La clé change à chaque série, donc les champs repartent de zéro tout seuls.
            // J'ai mis longtemps à comprendre ça. Beaucoup trop longtemps.
            key={faites}
            numero={faites + 1}
            kgDepart={derniereCharge}
            repsDepart={hautDeFourchette(exo.reps_visees)}
            onValider={(kg, reps) => onValider({ numero: faites + 1, kg, reps })}
          />
        )
      )}

      {!fini && onExercicePris && (
        <GrosBouton texte="Exercice pris" discret onPress={onExercicePris} />
      )}
    </Carte>
  );
}

function Echauffement({ kg }: { kg: number }) {
  return (
    <View style={styles.echauffement}>
      <Text style={styles.serieTexte}>Échauffement</Text>
      {calculerEchauffement(kg).map((serie, i) => (
        <Text key={i} style={styles.info}>
          {i === 0 ? 'Barre vide' : ecrireKg(serie.kg)} × {serie.reps}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: tailles.marge,
  },
  nomFerme: {
    color: couleurs.texte,
    fontSize: 17,
    flex: 1,
  },
  nomFini: {
    color: couleurs.texteDiscret,
  },
  compteur: {
    color: couleurs.texteDiscret,
    fontFamily: polices.titre,
    fontSize: 18,
  },
  objectif: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 26,
    marginTop: 4,
  },
  info: {
    color: couleurs.texteDiscret,
    fontSize: 15,
    lineHeight: 22,
  },
  echauffement: {
    marginTop: 12,
    paddingTop: 12,
    borderTopColor: couleurs.bordure,
    borderTopWidth: tailles.bordure,
  },
  serieFaite: {
    minHeight: 44,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomColor: couleurs.bordure,
    borderBottomWidth: tailles.bordure,
  },
  serieTexte: {
    color: couleurs.texte,
    fontSize: 16,
  },
});
