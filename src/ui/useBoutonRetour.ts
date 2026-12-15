import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { BackHandler } from 'react-native';

// Le bouton retour d'Android. Sans ça il quitte l'app au lieu de revenir en arrière,
// et on perd le repas qu'on venait de taper. Vécu. Deux fois. Le même soir.
export function useBoutonRetour(onRetour: () => void) {
  useFocusEffect(
    useCallback(() => {
      const oreille = BackHandler.addEventListener('hardwareBackPress', () => {
        onRetour();
        return true; // "c'est bon Android, je m'en occupe"
      });
      return () => oreille.remove();
    }, [onRetour])
  );
}
