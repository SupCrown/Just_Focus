import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { expliquerErreur, listerModeles } from '../../data/coach/ApiCoachProvider';
import { jeterCle, lireCle, rangerCle } from '../../data/coach/cle';
import { ecrireReglagesCoach, lireReglagesCoach } from '../../data/coach/discussion';
import { Acces, ACCES, ACCES_DE_BASE, Modele } from '../../domain/coach';
import { BoutonDanger } from '../composants/BoutonDanger';
import { Carte } from '../composants/Carte';
import { CaseACocher } from '../composants/CaseACocher';
import { ChampTexte } from '../composants/ChampTexte';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { LigneBouton } from '../composants/LigneBouton';
import { textes } from '../theme';
import { useBoutonRetour } from '../useBoutonRetour';

// Proposé d'office quand la clé y a droit. On peut en prendre un autre juste en dessous.
const MODELE_CONSEILLE = 'claude-opus-5-6';

// Brancher le coach : la clé, le modèle, et ce qu'il a le droit de savoir
export function ReglagesCoachEcran({ onFini }: { onFini: () => void }) {
  const db = useSQLiteContext();
  const [cle, setCle] = useState('');
  const [branche, setBranche] = useState(false);
  const [modele, setModele] = useState<Modele | null>(null);
  const [modeles, setModeles] = useState<Modele[]>([]);
  const [acces, setAcces] = useState<Acces[]>(ACCES_DE_BASE);
  const [message, setMessage] = useState('');
  const [occupe, setOccupe] = useState(false);

  useBoutonRetour(onFini);

  useEffect(() => {
    async function charger() {
      const reglages = await lireReglagesCoach(db);
      setBranche((await lireCle()) !== null && reglages !== null);
      if (!reglages) return;
      setModele(reglages.modele);
      setAcces(reglages.acces);
    }
    charger();
  }, [db]);

  // Demande la liste des modèles. Si ça marche, c'est que la clé est bonne.
  async function verifier(cleAEssayer: string) {
    setMessage('');
    setOccupe(true);
    try {
      const liste = await listerModeles(cleAEssayer);
      if (liste.length === 0) throw new Error('Cette clé ne donne accès à aucun modèle.');
      const choisi =
        liste.find((m) => m.id === modele?.id) ??
        liste.find((m) => m.id === MODELE_CONSEILLE) ??
        liste[0];

      await rangerCle(cleAEssayer);
      await ecrireReglagesCoach(db, { modele: choisi, acces });
      setModeles(liste);
      setModele(choisi);
      setBranche(true);
      setCle('');
      setMessage('Le coach est branché.');
    } catch (erreur) {
      setMessage(expliquerErreur(erreur));
    } finally {
      setOccupe(false);
    }
  }

  async function voirLesModeles() {
    const cleRangee = await lireCle();
    if (cleRangee) await verifier(cleRangee);
  }

  async function choisirModele(choisi: Modele) {
    setModele(choisi);
    setModeles([]);
    await ecrireReglagesCoach(db, { modele: choisi, acces });
  }

  async function changerAcces(nouveaux: Acces[]) {
    setAcces(nouveaux);
    if (modele) await ecrireReglagesCoach(db, { modele, acces: nouveaux });
  }

  async function debrancher() {
    await jeterCle();
    await ecrireReglagesCoach(db, null);
    setBranche(false);
    setModele(null);
    setModeles([]);
    setMessage('Clé effacée. L’app reprend ses messages écrits d’avance.');
  }

  const toutEstCoche = acces.length === ACCES.length;

  return (
    <Ecran titre="Coach IA" surTitre={branche ? 'Branché' : 'Pas encore branché'}>
      <Carte titre="Clé API" icone="key-variant">
        <Text style={[textes.discret, styles.texte]}>
          Il faut une clé Anthropic (platform.claude.com), à part de l'abonnement Claude. Chaque
          message est facturé sur ton compte, quelques centimes en général. Mets une limite de
          dépense là-bas, c'est plus sage.
        </Text>
        <ChampTexte
          nom={branche ? 'Remplacer la clé' : 'Colle ta clé ici'}
          saisie={cle}
          onChange={setCle}
          secret
        />
        {cle.trim() !== '' && (
          <GrosBouton
            texte={occupe ? 'Je vérifie...' : 'Vérifier et enregistrer'}
            icone="check-bold"
            onPress={() => verifier(cle.trim())}
          />
        )}
        <Text style={[textes.discret, styles.texte]}>
          Elle est rangée dans le coffre chiffré du téléphone, et n'est jamais dans les sauvegardes.
        </Text>
        {message !== '' && <Text style={textes.alerte}>{message}</Text>}
      </Carte>

      {branche && modele && (
        <Carte titre="Modèle" icone="head-cog-outline">
          {modeles.length === 0 ? (
            <LigneBouton
              nom={modele.nom}
              sousNom={occupe ? 'Je cherche...' : 'Toucher pour changer'}
              onPress={voirLesModeles}
            />
          ) : (
            modeles.map((m) => (
              <LigneBouton
                key={m.id}
                nom={m.nom}
                detail={m.id === modele.id ? 'choisi' : undefined}
                onPress={() => choisirModele(m)}
              />
            ))
          )}
          <Text style={[textes.discret, styles.texte]}>
            En gros : Haiku coûte le moins cher, Sonnet est au milieu, Opus réfléchit le mieux.
          </Text>
        </Carte>
      )}

      <Carte titre="Ce qu'il peut voir" icone="eye-outline">
        <Text style={[textes.discret, styles.texte]}>
          Seul ce qui est coché part chez Anthropic, quand tu lui parles ou après ton check-in. Ton
          message, lui, part toujours en entier. Sans accès au programme, il ne peut rien modifier.
        </Text>
        <GrosBouton
          texte={toutEstCoche ? 'Tout décocher' : 'Tout cocher'}
          style="gris"
          onPress={() => changerAcces(toutEstCoche ? [] : ACCES.map((a) => a.cle))}
        />
        {ACCES.map(({ cle: quoi, nom }) => (
          <CaseACocher
            key={quoi}
            texte={nom}
            cochee={acces.includes(quoi)}
            onPress={() =>
              changerAcces(
                acces.includes(quoi) ? acces.filter((a) => a !== quoi) : [...acces, quoi]
              )
            }
          />
        ))}
      </Carte>

      {branche && <BoutonDanger texte="Débrancher et effacer la clé" onConfirmer={debrancher} />}
      <GrosBouton texte="Retour" icone="chevron-left" style="gris" onPress={onFini} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  texte: {
    marginTop: 6,
  },
});
