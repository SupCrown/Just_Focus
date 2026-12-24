import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Text } from 'react-native';

import { enregistrerAliment } from '../../data/aliments';
import { Ingredient } from '../../domain/bouffe';
import { lireNombre } from '../../domain/textes';
import { textes } from '../theme';
import { Carte } from './Carte';
import { CaseACocher } from './CaseACocher';
import { ChampTexte } from './ChampTexte';
import { GrosBouton } from './GrosBouton';

type Props = {
  // Écrit en haut de la carte quand ce n'est pas aujourd'hui, pour savoir qui on remplit
  jour?: string;
  onAjouter: (ingredient: Ingredient) => void;
  onAnnuler: () => void;
};

// Juste un nom et des calories. Pour le kebab dont personne ne connaît la recette,
// et surtout pas celui qui le vend.
export function AjoutRapide({ jour, onAjouter, onAnnuler }: Props) {
  const db = useSQLiteContext();
  const [nom, setNom] = useState('');
  const [kcal, setKcal] = useState('');
  const [proteines, setProteines] = useState('');
  const [garder, setGarder] = useState(false);
  const [erreur, setErreur] = useState('');

  async function ajouter() {
    const kcalLues = lireNombre(kcal);
    if (nom.trim() === '' || kcalLues === null) {
      setErreur('Il faut un nom et des calories.');
      return;
    }

    const plat = {
      nom: nom.trim(),
      quantite: 1,
      unite: 'unité' as const,
      kcal: kcalLues,
      proteines: lireNombre(proteines) ?? 0,
    };

    const aliment_id = garder
      ? await enregistrerAliment(db, null, { ...plat, glucides: null, lipides: null })
      : null;
    onAjouter({ ...plat, aliment_id });
  }

  return (
    <Carte titre="Ajout rapide" icone="lightning-bolt" aDroite={jour} enAvant>
      <ChampTexte nom="Plat ou aliment" saisie={nom} onChange={setNom} />
      <ChampTexte nom="Calories (kcal)" saisie={kcal} onChange={setKcal} chiffres />
      <ChampTexte nom="Protéines (g, facultatif)" saisie={proteines} onChange={setProteines} chiffres />
      <CaseACocher
        texte="Le garder dans mes aliments"
        cochee={garder}
        onPress={() => setGarder(!garder)}
      />
      {erreur !== '' && <Text style={textes.alerte}>{erreur}</Text>}
      <GrosBouton texte="Ajouter" icone="check-bold" onPress={ajouter} />
      <GrosBouton texte="Annuler" style="texte" onPress={onAnnuler} />
    </Carte>
  );
}
