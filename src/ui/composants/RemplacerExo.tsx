import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { chercher } from '../../domain/bouffe';
import { CATALOGUE, ExoDuCatalogue, trouverEquivalents } from '../../domain/catalogue';
import { couleurs, tailles, textes } from '../theme';
import { ChampTexte } from './ChampTexte';
import { decrireExo, FicheExo } from './FicheExo';
import { GrosBouton } from './GrosBouton';
import { LigneBouton } from './LigneBouton';

const MAX_TROUVES = 8;

type Props = {
  nom: string;
  // pourToujours = on change aussi le programme, pas juste la séance du jour
  onRemplacer: (nouveau: ExoDuCatalogue, pourToujours: boolean) => void;
  onAnnuler: () => void;
};

// "La machine est prise, cassée, ou je n'ai juste pas envie" : voici les autres
export function RemplacerExo({ nom, onRemplacer, onAnnuler }: Props) {
  const [recherche, setRecherche] = useState('');
  const [choisi, setChoisi] = useState<ExoDuCatalogue | null>(null);

  if (choisi) {
    return (
      <View style={styles.bloc}>
        <Text style={textes.titre}>{choisi.nom}</Text>
        <FicheExo exo={choisi} />
        <GrosBouton
          texte="Juste aujourd'hui"
          icone="check-bold"
          onPress={() => onRemplacer(choisi, false)}
        />
        <GrosBouton
          texte="Toutes les semaines"
          icone="repeat"
          style="gris"
          onPress={() => onRemplacer(choisi, true)}
        />
        <GrosBouton texte="Voir les autres" style="texte" onPress={() => setChoisi(null)} />
      </View>
    );
  }

  const equivalents = trouverEquivalents(nom);
  // Dès qu'on tape quelque chose, on cherche dans tout le catalogue
  const liste = recherche === '' ? equivalents : chercher(CATALOGUE, recherche).slice(0, MAX_TROUVES);

  return (
    <View style={styles.bloc}>
      <Text style={textes.etiquette}>
        {recherche === '' ? 'Même muscle, même mouvement' : 'Dans tout le catalogue'}
      </Text>
      {liste.map((exo) => (
        <LigneBouton
          key={exo.nom}
          nom={exo.nom}
          sousNom={decrireExo(exo)}
          onPress={() => setChoisi(exo)}
        />
      ))}
      {liste.length === 0 && <Text style={textes.discret}>Rien. Cherche dans le catalogue :</Text>}
      <ChampTexte nom="Autre exercice" saisie={recherche} onChange={setRecherche} />
      <GrosBouton texte="Ne rien changer" style="texte" onPress={onAnnuler} />
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: {
    marginTop: 14,
    paddingTop: 14,
    borderTopColor: couleurs.bordure,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderRadius: tailles.arrondi,
  },
});
