import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ExerciceDeSeance, SerieFaite } from '../../data/seances';
import { repsParSerie, serieSuivante } from '../../domain/adaptatif';
import { ExoDuCatalogue, trouverExo } from '../../domain/catalogue';
import { seFaitALaBarre } from '../../domain/disques';
import { calculerEchauffement, meriteUnEchauffement } from '../../domain/echauffement';
import { Serie } from '../../domain/progression';
import { ecrireDuree, ecrireKg, ecrireQuantite, ecrireReps } from '../../domain/textes';
import { couleurs, polices, tailles, textes } from '../theme';
import { ActionsExo } from './ActionsExo';
import { ChampTexte } from './ChampTexte';
import { FicheExo } from './FicheExo';
import { GrosBouton } from './GrosBouton';
import { Icone, NomIcone } from './Icone';
import { RemplacerExo } from './RemplacerExo';
import { SerieAFaire } from './SerieAFaire';

type Props = {
  exo: ExerciceDeSeance;
  // Les séries de la dernière séance, pour savoir quoi battre
  derniereFois: Serie[];
  dernierCommentaire: string;
  onCommenter: (commentaire: string) => void;
  ouvert: boolean;
  onOuvrir: () => void;
  onValider: (serie: Serie & { numero: number }) => void;
  onRemplacer: (nouveau: ExoDuCatalogue, pourToujours: boolean) => void;
  // Absent quand c'est le dernier exo : il n'y a plus rien d'autre à faire en attendant
  onExercicePris?: () => void;
};

type Panneau = 'voir' | 'remplacer' | 'note';

export function CarteExercice(props: Props) {
  const { exo, derniereFois, ouvert, onOuvrir, onValider, onRemplacer, onExercicePris } = props;
  const [commentaire, setCommentaire] = useState(exo.commentaire);
  // Le petit panneau ouvert sous le titre. Fermé par défaut : à la salle, je veux juste les chiffres.
  const [panneau, setPanneau] = useState<Panneau | null>(null);
  // Le numéro de la série qu'on corrige, si on en corrige une
  const [aCorriger, setACorriger] = useState<number | null>(null);

  const faites = exo.series.length;
  const fini = faites >= exo.series_visees;

  if (!ouvert) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={exo.nom}
        style={styles.ferme}
        onPress={onOuvrir}
      >
        <View style={styles.noms}>
          <Text style={[textes.courant, fini && styles.nomFini]}>{exo.nom}</Text>
          <Text style={textes.discret}>
            {ecrireReps(exo.reps_visees, exo.series_visees)} · {ecrireKg(exo.kg_vises)}
          </Text>
        </View>
        {fini ? (
          <Icone nom="check-bold" couleur={couleurs.jauneQuiPique} />
        ) : (
          <PointsDeSeries faites={faites} total={exo.series_visees} />
        )}
      </Pressable>
    );
  }

  const cibles = repsParSerie(exo.reps_visees, exo.series_visees);
  const suite = serieSuivante(exo.nom, cibles, exo.series, exo.kg_vises);
  const serieACorriger = exo.series.find((s) => s.numero === aCorriger);
  const aLaBarre = seFaitALaBarre(exo.nom);
  const fiche = trouverExo(exo.nom);

  function basculer(lequel: Panneau) {
    setPanneau(panneau === lequel ? null : lequel);
  }

  function corriger(kg: number, reps: number) {
    if (aCorriger !== null) onValider({ numero: aCorriger, kg, reps });
    setACorriger(null);
  }

  return (
    <View style={styles.ouvert}>
      <View style={styles.entete}>
        <Text style={styles.nomOuvert}>{exo.nom}</Text>
        <PointsDeSeries faites={faites} total={exo.series_visees} />
      </View>

      <View style={styles.objectifs}>
        <Objectif nom="Reps par série" valeur={cibles.join(' · ')} />
        <Objectif nom="Kg" valeur={exo.kg_vises === null ? '?' : ecrireQuantite(exo.kg_vises)} />
        {exo.repos_s > 0 && <Objectif nom="Repos" valeur={ecrireDuree(exo.repos_s)} />}
      </View>

      <ActionsExo
        actions={[
          ...(fiche
            ? [
                {
                  nom: 'Voir',
                  icone: 'human-handsup' as const,
                  active: panneau === 'voir',
                  onPress: () => basculer('voir'),
                },
              ]
            : []),
          {
            nom: 'Remplacer',
            icone: 'swap-horizontal',
            active: panneau === 'remplacer',
            onPress: () => basculer('remplacer'),
          },
          {
            nom: 'Note',
            icone: commentaire === '' ? 'comment-outline' : 'comment-text',
            active: panneau === 'note',
            onPress: () => basculer('note'),
          },
        ]}
      />
      {panneau === 'note' && (
        <ChampTexte
          nom="Un mot sur cet exo (réglage du siège, sensations...)"
          saisie={commentaire}
          onChange={(mot) => {
            setCommentaire(mot);
            props.onCommenter(mot);
          }}
          roman
        />
      )}
      {panneau === 'voir' && fiche && <FicheExo exo={fiche} />}
      {panneau === 'remplacer' && (
        <RemplacerExo
          nom={exo.nom}
          onRemplacer={(nouveau, pourToujours) => {
            setPanneau(null);
            onRemplacer(nouveau, pourToujours);
          }}
          onAnnuler={() => setPanneau(null)}
        />
      )}
      <View style={styles.espace} />

      {derniereFois.length > 0 && (
        <Info icone="history" texte={`Dernière fois : ${resumerSeries(derniereFois)}`} />
      )}
      {props.dernierCommentaire !== '' && (
        <Info icone="comment-text" texte={`Tu avais noté : ${props.dernierCommentaire}`} />
      )}
      <Info
        icone="target"
        texte={
          exo.echec_permis
            ? 'Dernière série : échec autorisé'
            : `Garde ${exo.reserve} reps en réserve`
        }
      />
      {exo.consigne !== '' && <Info icone="information-outline" texte={exo.consigne} />}

      {faites === 0 && exo.kg_vises !== null && meriteUnEchauffement(exo.nom) && (
        <Echauffement kg={exo.kg_vises} />
      )}

      {serieACorriger ? (
        <SerieAFaire
          key={`correction-${serieACorriger.numero}`}
          numero={serieACorriger.numero}
          kgDepart={serieACorriger.kg}
          repsDepart={serieACorriger.reps}
          aLaBarre={aLaBarre}
          onValider={corriger}
        />
      ) : (
        !fini && (
          <SerieAFaire
            // La clé change à chaque série, donc les champs repartent de zéro tout seuls.
            // J'ai mis longtemps à comprendre ça. Beaucoup trop longtemps.
            key={faites}
            numero={faites + 1}
            kgDepart={suite.kg}
            repsDepart={suite.reps}
            conseil={
              suite.kg === null
                ? `Mets une charge que tu penses tenir ${suite.reps} fois. J'ajuste après.`
                : suite.raison
            }
            aLaBarre={aLaBarre}
            onValider={(kg, reps) => onValider({ numero: faites + 1, kg, reps })}
          />
        )
      )}

      {/* Les séries faites vont en dessous : comme ça "Valider" ne bouge pas sous mon pouce */}
      {exo.series.length > 0 && (
        <View style={styles.seriesFaites}>
          {exo.series.map((serie) => (
            <LigneSerie
              key={serie.numero}
              serie={serie}
              onCorriger={() => setACorriger(serie.numero)}
            />
          ))}
        </View>
      )}

      {!fini && onExercicePris && (
        <GrosBouton
          texte="Exercice pris"
          icone="account-clock"
          style="texte"
          onPress={onExercicePris}
        />
      )}
    </View>
  );
}

// "65 × 8 · 65 × 8 · 65 × 7"
function resumerSeries(series: Serie[]): string {
  return series.map((s) => `${ecrireQuantite(s.kg)} × ${s.reps}`).join(' · ');
}

// Un petit carré par série, jaune quand c'est fait
function PointsDeSeries({ faites, total }: { faites: number; total: number }) {
  return (
    <View style={styles.points} accessibilityLabel={`${faites} séries sur ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.point, i < faites && styles.pointFait]} />
      ))}
    </View>
  );
}

function Objectif({ nom, valeur }: { nom: string; valeur: string }) {
  return (
    <View>
      <Text style={textes.etiquette}>{nom}</Text>
      <Text style={styles.valeur}>{valeur}</Text>
    </View>
  );
}

function Info({ icone, texte }: { icone: NomIcone; texte: string }) {
  return (
    <View style={styles.info}>
      <Icone nom={icone} taille={18} couleur={couleurs.texteDiscret} />
      <Text style={[textes.discret, styles.noms]}>{texte}</Text>
    </View>
  );
}

function LigneSerie({ serie, onCorriger }: { serie: SerieFaite; onCorriger: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Corriger la série ${serie.numero}`}
      style={styles.ligneSerie}
      onPress={onCorriger}
    >
      <Text style={styles.numero}>{serie.numero}</Text>
      <Text style={[styles.serieFaite, styles.noms]}>
        {ecrireKg(serie.kg)} × {serie.reps}
      </Text>
      {serie.record === 1 && <Icone nom="trophy" taille={20} couleur={couleurs.jauneQuiPique} />}
      <Icone nom="pencil" taille={18} couleur={couleurs.texteDiscret} />
    </Pressable>
  );
}

function Echauffement({ kg }: { kg: number }) {
  return (
    <View style={styles.echauffement}>
      <Text style={textes.etiquette}>Échauffement</Text>
      <View style={styles.paliers}>
        {calculerEchauffement(kg).map((serie, i) => (
          <View key={i} style={styles.palier}>
            <Text style={styles.palierKg}>{ecrireQuantite(serie.kg)}</Text>
            <Text style={textes.discret}>× {serie.reps}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ferme: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: tailles.marge,
    paddingVertical: 10,
    marginBottom: 8,
    backgroundColor: couleurs.fondCarte,
    borderRadius: tailles.arrondi,
  },
  noms: {
    flex: 1,
  },
  nomFini: {
    color: couleurs.texteDiscret,
  },
  ouvert: {
    padding: tailles.marge,
    marginBottom: 8,
    backgroundColor: couleurs.fondCarte,
    borderRadius: tailles.arrondi,
    borderTopColor: couleurs.jauneQuiPique,
    borderTopWidth: 4,
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nomOuvert: {
    ...textes.affiche,
    flex: 1,
    fontSize: 32,
    lineHeight: 34,
  },
  points: {
    flexDirection: 'row',
    gap: 4,
  },
  point: {
    width: 10,
    height: 18,
    backgroundColor: couleurs.bordure,
  },
  pointFait: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  objectifs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 24,
    marginTop: 12,
    marginBottom: 8,
  },
  valeur: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 28,
    lineHeight: 32,
  },
  espace: {
    height: 10,
  },
  info: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  echauffement: {
    marginTop: 16,
  },
  paliers: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  palier: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    backgroundColor: couleurs.fondBouton,
    borderRadius: tailles.arrondi,
  },
  palierKg: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 22,
  },
  seriesFaites: {
    marginTop: 14,
  },
  ligneSerie: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderTopColor: couleurs.bordure,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  numero: {
    width: 18,
    color: couleurs.texteDiscret,
    fontFamily: polices.titre,
    fontSize: 20,
  },
  serieFaite: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 22,
  },
});
