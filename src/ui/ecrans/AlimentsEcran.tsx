import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { lireAliments } from '../../data/aliments';
import { Favori, lireFavoris, supprimerFavori } from '../../data/favoris';
import { additionner, Aliment, chercher } from '../../domain/bouffe';
import { ecrireKcal, ecrirePortion, ecrireQuantite } from '../../domain/textes';
import { BoutonDanger } from '../composants/BoutonDanger';
import { Carte } from '../composants/Carte';
import { ChampTexte } from '../composants/ChampTexte';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { LigneBouton } from '../composants/LigneBouton';
import { textes } from '../theme';
import { useBoutonRetour } from '../useBoutonRetour';
import { FicheAliment } from './FicheAliment';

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

const styles = StyleSheet.create({
  info: {
    marginTop: 6,
  },
  petitEspace: {
    height: 8,
  },
  espace: {
    height: 24,
  },
});
