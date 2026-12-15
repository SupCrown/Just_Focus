import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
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
import { TYPES_DE_REPAS } from '../../domain/formats';
import { ecrireKcal, ecrirePortion } from '../../domain/textes';
import { BarreObjectif } from '../composants/BarreObjectif';
import { BoutonDanger } from '../composants/BoutonDanger';
import { Carte } from '../composants/Carte';
import { ChampTexte } from '../composants/ChampTexte';
import { Choix } from '../composants/Choix';
import { ChoixQuantite } from '../composants/ChoixQuantite';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { LigneBouton } from '../composants/LigneBouton';
import { couleurs } from '../theme';
import { useBoutonRetour } from '../useBoutonRetour';

// Au-delà, on ne cherche plus, on fait défiler en ayant faim
const MAX_RESULTATS = 6;

type Props = {
  depart: Repas;
  // Ce qui a déjà été mangé ce jour-là, sans compter ce repas
  dejaMange: Bilan;
  objectif: Bilan;
  onFini: () => void;
};

export function RepasEcran({ depart, dejaMange, objectif, onFini }: Props) {
  const db = useSQLiteContext();
  const [aliments, setAliments] = useState<Aliment[]>([]);
  const [type, setType] = useState(depart.type);
  const [assiette, setAssiette] = useState<Ingredient[]>(depart.ingredients);
  const [recherche, setRecherche] = useState('');
  // L'ingrédient dont on règle la quantité. place = sa position dans l'assiette, null si nouveau
  const [enMain, setEnMain] = useState<{ ingredient: Ingredient; place: number | null } | null>(
    null
  );
  const [nomFavori, setNomFavori] = useState<string | null>(null);
  const [favoriRange, setFavoriRange] = useState(false);

  useBoutonRetour(onFini);

  useEffect(() => {
    lireAliments(db).then(setAliments);
  }, [db]);

  const ceRepas = additionner(assiette);
  const trouves = chercher(aliments, recherche);
  const reste = objectif.kcal - dejaMange.kcal - ceRepas.kcal;
  // Dès qu'il y a un truc dans l'assiette, on cache les suggestions pour voir le repas
  const montrerListe = recherche !== '' || assiette.length === 0;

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

  return (
    <Ecran titre={depart.id === null ? 'Nouveau repas' : 'Modifier le repas'}>
      <Choix
        options={TYPES_DE_REPAS.map((valeur) => ({ valeur, nom: NOMS_DES_REPAS[valeur] }))}
        choisi={type}
        onChoisir={setType}
      />

      {enMain ? (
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
              detail={`${ecrireKcal(aliment.kcal)} / ${ecrirePortion(aliment.quantite, aliment.unite)}`}
              onPress={() =>
                setEnMain({
                  ingredient: servir(aliment, quantiteDeBase(aliment.unite)),
                  place: null,
                })
              }
            />
          ))}
          <Text style={styles.info}>
            {montrerListe ? expliquerRecherche(trouves.length) : ''}
          </Text>
        </>
      )}

      {assiette.length > 0 && (
        <Carte titre="Ce repas">
          {assiette.map((ing, i) => (
            <LigneBouton
              key={i}
              nom={`${ing.nom} – ${ecrirePortion(ing.quantite, ing.unite)}`}
              detail={ecrireKcal(ing.kcal)}
              onPress={() => setEnMain({ ingredient: ing, place: i })}
            />
          ))}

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
          <Text style={styles.apercu}>
            Ce repas : +{ecrireKcal(ceRepas.kcal)} →{' '}
            {reste >= 0
              ? `il te restera ${ecrireKcal(reste)}`
              : `tu dépasses de ${ecrireKcal(-reste)}`}
          </Text>

          <GrosBouton texte="Valider le repas" onPress={valider} />
        </Carte>
      )}

      {assiette.length > 0 && nomFavori === null && !favoriRange && (
        <GrosBouton texte="Ajouter aux favoris" discret onPress={() => setNomFavori('')} />
      )}
      {nomFavori !== null && (
        <Carte titre="Nouveau favori">
          <ChampTexte nom="Nom du repas" saisie={nomFavori} onChange={setNomFavori} />
          <GrosBouton texte="Enregistrer le favori" onPress={rangerEnFavori} />
        </Carte>
      )}
      {favoriRange && <Text style={styles.info}>C'est dans tes favoris.</Text>}

      {depart.id !== null && <BoutonDanger texte="Supprimer le repas" onConfirmer={supprimer} />}
      {!enMain && <GrosBouton texte="Annuler" discret onPress={onFini} />}
    </Ecran>
  );
}

function expliquerRecherche(combien: number): string {
  if (combien === 0) return 'Rien trouvé. Tu peux le créer dans "Mes aliments".';
  if (combien > MAX_RESULTATS) return `+ ${combien - MAX_RESULTATS} autres : tape un nom.`;
  return '';
}

const styles = StyleSheet.create({
  espace: {
    height: 16,
  },
  info: {
    color: couleurs.texteDiscret,
    fontSize: 15,
    marginTop: 8,
    marginBottom: 16,
  },
  apercu: {
    color: couleurs.texte,
    fontSize: 16,
    marginTop: 12,
  },
});
