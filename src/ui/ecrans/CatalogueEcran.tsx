import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { chercher } from '../../domain/bouffe';
import { CATALOGUE, MUSCLES, Muscle } from '../../domain/catalogue';
import { compter } from '../../domain/textes';
import { ChampTexte } from '../composants/ChampTexte';
import { Choix } from '../composants/Choix';
import { Ecran } from '../composants/Ecran';
import { decrireExo, FicheExo } from '../composants/FicheExo';
import { GrosBouton } from '../composants/GrosBouton';
import { LigneBouton } from '../composants/LigneBouton';
import { textes } from '../theme';
import { useBoutonRetour } from '../useBoutonRetour';

type Filtre = Muscle | 'tout';

// Tous les exercices, avec leur dessin quand on les touche
export function CatalogueEcran({ onFini }: { onFini: () => void }) {
  const [recherche, setRecherche] = useState('');
  const [muscle, setMuscle] = useState<Filtre>('pecs');
  const [ouvert, setOuvert] = useState<string | null>(null);

  useBoutonRetour(onFini);

  // Une recherche regarde partout, sinon on suit le muscle choisi
  const liste =
    recherche !== ''
      ? chercher(CATALOGUE, recherche)
      : CATALOGUE.filter((exo) => muscle === 'tout' || exo.muscle === muscle);

  const filtres: Filtre[] = [...MUSCLES, 'tout'];

  return (
    <Ecran titre="Catalogue" surTitre={compter(CATALOGUE.length, 'exercice')}>
      <ChampTexte nom="Chercher" saisie={recherche} onChange={setRecherche} />
      <Choix
        options={filtres.map((valeur) => ({ valeur, nom: valeur }))}
        choisi={recherche === '' ? muscle : null}
        onChoisir={(choix) => {
          setRecherche('');
          setMuscle(choix);
        }}
      />
      <View style={styles.espace} />

      {liste.map((exo) => (
        <View key={exo.nom}>
          <LigneBouton
            nom={exo.nom}
            sousNom={decrireExo(exo)}
            onPress={() => setOuvert(ouvert === exo.nom ? null : exo.nom)}
          />
          {ouvert === exo.nom && (
            <View style={styles.fiche}>
              <FicheExo exo={exo} />
            </View>
          )}
        </View>
      ))}
      {liste.length === 0 && <Text style={textes.discret}>Rien trouvé.</Text>}

      <GrosBouton texte="Retour" icone="chevron-left" style="gris" onPress={onFini} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  espace: {
    height: 12,
  },
  fiche: {
    marginBottom: 16,
  },
});
