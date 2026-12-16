import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { enregistrerAliment, lireAliments, supprimerAliment } from '../../data/aliments';
import { Favori, lireFavoris, supprimerFavori } from '../../data/favoris';
import { additionner, Aliment, chercher, quantiteDeBase, Unite } from '../../domain/bouffe';
import { UNITES } from '../../domain/formats';
import {
  ecrireKcal,
  ecrirePortion,
  ecrireQuantite,
  enSaisie,
  lireNombre,
} from '../../domain/textes';
import { BoutonDanger } from '../composants/BoutonDanger';
import { Carte } from '../composants/Carte';
import { ChampTexte } from '../composants/ChampTexte';
import { Choix } from '../composants/Choix';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { LigneBouton } from '../composants/LigneBouton';
import { textes } from '../theme';
import { useBoutonRetour } from '../useBoutonRetour';

// La liste des aliments et des favoris, pour corriger, ajouter et supprimer
export function AlimentsEcran({ onFini }: { onFini: () => void }) {
  const db = useSQLiteContext();
  const [aliments, setAliments] = useState<Aliment[]>([]);
  const [favoris, setFavoris] = useState<Favori[]>([]);
  const [recherche, setRecherche] = useState('');
  // Un aliment = on le corrige, 'nouveau' = on en crée un, null = on regarde la liste
  const [ouvert, setOuvert] = useState<Aliment | 'nouveau' | null>(null);

  const recharger = useCallback(async () => {
    setAliments(await lireAliments(db));
    setFavoris(await lireFavoris(db));
  }, [db]);

  useEffect(() => {
    recharger();
  }, [recharger]);

  const revenir = useCallback(() => {
    if (ouvert) setOuvert(null);
    else onFini();
  }, [ouvert, onFini]);

  useBoutonRetour(revenir);

  async function fermerEtRecharger() {
    setOuvert(null);
    await recharger();
  }

  async function oublierFavori(id: number) {
    await supprimerFavori(db, id);
    await recharger();
  }

  if (ouvert) {
    return (
      <FicheAliment
        aliment={ouvert === 'nouveau' ? null : ouvert}
        onFini={fermerEtRecharger}
        onAnnuler={revenir}
      />
    );
  }

  return (
    <Ecran titre="Mes aliments">
      <Text style={textes.discret}>
        Les valeurs de départ sont approximatives. Touche un aliment pour le corriger avec
        l'étiquette du paquet.
      </Text>
      <GrosBouton texte="Nouvel aliment" icone="plus" onPress={() => setOuvert('nouveau')} />

      <ChampTexte nom="Chercher" saisie={recherche} onChange={setRecherche} />
      <View style={styles.petitEspace} />
      {chercher(aliments, recherche).map((aliment) => (
        <LigneBouton
          key={aliment.id}
          nom={aliment.nom}
          sousNom={decrireAliment(aliment)}
          onPress={() => setOuvert(aliment)}
        />
      ))}

      <View style={styles.espace} />
      {favoris.map((favori) => (
        <Carte key={favori.id} titre={favori.nom} icone="star">
          <Text style={[textes.discret, styles.info]}>
            {favori.ingredients.map((ing) => ing.nom).join(' · ')} –{' '}
            {ecrireKcal(additionner(favori.ingredients).kcal)}
          </Text>
          <BoutonDanger texte="Supprimer ce favori" onConfirmer={() => oublierFavori(favori.id)} />
        </Carte>
      ))}

      <GrosBouton texte="Retour" icone="chevron-left" style="gris" onPress={onFini} />
    </Ecran>
  );
}

// "130 kcal · 2,7 g de protéines pour 100 g"
export function decrireAliment(a: Aliment): string {
  return `${ecrireKcal(a.kcal)} · ${ecrireQuantite(a.proteines)} g de protéines pour ${ecrirePortion(a.quantite, a.unite)}`;
}

type FicheProps = {
  aliment: Aliment | null;
  onFini: () => void;
  onAnnuler: () => void;
};

function FicheAliment({ aliment, onFini, onAnnuler }: FicheProps) {
  const db = useSQLiteContext();
  const [nom, setNom] = useState(aliment?.nom ?? '');
  const [unite, setUnite] = useState<Unite>(aliment?.unite ?? 'g');
  const [kcal, setKcal] = useState(enSaisie(aliment?.kcal ?? null));
  const [proteines, setProteines] = useState(enSaisie(aliment?.proteines ?? null));
  const [glucides, setGlucides] = useState(enSaisie(aliment?.glucides ?? null));
  const [lipides, setLipides] = useState(enSaisie(aliment?.lipides ?? null));
  const [erreur, setErreur] = useState('');

  const quantite = aliment?.quantite ?? quantiteDeBase(unite);

  async function enregistrer() {
    const kcalLues = lireNombre(kcal);
    const proteinesLues = lireNombre(proteines);

    if (nom.trim() === '' || kcalLues === null || proteinesLues === null) {
      setErreur('Il faut au moins un nom, les calories et les protéines.');
      return;
    }

    await enregistrerAliment(db, aliment?.id ?? null, {
      nom: nom.trim(),
      quantite,
      unite,
      kcal: kcalLues,
      proteines: proteinesLues,
      glucides: lireNombre(glucides),
      lipides: lireNombre(lipides),
    });
    onFini();
  }

  async function supprimer() {
    if (aliment) await supprimerAliment(db, aliment.id);
    onFini();
  }

  return (
    <Ecran titre={aliment ? 'Corriger' : 'Nouvel aliment'}>
      <ChampTexte nom="Nom" saisie={nom} onChange={setNom} />

      {/* L'unité ne se change pas après coup : un favori avec 250 g de riz
          deviendrait un favori avec 250 riz. */}
      {!aliment && (
        <Choix
          options={UNITES.map((u) => ({ valeur: u, nom: `pour ${quantiteDeBase(u)} ${u}` }))}
          choisi={unite}
          onChoisir={setUnite}
        />
      )}

      <Text style={[textes.etiquette, styles.valeursPour]}>
        Valeurs pour {ecrirePortion(quantite, unite)}
      </Text>
      <ChampTexte nom="Calories (kcal)" saisie={kcal} onChange={setKcal} chiffres />
      <ChampTexte nom="Protéines (g)" saisie={proteines} onChange={setProteines} chiffres />
      <ChampTexte nom="Glucides (g, facultatif)" saisie={glucides} onChange={setGlucides} chiffres />
      <ChampTexte nom="Lipides (g, facultatif)" saisie={lipides} onChange={setLipides} chiffres />

      {erreur !== '' && <Text style={textes.alerte}>{erreur}</Text>}
      <GrosBouton texte="Enregistrer" icone="check-bold" onPress={enregistrer} />
      {aliment && <BoutonDanger texte="Supprimer cet aliment" onConfirmer={supprimer} />}
      <GrosBouton texte="Annuler" style="texte" onPress={onAnnuler} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  info: {
    marginTop: 6,
  },
  valeursPour: {
    marginTop: 20,
  },
  petitEspace: {
    height: 8,
  },
  espace: {
    height: 24,
  },
});
