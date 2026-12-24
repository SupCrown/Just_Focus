import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { autoriserNotifs, programmerRappels } from '../data/notifications';
import { programmeExiste } from '../data/programmes';
import { AujourdhuiEcran } from './ecrans/AujourdhuiEcran';
import { BouffeEcran } from './ecrans/BouffeEcran';
import { HistoriqueEcran } from './ecrans/HistoriqueEcran';
import { PremierLancement } from './ecrans/PremierLancement';
import { ReglagesEcran } from './ecrans/ReglagesEcran';
import { SeanceEcran } from './ecrans/SeanceEcran';
import { Icone, NomIcone } from './composants/Icone';
import { SanteProvider } from './SanteProvider';
import { couleurs, polices, tailles } from './theme';
import { useDateDuJour } from './useDateDuJour';

// Les onglets qui existent, et ce qu'on peut leur demander en les ouvrant
export type ListeOnglets = {
  Aujourdhui: undefined;
  Seance: undefined;
  // La date du jour à ouvrir, sinon c'est aujourd'hui
  Bouffe: { date: string } | undefined;
  Historique: undefined;
  Reglages: undefined;
};

const Onglets = createBottomTabNavigator<ListeOnglets>();

// On part du thème sombre déjà fait et on remplace les couleurs.
const themeSalleDeSport = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: couleurs.jauneQuiPique,
    background: couleurs.fond,
    card: couleurs.fond,
    text: couleurs.texte,
    border: couleurs.fondCarte,
  },
};

// L'icône d'un onglet : noire sur un bloc jaune quand on est dessus, grise sinon
function icone(nom: NomIcone) {
  return ({ focused }: { focused: boolean }) => (
    <View style={[styles.icone, focused && styles.iconeActive]}>
      <Icone nom={nom} couleur={focused ? couleurs.fond : couleurs.texteDiscret} />
    </View>
  );
}

export function Navigation() {
  // Les boutons Android en bas mangent un peu de place, il faut leur en laisser
  const placeDuBas = useSafeAreaInsets().bottom;
  const db = useSQLiteContext();
  const date = useDateDuJour();
  // null = on n'a pas encore regardé
  const [programmePret, setProgrammePret] = useState<boolean | null>(null);

  useEffect(() => {
    programmeExiste(db).then(setProgrammePret);
  }, [db]);

  const commencer = useCallback(() => setProgrammePret(true), []);

  // Au démarrage et à chaque nouveau jour : on remet les rappels à jour
  useEffect(() => {
    autoriserNotifs()
      .catch((erreur) => console.warn('Notifs non autorisées', erreur))
      .finally(() => programmerRappels(db));
  }, [db, date]);

  if (programmePret === null) {
    return <View style={styles.fond} />;
  }

  if (!programmePret) {
    return <PremierLancement onFini={commencer} />;
  }

  return (
    <SanteProvider>
      <NavigationContainer theme={themeSalleDeSport}>
        <Onglets.Navigator
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: couleurs.texte,
            tabBarInactiveTintColor: couleurs.texteDiscret,
            tabBarStyle: {
              height: 64 + placeDuBas,
              backgroundColor: couleurs.fondCarte,
              borderTopWidth: 0,
            },
            tabBarLabelPosition: 'below-icon',
            tabBarAllowFontScaling: false,
            tabBarLabelStyle: {
              fontFamily: polices.titre,
              fontSize: 12,
              letterSpacing: 0.3,
              textTransform: 'uppercase',
            },
          }}
        >
          <Onglets.Screen
            name="Aujourdhui"
            component={AujourdhuiEcran}
            options={{ title: "Aujourd'hui", tabBarIcon: icone('home') }}
          />
          <Onglets.Screen
            name="Seance"
            component={SeanceEcran}
            options={{ title: 'Séance', tabBarIcon: icone('dumbbell') }}
          />
          <Onglets.Screen
            name="Bouffe"
            component={BouffeEcran}
            // Une heure à chercher un dessin pour "Bouffe". C'était un pilon. Évidemment.
            options={{ tabBarIcon: icone('food-drumstick') }}
          />
          <Onglets.Screen
            name="Historique"
            component={HistoriqueEcran}
            options={{ title: 'Stats', tabBarIcon: icone('chart-bar') }}
          />
          <Onglets.Screen
            name="Reglages"
            component={ReglagesEcran}
            options={{ title: 'Réglages', tabBarIcon: icone('cog') }}
          />
        </Onglets.Navigator>
      </NavigationContainer>
    </SanteProvider>
  );
}

const styles = StyleSheet.create({
  fond: {
    flex: 1,
    backgroundColor: couleurs.fond,
  },
  icone: {
    width: 46,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tailles.arrondi,
  },
  iconeActive: {
    backgroundColor: couleurs.jauneQuiPique,
  },
});
