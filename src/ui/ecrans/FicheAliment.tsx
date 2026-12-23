import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { enregistrerAliment, supprimerAliment } from '../../data/aliments';
import { Aliment, quantiteDeBase, Unite } from '../../domain/bouffe';
import { UNITES } from '../../domain/formats';
import { ecrirePortion, enSaisie, lireNombre } from '../../domain/textes';
import { BoutonDanger } from '../composants/BoutonDanger';
import { ChampTexte } from '../composants/ChampTexte';
import { Choix } from '../composants/Choix';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { textes } from '../theme';

type Props = {
  aliment: Aliment | null;
  // Pour un nouvel aliment : ce qu'on avait déjà tapé dans la recherche
  nomDeDepart?: string;
  // Reçoit l'aliment enregistré, ou null s'il a été supprimé
  onFini: (aliment: Aliment | null) => void;
  onAnnuler: () => void;
};

// Créer ou corriger un aliment. Avec l'étiquette du paquet sous les yeux, pas au pif.
export function FicheAliment({ aliment, nomDeDepart = '', onFini, onAnnuler }: Props) {
  const db = useSQLiteContext();
  const [nom, setNom] = useState(aliment?.nom ?? nomDeDepart);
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

    const fiche = {
      nom: nom.trim(),
      quantite,
      unite,
      kcal: kcalLues,
      proteines: proteinesLues,
      glucides: lireNombre(glucides),
      lipides: lireNombre(lipides),
    };
    const id = await enregistrerAliment(db, aliment?.id ?? null, fiche);
    onFini({ ...fiche, id });
  }

  async function supprimer() {
    if (aliment) await supprimerAliment(db, aliment.id);
    onFini(null);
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
  valeursPour: {
    marginTop: 20,
  },
});
