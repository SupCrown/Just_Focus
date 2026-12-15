import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { useFonts } from 'expo-font';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { NOM_DE_LA_BASE, preparerBase } from './src/data/base';
import { Navigation } from './src/ui/Navigation';
import { couleurs } from './src/ui/theme';

export default function App() {
  const [policeArrivee, policeEnFuite] = useFonts({ BarlowCondensed_700Bold });

  // On attend la police. Si elle plante, tant pis, on affiche l'app quand même.
  if (!policeArrivee && !policeEnFuite) {
    return <View style={{ flex: 1, backgroundColor: couleurs.fond }} />;
  }

  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName={NOM_DE_LA_BASE} onInit={preparerBase}>
        <Navigation />
      </SQLiteProvider>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
