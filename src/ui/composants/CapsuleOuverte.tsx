import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import {
  Capsule,
  Depuis,
  mesurerLeChemin,
  rangerCapsule,
  trouverCapsuleAOuvrir,
} from '../../data/capsules';
import { ecrireDateAvecAnnee } from '../../domain/dates';
import { compter, ecrireKg, ecrireNombre } from '../../domain/textes';
import { textes } from '../theme';
import { Carte } from './Carte';
import { GrosBouton } from './GrosBouton';

// Le jour J, la capsule s'ouvre ici. N'affiche rien les autres jours.
export function CapsuleOuverte({ date }: { date: string }) {
  const db = useSQLiteContext();
  const [capsule, setCapsule] = useState<Capsule | null>(null);
  const [depuis, setDepuis] = useState<Depuis | null>(null);

  const chercher = useCallback(async () => {
    const trouvee = await trouverCapsuleAOuvrir(db, date);
    setDepuis(trouvee && (await mesurerLeChemin(db, trouvee, date)));
    setCapsule(trouvee);
  }, [db, date]);

  useEffect(() => {
    chercher();
  }, [chercher]);

  if (!capsule || !depuis) return null;

  async function ranger(id: number) {
    await rangerCapsule(db, id);
    await chercher();
  }

  const { kgAvant, kgApres, seances, tonnage } = depuis;

  return (
    <Carte titre="Ta capsule s'ouvre" icone="lock-open-variant">
      <Text style={[textes.discret, styles.espace]}>
        Tu t'es écrit ça le {ecrireDateAvecAnnee(capsule.creee)} :
      </Text>
      <Text style={[textes.courant, styles.espace]}>{capsule.texte}</Text>
      <Text style={[textes.etiquette, styles.grandEspace]}>Depuis</Text>
      <Text style={textes.courant}>
        {compter(seances, 'séance')}, {ecrireNombre(tonnage)} kg soulevés
      </Text>
      {kgAvant !== null && kgApres !== null && (
        <Text style={textes.courant}>
          Poids : {ecrireKg(kgAvant)} → {ecrireKg(kgApres)}
        </Text>
      )}
      <GrosBouton texte="Ranger" icone="check-bold" style="gris" onPress={() => ranger(capsule.id)} />
    </Carte>
  );
}

const styles = StyleSheet.create({
  espace: {
    marginTop: 8,
  },
  grandEspace: {
    marginTop: 16,
  },
});
