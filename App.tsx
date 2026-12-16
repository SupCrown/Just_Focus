import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { Barlow_700Bold } from '@expo-google-fonts/barlow/700Bold';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { BarlowCondensed_800ExtraBold_Italic } from '@expo-google-fonts/barlow-condensed/800ExtraBold_Italic';
import { useFonts } from 'expo-font';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { NOM_DE_LA_BASE, preparerBase } from './src/data/base';
import { Navigation } from './src/ui/Navigation';
import { couleurs } from './src/ui/theme';

export default function App() {
  const [policesArrivees, policesEnFuite] = useFonts({
    Barlow_500Medium,
    Barlow_700Bold,
    BarlowCondensed_700Bold,
    BarlowCondensed_800ExtraBold_Italic,
  });

  // On attend les polices. Si elles plantent, tant pis, on affiche l'app quand même.
  if (!policesArrivees && !policesEnFuite) {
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
