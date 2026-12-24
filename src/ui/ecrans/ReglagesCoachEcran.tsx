import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { expliquerErreur, listerModeles } from '../../data/coach/ApiCoachProvider';
import { estOpenRouter, jeterCle, lireCle, rangerCle } from '../../data/coach/cle';
import { ecrireReglagesCoach, lireReglagesCoach } from '../../data/coach/discussion';
import { Acces, ACCES, ACCES_DE_BASE, Modele } from '../../domain/coach';
import { chercherModeles } from '../../domain/modelesDuCoach';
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
// Le même modèle n'a pas le même nom selon l'adresse. Il a fallu un point au lieu d'un tiret.
const MODELES_CONSEILLES = ['claude-opus-5-6', 'anthropic/claude-opus-5.6'];
// OpenRouter en a des centaines. Au-delà, mon pouce demande une augmentation.
const MAX_AFFICHES = 12;

// Brancher le coach : la clé, le modèle, et ce qu'il a le droit de savoir
export function ReglagesCoachEcran({ onFini }: { onFini: () => void }) {
  const db = useSQLiteContext();
  const [cle, setCle] = useState('');
  const [branche, setBranche] = useState(false);
  const [chezOpenRouter, setChezOpenRouter] = useState(false);
  const [modele, setModele] = useState<Modele | null>(null);
  const [modeles, setModeles] = useState<Modele[]>([]);
  const [recherche, setRecherche] = useState('');
  const [acces, setAcces] = useState<Acces[]>(ACCES_DE_BASE);
  const [message, setMessage] = useState('');
  const [occupe, setOccupe] = useState(false);

  useBoutonRetour(onFini);

  useEffect(() => {
    async function charger() {
      const reglages = await lireReglagesCoach(db);
      const cleRangee = await lireCle();
      setBranche(cleRangee !== null && reglages !== null);
      setChezOpenRouter(cleRangee !== null && estOpenRouter(cleRangee));
      if (!reglages) return;
      setModele(reglages.modele);
      setAcces(reglages.acces);
    }
    charger();
  }, [db]);

  // Demande la liste des modèles. Si ça marche, c'est que la clé est bonne.
  // Pendant ce temps on ne touche à rien d'autre, sinon la réponse écraserait ce que je viens de choisir.
  async function verifier(cleAEssayer: string) {
    if (occupe) return;
    setMessage('');
    setOccupe(true);
    try {
      const liste = await listerModeles(cleAEssayer);
      if (liste.length === 0) throw new Error('Cette clé ne donne accès à aucun modèle.');
      const choisi =
        liste.find((m) => m.id === modele?.id) ??
        liste.find((m) => MODELES_CONSEILLES.includes(m.id)) ??
        liste[0];

      await rangerCle(cleAEssayer);
      await ecrireReglagesCoach(db, { modele: choisi, acces });
      setModeles(liste);
      setRecherche('');
      setModele(choisi);
      setBranche(true);
      setChezOpenRouter(estOpenRouter(cleAEssayer));
      setCle('');
      setMessage(`Le coach est branché avec ${choisi.nom}. Tu peux en choisir un autre plus bas.`);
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
    if (occupe) return;
    setMessage('');
    setModele(choisi);
    setModeles([]);
    await ecrireReglagesCoach(db, { modele: choisi, acces });
  }

  async function changerAcces(nouveaux: Acces[]) {
    if (occupe) return;
    setAcces(nouveaux);
    if (modele) await ecrireReglagesCoach(db, { modele, acces: nouveaux });
  }

  async function debrancher() {
    await jeterCle();
    await ecrireReglagesCoach(db, null);
    setBranche(false);
    setChezOpenRouter(false);
    setModele(null);
    setModeles([]);
    setMessage('Clé effacée. L’app reprend ses messages écrits d’avance.');
  }

  const toutEstCoche = acces.length === ACCES.length;
  const trouves = chercherModeles(modeles, recherche);
  const service = chezOpenRouter ? 'OpenRouter' : 'Anthropic';
  const destinataire = branche ? service : 'le service de ta clé';

  return (
    <Ecran titre="Coach IA" surTitre={branche ? 'Branché' : 'Pas encore branché'}>
      <Carte titre="Clé API" icone="key-variant">
        <Text style={[textes.discret, styles.texte]}>
          Une clé OpenRouter (openrouter.ai) ou Anthropic (platform.claude.com), l'app reconnaît
          toute seule laquelle c'est. Chaque message est facturé sur ton compte là-bas, sauf avec un
          modèle gratuit. Mets une limite de dépense, c'est plus sage.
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
              sousNom={occupe ? 'Je cherche...' : (modele.prix ?? 'Toucher pour changer')}
              onPress={voirLesModeles}
            />
          ) : (
            <>
              {modeles.length > MAX_AFFICHES && (
                <ChampTexte
                  nom={chezOpenRouter ? 'Chercher un nom, ou « gratuit »' : 'Chercher un nom'}
                  saisie={recherche}
                  onChange={setRecherche}
                />
              )}
              {trouves.slice(0, MAX_AFFICHES).map((m) => (
                <LigneBouton
                  key={m.id}
                  nom={m.nom}
                  sousNom={m.prix}
                  detail={m.id === modele.id ? 'choisi' : undefined}
                  onPress={() => choisirModele(m)}
                />
              ))}
              {trouves.length === 0 && <Text style={textes.courant}>Aucun modèle à ce nom.</Text>}
              {trouves.length > MAX_AFFICHES && (
                <Text style={[textes.discret, styles.texte]}>
                  Et {trouves.length - MAX_AFFICHES} de plus. Écris un nom pour les trouver.
                </Text>
              )}
            </>
          )}
          <Text style={[textes.discret, styles.texte]}>
            {chezOpenRouter
              ? 'Les prix sont une estimation à la louche. Un petit modèle gratuit peut se tromper plus souvent, surtout pour changer un programme.'
              : 'En gros : Haiku coûte le moins cher, Sonnet est au milieu, Opus réfléchit le mieux.'}
          </Text>
        </Carte>
      )}

      <Carte titre="Ce qu'il peut voir" icone="eye-outline">
        <Text style={[textes.discret, styles.texte]}>
          Seul ce qui est coché part chez {destinataire}, quand tu lui parles ou après ton check-in.
          Ton message, lui, part toujours en entier. Sans accès au programme, il ne peut rien
          modifier.
        </Text>
        {(chezOpenRouter || !branche) && (
          <Text style={[textes.discret, styles.texte]}>
            OpenRouter transmet ensuite à l'entreprise qui fait tourner le modèle. Certaines peuvent
            garder ce qu'elles reçoivent pour entraîner leurs modèles. Ça s'interdit sur
            openrouter.ai/settings/privacy.
          </Text>
        )}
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

      {branche && !occupe && <BoutonDanger texte="Débrancher et effacer la clé" onConfirmer={debrancher} />}
      <GrosBouton texte="Retour" icone="chevron-left" style="gris" onPress={onFini} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  texte: {
    marginTop: 6,
  },
});
