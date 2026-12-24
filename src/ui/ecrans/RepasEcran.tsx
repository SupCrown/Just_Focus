import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { lireAliments } from '../../data/aliments';
import { enregistrerFavori } from '../../data/favoris';
import { enregistrerRepas, Repas, supprimerRepas } from '../../data/repas';
import {
  additionner,
  Aliment,
  Bilan,
  chercher,
  Ingredient,
  NOMS_DES_REPAS,
  quantiteDeBase,
  servir,
} from '../../domain/bouffe';
import { ecrireDate } from '../../domain/dates';
import { TYPES_DE_REPAS } from '../../domain/formats';
import { ecrireKcal, ecrirePortion } from '../../domain/textes';
import { AjoutRapide } from '../composants/AjoutRapide';
import { BarreObjectif } from '../composants/BarreObjectif';
import { BoutonDanger } from '../composants/BoutonDanger';
import { Carte } from '../composants/Carte';
import { ChampTexte } from '../composants/ChampTexte';
import { Choix } from '../composants/Choix';
import { ChoixQuantite } from '../composants/ChoixQuantite';
import { DeuxBoutons } from '../composants/DeuxBoutons';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { LigneBouton } from '../composants/LigneBouton';
import { textes } from '../theme';
import { useBoutonRetour } from '../useBoutonRetour';
import { decrireAliment } from './AlimentsEcran';
import { FicheAliment } from './FicheAliment';

// Au-delà, on ne cherche plus, on fait défiler en ayant faim
const MAX_RESULTATS = 6;

type Props = {
  depart: Repas;
  // Ce qui a déjà été mangé ce jour-là, sans compter ce repas
  dejaMange: Bilan;
  objectif: Bilan;
  onFini: () => void;
  onAnnuler: () => void;
};

export function RepasEcran({ depart, dejaMange, objectif, onFini, onAnnuler }: Props) {
  const db = useSQLiteContext();
  const [aliments, setAliments] = useState<Aliment[]>([]);
  const [type, setType] = useState(depart.type);
  const [assiette, setAssiette] = useState<Ingredient[]>(depart.ingredients);
  const [recherche, setRecherche] = useState('');
  // L'ingrédient dont on règle la quantité. place = sa position dans l'assiette, null si nouveau
  const [enMain, setEnMain] = useState<{ ingredient: Ingredient; place: number | null } | null>(
    null
  );
  // Ce qu'on est en train de créer au milieu du repas, si on crée quelque chose
  const [creation, setCreation] = useState<'aliment' | 'rapide' | null>(null);
  const [nomFavori, setNomFavori] = useState<string | null>(null);
  const [favoriRange, setFavoriRange] = useState(false);

  const revenir = useCallback(() => {
    if (creation) setCreation(null);
    else onAnnuler();
  }, [creation, onAnnuler]);

  useBoutonRetour(revenir);

  useEffect(() => {
    lireAliments(db).then(setAliments);
  }, [db]);

  const ceRepas = additionner(assiette);
  const trouves = chercher(aliments, recherche);
  const reste = objectif.kcal - dejaMange.kcal - ceRepas.kcal;
  // Dès qu'il y a un truc dans l'assiette, on cache les suggestions pour voir le repas
  const montrerListe = recherche !== '' || assiette.length === 0;

  // Prend un aliment "en main" pour régler sa quantité
  function prendre(aliment: Aliment) {
    setEnMain({ ingredient: servir(aliment, quantiteDeBase(aliment.unite)), place: null });
  }

  function poserUnAjoutRapide(ingredient: Ingredient) {
    setAssiette([...assiette, ingredient]);
    setCreation(null);
    setRecherche('');
    setFavoriRange(false);
  }

  function poser(ingredient: Ingredient) {
    if (!enMain) return;
    if (enMain.place === null) {
      setAssiette([...assiette, ingredient]);
    } else {
      setAssiette(assiette.map((ing, i) => (i === enMain.place ? ingredient : ing)));
    }
    setEnMain(null);
    setRecherche('');
    setFavoriRange(false);
  }

  function retirer() {
    setAssiette(assiette.filter((_, i) => i !== enMain?.place));
    setEnMain(null);
    setFavoriRange(false);
  }

  async function valider() {
    await enregistrerRepas(db, { ...depart, type, ingredients: assiette });
    onFini();
  }

  async function supprimer() {
    if (depart.id !== null) await supprimerRepas(db, depart.id);
    onFini();
  }

  async function rangerEnFavori() {
    const nom = (nomFavori ?? '').trim();
    if (nom === '') return;
    await enregistrerFavori(db, nom, assiette);
    setNomFavori(null);
    setFavoriRange(true);
  }

  if (creation === 'aliment') {
    return (
      <FicheAliment
        aliment={null}
        nomDeDepart={recherche}
        onFini={(aliment) => {
          setCreation(null);
          if (!aliment) return;
          setAliments([aliment, ...aliments]);
          prendre(aliment);
        }}
        onAnnuler={() => setCreation(null)}
      />
    );
  }

  return (
    <Ecran
      titre={depart.id === null ? 'Nouveau repas' : 'Modifier le repas'}
      surTitre={ecrireDate(depart.date)}
    >
      <Choix
        options={TYPES_DE_REPAS.map((valeur) => ({ valeur, nom: NOMS_DES_REPAS[valeur] }))}
        choisi={type}
        onChoisir={setType}
      />

      {creation === 'rapide' ? (
        <>
          <View style={styles.espace} />
          <AjoutRapide onAjouter={poserUnAjoutRapide} onAnnuler={() => setCreation(null)} />
        </>
      ) : enMain ? (
        <>
          <View style={styles.espace} />
          <ChoixQuantite
            ingredient={enMain.ingredient}
            onValider={poser}
            onRetirer={enMain.place === null ? undefined : retirer}
            onAnnuler={() => setEnMain(null)}
          />
        </>
      ) : (
        <>
          <ChampTexte nom="Ajouter un aliment" saisie={recherche} onChange={setRecherche} />
          {(montrerListe ? trouves.slice(0, MAX_RESULTATS) : []).map((aliment) => (
            <LigneBouton
              key={aliment.id}
              nom={aliment.nom}
              sousNom={decrireAliment(aliment)}
              onPress={() => prendre(aliment)}
            />
          ))}
          <Text style={[textes.discret, styles.info]}>
            {montrerListe ? expliquerRecherche(trouves.length) : ''}
          </Text>
          <DeuxBoutons
            gauche={
              <GrosBouton
                texte="Nouvel aliment"
                icone="plus"
                style="gris"
                onPress={() => setCreation('aliment')}
              />
            }
            droite={
              <GrosBouton
                texte="Ajout rapide"
                icone="lightning-bolt"
                style="gris"
                onPress={() => setCreation('rapide')}
              />
            }
          />
          <View style={styles.espace} />
        </>
      )}

      {assiette.length > 0 && (
        <Carte titre="Ce repas" icone="silverware-fork-knife" enAvant>
          {assiette.map((ing, i) => (
            <LigneBouton
              key={i}
              nom={ing.nom}
              sousNom={ecrirePortion(ing.quantite, ing.unite)}
              detail={ecrireKcal(ing.kcal)}
              onPress={() => setEnMain({ ingredient: ing, place: i })}
            />
          ))}

          <View style={styles.petitEspace} />
          <BarreObjectif
            nom="Calories"
            valeur={dejaMange.kcal}
            enPlus={ceRepas.kcal}
            objectif={objectif.kcal}
            unite="kcal"
          />
          <BarreObjectif
            nom="Protéines"
            valeur={dejaMange.proteines}
            enPlus={ceRepas.proteines}
            objectif={objectif.proteines}
            unite="g"
            petite
          />
          <Text style={[textes.courant, styles.apercu]}>
            Ce repas : +{ecrireKcal(ceRepas.kcal)} →{' '}
            {reste >= 0
              ? `il te restera ${ecrireKcal(reste)}`
              : `tu dépasses de ${ecrireKcal(-reste)}`}
          </Text>

          <GrosBouton texte="Valider le repas" icone="check-bold" onPress={valider} />
        </Carte>
      )}

      {assiette.length > 0 && nomFavori === null && !favoriRange && (
        <GrosBouton
          texte="Ajouter aux favoris"
          icone="star-outline"
          style="gris"
          onPress={() => setNomFavori('')}
        />
      )}
      {nomFavori !== null && (
        <Carte titre="Nouveau favori" icone="star">
          <ChampTexte nom="Nom du repas" saisie={nomFavori} onChange={setNomFavori} />
          <GrosBouton texte="Enregistrer le favori" onPress={rangerEnFavori} />
        </Carte>
      )}
      {favoriRange && <Text style={[textes.discret, styles.info]}>C'est dans tes favoris.</Text>}

      {depart.id !== null && <BoutonDanger texte="Supprimer le repas" onConfirmer={supprimer} />}
      {!enMain && <GrosBouton texte="Annuler" style="texte" onPress={onAnnuler} />}
    </Ecran>
  );
}

function expliquerRecherche(combien: number): string {
  if (combien === 0) return 'Pas dans la liste. Crée-le, ou mets juste les calories.';
  if (combien > MAX_RESULTATS) return `+ ${combien - MAX_RESULTATS} autres : tape un nom.`;
  return '';
}

const styles = StyleSheet.create({
  espace: {
    height: 16,
  },
  petitEspace: {
    height: 12,
  },
  info: {
    marginTop: 8,
    marginBottom: 12,
  },
  apercu: {
    marginTop: 12,
  },
});
