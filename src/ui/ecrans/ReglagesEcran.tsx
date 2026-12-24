import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { autoriserNotifs, programmerRappels } from '../../data/notifications';
import { trouverPlan } from '../../data/plans';
import {
  ecrireObjectif,
  ecrireProfil,
  ecrireRappels,
  lireObjectif,
  lireProfil,
  lireRappels,
  Profil,
} from '../../data/reglages';
import { Bilan } from '../../domain/bouffe';
import { aujourdhui } from '../../domain/dates';
import { CoachPlan } from '../../domain/formats';
import { CleRappel, NOMS_DES_RAPPELS, Rappel, Rappels } from '../../domain/rappels';
import { enSaisie, lireEntier, lireNombre } from '../../domain/textes';
import { Carte } from '../composants/Carte';
import { CarteCoach } from '../composants/CarteCoach';
import { CarteMontre } from '../composants/CarteMontre';
import { CarteSauvegarde } from '../composants/CarteSauvegarde';
import { ChampTexte } from '../composants/ChampTexte';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { ReglageRappel } from '../composants/ReglageRappel';
import { textes } from '../theme';
import { useBoutonRetour } from '../useBoutonRetour';
import { PremierLancement } from './PremierLancement';
import { ReglagesCoachEcran } from './ReglagesCoachEcran';

type ToutesLesInfos = {
  plan: CoachPlan;
  objectif: Bilan;
  profil: Profil;
  rappels: Rappels;
  notifsAutorisees: boolean;
};

export function ReglagesEcran() {
  const db = useSQLiteContext();
  const [infos, setInfos] = useState<ToutesLesInfos | null>(null);
  const [refaire, setRefaire] = useState(false);
  const [reglerCoach, setReglerCoach] = useState(false);

  const annulerRefaire = useCallback(() => setRefaire(false), []);
  const fermerCoach = useCallback(() => setReglerCoach(false), []);

  const recharger = useCallback(async () => {
    const plan = await trouverPlan(db, aujourdhui());
    if (!plan) return;
    setInfos({
      plan,
      objectif: await lireObjectif(db, plan),
      profil: await lireProfil(db),
      rappels: await lireRappels(db),
      notifsAutorisees: await autoriserNotifs().catch(() => false),
    });
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      recharger();
    }, [recharger])
  );

  if (!infos) {
    return <Ecran titre="Réglages" surTitre="Just Focus">{null}</Ecran>;
  }

  async function changerRappel(cle: CleRappel, rappel: Rappel) {
    if (!infos) return;
    const rappels = { ...infos.rappels, [cle]: rappel };
    setInfos({ ...infos, rappels });
    await ecrireRappels(db, rappels);
    await programmerRappels(db);
  }

  if (reglerCoach) {
    return <ReglagesCoachEcran onFini={fermerCoach} />;
  }

  if (refaire) {
    return (
      <RefaireProgramme
        onFini={() => {
          setRefaire(false);
          recharger();
        }}
        onAnnuler={annulerRefaire}
      />
    );
  }

  const cles = Object.keys(infos.rappels) as CleRappel[];

  return (
    <Ecran titre="Réglages" surTitre="Just Focus">
      <CarteCoach onNouveauPlan={recharger} onReglerLeCoach={() => setReglerCoach(true)} />

      <CarteMontre />

      <Carte titre="Programme" icone="clipboard-text-outline">
        <Text style={[textes.discret, styles.texte]}>
          Change de but, de nombre de séances ou de focus. L'ancien programme reste archivé et ton
          historique ne bouge pas.
        </Text>
        <GrosBouton
          texte="Refaire mon programme"
          icone="refresh"
          style="gris"
          onPress={() => setRefaire(true)}
        />
      </Carte>

      <CarteObjectif
        // Si l'objectif change ailleurs (nouveau plan), les champs repartent avec les bons chiffres
        key={`${infos.objectif.kcal}-${infos.objectif.proteines}`}
        depart={infos.objectif}
        onEnregistrer={(objectif) => ecrireObjectif(db, infos.plan, objectif)}
      />

      <Carte titre="Rappels" icone="bell-outline">
        {!infos.notifsAutorisees && (
          <Text style={textes.alerte}>
            Les notifications sont bloquées. Autorise-les dans les réglages du téléphone.
          </Text>
        )}
        {cles.map((cle) => (
          <ReglageRappel
            key={cle}
            nom={NOMS_DES_RAPPELS[cle]}
            rappel={infos.rappels[cle]}
            onChange={(rappel) => changerRappel(cle, rappel)}
          />
        ))}
        <Text style={[textes.discret, styles.texte]}>
          Les rappels de gourde s'arrêtent si tu n'ouvres pas l'app pendant 2 semaines.
        </Text>
      </Carte>

      <CarteProfil
        // Même astuce : une restauration change le profil, donc on repart de zéro
        key={`${infos.profil.prenom}-${infos.profil.age}-${infos.profil.taille}`}
        depart={infos.profil}
        onEnregistrer={(profil) => ecrireProfil(db, profil)}
      />

      <CarteSauvegarde onRestauree={recharger} />
    </Ecran>
  );
}

// Les mêmes questions qu'au début, avec le bouton retour d'Android en plus
function RefaireProgramme(props: { onFini: () => void; onAnnuler: () => void }) {
  useBoutonRetour(props.onAnnuler);
  return <PremierLancement {...props} />;
}

type ObjectifProps = { depart: Bilan; onEnregistrer: (objectif: Bilan) => void };

function CarteObjectif({ depart, onEnregistrer }: ObjectifProps) {
  const [kcal, setKcal] = useState(enSaisie(depart.kcal));
  const [proteines, setProteines] = useState(enSaisie(depart.proteines));
  const [message, setMessage] = useState('');

  function enregistrer() {
    const objectif = { kcal: lireNombre(kcal) ?? 0, proteines: lireNombre(proteines) ?? 0 };
    if (objectif.kcal <= 0 || objectif.proteines <= 0) {
      setMessage('Il faut deux nombres plus grands que zéro.');
      return;
    }
    setMessage('Enregistré.');
    onEnregistrer(objectif);
  }

  return (
    <Carte titre="Objectifs du jour" icone="target">
      <ChampTexte nom="Calories (kcal)" saisie={kcal} onChange={setKcal} chiffres />
      <ChampTexte nom="Protéines (g)" saisie={proteines} onChange={setProteines} chiffres />
      <Text style={[textes.discret, styles.texte]}>Le prochain plan importé remplacera ces chiffres.</Text>
      {message !== '' && <Text style={[textes.courant, styles.texte]}>{message}</Text>}
      <GrosBouton texte="Enregistrer les objectifs" style="gris" onPress={enregistrer} />
    </Carte>
  );
}

type ProfilProps = { depart: Profil; onEnregistrer: (profil: Profil) => void };

function CarteProfil({ depart, onEnregistrer }: ProfilProps) {
  const [prenom, setPrenom] = useState(depart.prenom);
  const [age, setAge] = useState(enSaisie(depart.age));
  const [taille, setTaille] = useState(enSaisie(depart.taille));
  const [message, setMessage] = useState('');

  function enregistrer() {
    const profil = { prenom: prenom.trim(), age: lireEntier(age), taille: lireEntier(taille) };
    if (profil.prenom === '' || !profil.age || !profil.taille) {
      setMessage('Remplis les trois cases.');
      return;
    }
    setMessage('Enregistré.');
    onEnregistrer(profil);
  }

  return (
    <Carte titre="Profil" icone="account">
      <Text style={[textes.discret, styles.texte]}>Sert seulement à remplir le fichier d'export.</Text>
      <ChampTexte nom="Prénom" saisie={prenom} onChange={setPrenom} />
      <ChampTexte nom="Âge" saisie={age} onChange={setAge} chiffres />
      <ChampTexte nom="Taille (cm)" saisie={taille} onChange={setTaille} chiffres />
      {message !== '' && <Text style={[textes.courant, styles.texte]}>{message}</Text>}
      <GrosBouton texte="Enregistrer le profil" style="gris" onPress={enregistrer} />
    </Carte>
  );
}

const styles = StyleSheet.create({
  texte: {
    marginTop: 10,
  },
});
