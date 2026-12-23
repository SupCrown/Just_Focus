import * as SecureStore from 'expo-secure-store';

// La clé API vit dans le coffre chiffré du téléphone. Pas dans la base, pas dans les sauvegardes,
// et surtout pas dans le code. Celle-là, si elle fuit, c'est ma carte bleue qui pleure.
const NOM_DANS_LE_COFFRE = 'cle-api-coach';

export function lireCle(): Promise<string | null> {
  return SecureStore.getItemAsync(NOM_DANS_LE_COFFRE);
}

export function rangerCle(cle: string): Promise<void> {
  return SecureStore.setItemAsync(NOM_DANS_LE_COFFRE, cle);
}

export function jeterCle(): Promise<void> {
  return SecureStore.deleteItemAsync(NOM_DANS_LE_COFFRE);
}
