import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

// Écrit un fichier JSON puis ouvre le menu de partage d'Android
export async function partagerJson(nom: string, contenu: unknown) {
  const fichier = new File(Paths.cache, nom);
  fichier.create({ overwrite: true });
  fichier.write(JSON.stringify(contenu, null, 2));

  await Sharing.shareAsync(fichier.uri, { mimeType: 'application/json', dialogTitle: nom });
}

// Laisse choisir un fichier et renvoie son texte, ou null si on annule
export async function choisirFichierTexte(): Promise<string | null> {
  // On accepte tous les types : selon le téléphone, un .json est un "document",
  // du "texte" ou un "truc inconnu". On vérifie le contenu après, c'est plus sûr.
  const choix = await DocumentPicker.getDocumentAsync({ type: '*/*' });
  return choix.canceled ? null : new File(choix.assets[0].uri).text();
}
