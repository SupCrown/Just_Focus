import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { enregistrerMesure } from '../../data/mesures';
import {
  adopterPlan,
  ecrireReponses,
  lireReponses,
  MesReponses,
  planDeJosua,
} from '../../data/programmes';
import { ecrireProfil, lireProfil } from '../../data/reglages';
import { aujourdhui, lundiDe, NOMS_DES_JOURS } from '../../domain/dates';
import { calculerDiete, Corps } from '../../domain/diete';
import { estUnJourDeRepos } from '../../domain/formats';
import {
  But,
  fabriquerPlan,
  Focus,
  Lieu,
  Niveau,
  NOMBRES_DE_SEANCES,
  NOMS_DES_BUTS,
  Reponses,
} from '../../domain/programme';
import { estimerMinutes } from '../../domain/seance';
import { ecrireKcal, enSaisie, lireEntier, lireNombre } from '../../domain/textes';
import { BarreBlocs } from '../composants/BarreBlocs';
import { Carte } from '../composants/Carte';
import { ChampTexte } from '../composants/ChampTexte';
import { Choix } from '../composants/Choix';
import { Ecran } from '../composants/Ecran';
import { GrandChoix, Option } from '../composants/GrandChoix';
import { GrosBouton } from '../composants/GrosBouton';
import { textes } from '../theme';

const BUTS: Option<But>[] = [
  { valeur: 'muscle', nom: NOMS_DES_BUTS.muscle, detail: 'Un peu plus à manger, du lourd et du volume', icone: 'arm-flex' },
  { valeur: 'force', nom: NOMS_DES_BUTS.force, detail: 'Peu de reps, longs repos, grosses charges', icone: 'weight-lifter' },
  { valeur: 'seche', nom: NOMS_DES_BUTS.seche, detail: 'Perdre du gras en gardant le muscle', icone: 'fire' },
  { valeur: 'forme', nom: NOMS_DES_BUTS.forme, detail: 'Un peu de tout, et du cardio', icone: 'heart-pulse' },
];

const FOCUS: Focus[] = ['équilibré', 'pecs', 'dos', 'épaules', 'bras', 'jambes', 'fessiers', 'abdos'];

const LIEUX: Option<Lieu>[] = [
  { valeur: 'salle', nom: 'En salle', detail: 'Barres, machines et poulies', icone: 'dumbbell' },
  { valeur: 'haltères', nom: 'Chez moi avec des haltères', detail: 'Un banc, c’est encore mieux', icone: 'home' },
  { valeur: 'corps', nom: 'Sans matériel', detail: 'Le poids du corps, et une barre de traction', icone: 'human-handsup' },
];

const NIVEAUX: { valeur: Niveau; nom: string }[] = [
  { valeur: 'débutant', nom: 'Je débute' },
  { valeur: 'habitué', nom: 'J’ai l’habitude' },
];

const SEXES: { valeur: Corps['sexe']; nom: string }[] = [
  { valeur: 'homme', nom: 'Homme' },
  { valeur: 'femme', nom: 'Femme' },
  { valeur: 'autre', nom: 'Je passe' },
];

const NOMBRE_D_ETAPES = 5;

type Props = {
  onFini: () => void;
  // Présent quand on refait son programme depuis les réglages
  onAnnuler?: () => void;
};

// Les questions du début. Moins long qu'un formulaire de la CAF, promis.
export function PremierLancement({ onFini, onAnnuler }: Props) {
  const db = useSQLiteContext();
  // 0 = l'accueil, ensuite une question par étape
  const [etape, setEtape] = useState(0);
  const [reponses, setReponses] = useState<Reponses>({
    but: 'muscle',
    seances: 4,
    focus: 'équilibré',
    lieu: 'salle',
    niveau: 'habitué',
  });
  const [prenom, setPrenom] = useState('');
  const [sexe, setSexe] = useState<Corps['sexe'] | null>(null);
  const [age, setAge] = useState('');
  const [taille, setTaille] = useState('');
  const [poids, setPoids] = useState('');
  const [erreur, setErreur] = useState('');

  // Si on a déjà répondu un jour, on repart de là
  useEffect(() => {
    async function remplir() {
      const avant = await lireReponses(db);
      const profil = await lireProfil(db);
      if (profil.age) setPrenom(profil.prenom);
      setAge(enSaisie(profil.age));
      setTaille(enSaisie(profil.taille));
      if (!avant) return;
      setReponses(avant.reponses);
      setSexe(avant.corps.sexe);
      setPoids(enSaisie(avant.corps.poidsKg));
    }
    remplir();
  }, [db]);

  function repondre(morceau: Partial<Reponses>) {
    setReponses({ ...reponses, ...morceau });
  }

  const corps = lireCorps({ sexe, age, taille, poids });
  const lundi = lundiDe(aujourdhui());

  async function prendreJosua() {
    await ecrireReponses(db, null);
    await adopterPlan(db, planDeJosua(lundi));
    onFini();
  }

  async function valider(mesReponses: NonNullable<MesReponses>) {
    const diete = calculerDiete(mesReponses.corps, reponses.but, reponses.seances);
    await ecrireReponses(db, mesReponses);
    await ecrireProfil(db, {
      prenom: prenom.trim() || 'Moi',
      age: mesReponses.corps.age,
      taille: mesReponses.corps.tailleCm,
    });
    await enregistrerMesure(db, {
      date: aujourdhui(),
      poids_kg: mesReponses.corps.poidsKg,
      tour_de_taille_cm: null,
    });
    await adopterPlan(db, fabriquerPlan(reponses, lundi, diete));
    onFini();
  }

  function suivant() {
    if (etape === 4 && !corps) {
      setErreur('Remplis tout, avec des vrais chiffres. Ça reste sur ton téléphone.');
      return;
    }
    setErreur('');
    setEtape(etape + 1);
  }

  if (etape === 0) {
    return (
      <Ecran titre="Just Focus" surTitre={onAnnuler ? 'Nouveau programme' : 'Bienvenue'}>
        <Text style={[textes.courant, styles.intro]}>
          Quelques questions, et l'app te prépare un programme et tes calories. Tes réponses
          restent sur ton téléphone.
        </Text>
        <GrosBouton texte="Créer mon programme" icone="play" onPress={() => setEtape(1)} />
        <GrosBouton texte="Profil Josua" icone="account" style="gris" onPress={prendreJosua} />
        <Text style={[textes.discret, styles.aide]}>
          Le profil Josua, c'est un programme tout prêt : 5 séances par semaine, reprise et sèche
          légère, 2 350 kcal.
        </Text>
        {onAnnuler && <GrosBouton texte="Annuler" style="texte" onPress={onAnnuler} />}
      </Ecran>
    );
  }

  return (
    <Ecran titre={TITRES[etape - 1]} surTitre={`Étape ${etape} sur ${NOMBRE_D_ETAPES}`}>
      <View style={styles.avancement}>
        <BarreBlocs rempli={etape / NOMBRE_D_ETAPES} blocs={NOMBRE_D_ETAPES} hauteur={8} />
      </View>

      {etape === 1 && (
        <GrandChoix
          options={BUTS}
          choisi={reponses.but}
          onChoisir={(but) => repondre({ but })}
        />
      )}

      {etape === 2 && (
        <>
          <Text style={textes.etiquette}>Séances par semaine</Text>
          <Choix
            options={NOMBRES_DE_SEANCES.map((n) => ({ valeur: n, nom: String(n) }))}
            choisi={reponses.seances}
            onChoisir={(seances) => repondre({ seances })}
          />
          <Text style={[textes.etiquette, styles.question]}>Ton niveau</Text>
          <Choix
            options={NIVEAUX}
            choisi={reponses.niveau}
            onChoisir={(niveau) => repondre({ niveau })}
          />
          <Text style={[textes.etiquette, styles.question]}>Un muscle à mettre en avant</Text>
          <Choix
            options={FOCUS.map((valeur) => ({ valeur, nom: valeur }))}
            choisi={reponses.focus}
            onChoisir={(focus) => repondre({ focus })}
          />
        </>
      )}

      {etape === 3 && (
        <GrandChoix
          options={LIEUX}
          choisi={reponses.lieu}
          onChoisir={(lieu) => repondre({ lieu })}
        />
      )}

      {etape === 4 && (
        <>
          <Text style={textes.discret}>Pour calculer tes calories et tes protéines.</Text>
          <ChampTexte nom="Prénom (facultatif)" saisie={prenom} onChange={setPrenom} />
          <Choix options={SEXES} choisi={sexe} onChoisir={setSexe} />
          <ChampTexte nom="Âge" saisie={age} onChange={setAge} chiffres />
          <ChampTexte nom="Taille (cm)" saisie={taille} onChange={setTaille} chiffres />
          <ChampTexte nom="Poids (kg)" saisie={poids} onChange={setPoids} chiffres />
        </>
      )}

      {etape === 5 && corps && (
        <Resume reponses={reponses} corps={corps} lundi={lundi} />
      )}

      {erreur !== '' && <Text style={textes.alerte}>{erreur}</Text>}
      {etape < NOMBRE_D_ETAPES && (
        <GrosBouton texte="Suivant" icone="chevron-right" onPress={suivant} />
      )}
      {etape === NOMBRE_D_ETAPES && corps && (
        <GrosBouton
          texte="C'est parti"
          icone="check-bold"
          onPress={() => valider({ reponses, corps })}
        />
      )}
      <GrosBouton texte="Retour" style="texte" onPress={() => setEtape(etape - 1)} />
    </Ecran>
  );
}

const TITRES = ['Ton but', 'Ta semaine', 'Ton matériel', 'Ton corps', 'Ton programme'];

// Montre le programme avant de l'accepter
function Resume({ reponses, corps, lundi }: { reponses: Reponses; corps: Corps; lundi: string }) {
  const diete = calculerDiete(corps, reponses.but, reponses.seances);
  const plan = fabriquerPlan(reponses, lundi, diete);

  return (
    <>
      <Carte titre="Par jour" icone="food-drumstick">
        <Text style={textes.courant}>
          {ecrireKcal(diete.kcal)} et {diete.proteines} g de protéines
        </Text>
        <Text style={textes.discret}>
          C'est une estimation. Pèse-toi 2 semaines et ajuste dans les réglages si besoin.
        </Text>
        {diete.attention !== '' && <Text style={textes.alerte}>{diete.attention}</Text>}
      </Carte>

      {plan.days
        .filter((jour) => !estUnJourDeRepos(jour))
        .map((jour) => (
          <Carte
            key={jour.weekday}
            titre={`${NOMS_DES_JOURS[jour.weekday]} : ${jour.session}`}
            aDroite={`~${estimerMinutes(jour)} min`}
          >
            <Text style={textes.discret}>{jour.exercises.map((exo) => exo.name).join(' · ')}</Text>
          </Carte>
        ))}
    </>
  );
}

type Saisies = { sexe: Corps['sexe'] | null; age: string; taille: string; poids: string };

// null tant qu'il manque quelque chose ou que les chiffres sont n'importe quoi
function lireCorps({ sexe, age, taille, poids }: Saisies): Corps | null {
  const corps = { age: lireEntier(age), tailleCm: lireEntier(taille), poidsKg: lireNombre(poids) };
  if (!sexe || !corps.age || !corps.tailleCm || !corps.poidsKg) return null;
  if (corps.age < 13 || corps.age > 100) return null;
  if (corps.tailleCm < 120 || corps.tailleCm > 230) return null;
  if (corps.poidsKg < 30 || corps.poidsKg > 300) return null;
  return { sexe, age: corps.age, tailleCm: corps.tailleCm, poidsKg: corps.poidsKg };
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: 12,
  },
  aide: {
    marginTop: 10,
  },
  avancement: {
    marginBottom: 20,
  },
  question: {
    marginTop: 22,
  },
});
