import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { choisirFichierTexte, partagerJson } from '../../data/fichiers';
import { programmerRappels } from '../../data/notifications';
import {
  lireSauvegarde,
  Sauvegarde,
  toutRestaurer,
  toutSauvegarder,
} from '../../data/sauvegarde';
import { compterUnDePlus } from '../../data/succes';
import { ecrireDate } from '../../domain/dates';
import { compter } from '../../domain/textes';
import { textes } from '../theme';
import { BoutonDanger } from './BoutonDanger';
import { Carte } from './Carte';
import { GrosBouton } from './GrosBouton';

// Pour le jour où mon téléphone tombera dans les toilettes de la salle. Ça arrivera.
export function CarteSauvegarde({ onRestauree }: { onRestauree: () => void }) {
  const db = useSQLiteContext();
  const [message, setMessage] = useState('');
  // La sauvegarde choisie, en attente de confirmation
  const [choisie, setChoisie] = useState<Sauvegarde | null>(null);

  async function tenter(action: () => Promise<void>) {
    setMessage('');
    try {
      await action();
    } catch (erreur) {
      setMessage(erreur instanceof Error ? erreur.message : String(erreur));
    }
  }

  async function sauvegarder() {
    const sauvegarde = await toutSauvegarder(db);
    await partagerJson(`sauvegarde_${sauvegarde.date}.json`, sauvegarde);
    await compterUnDePlus(db, 'sauvegardes');
  }

  async function choisir() {
    const texte = await choisirFichierTexte();
    if (texte !== null) setChoisie(await lireSauvegarde(db, texte));
  }

  async function restaurer() {
    if (!choisie) return;
    await toutRestaurer(db, choisie);
    await programmerRappels(db);
    setChoisie(null);
    setMessage('Tout est revenu.');
    onRestauree();
  }

  return (
    <Carte titre="Sauvegarde" icone="content-save">
      {choisie ? (
        <>
          <Text style={[textes.courant, styles.texte]}>{resumer(choisie)}</Text>
          <Text style={textes.discret}>
            Elle va remplacer tout ce qu'il y a dans l'app en ce moment.
          </Text>
          <BoutonDanger texte="Remplacer mes données" onConfirmer={() => tenter(restaurer)} />
          <GrosBouton texte="Annuler" style="gris" onPress={() => setChoisie(null)} />
        </>
      ) : (
        <>
          <Text style={[textes.discret, styles.texte]}>
            Rien n'est copié sur internet. Range un fichier ailleurs de temps en temps : si tu
            perds le téléphone, c'est le seul moyen de tout retrouver.
          </Text>
          <GrosBouton
            texte="Sauvegarder tout"
            icone="content-save"
            style="gris"
            onPress={() => tenter(sauvegarder)}
          />
          <GrosBouton
            texte="Restaurer"
            icone="backup-restore"
            style="texte"
            onPress={() => tenter(choisir)}
          />
        </>
      )}
      {message !== '' && <Text style={[textes.courant, styles.texte]}>{message}</Text>}
    </Carte>
  );
}

// "Mardi 15 décembre : 12 séances, 40 repas"
function resumer({ date, tables }: Sauvegarde): string {
  return `${ecrireDate(date)} : ${compter(tables.seances.length, 'séance')}, ${tables.repas.length} repas`;
}

const styles = StyleSheet.create({
  texte: {
    marginTop: 8,
  },
});
