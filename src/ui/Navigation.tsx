import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { autoriserNotifs, programmerRappels } from '../data/notifications';
import { AujourdhuiEcran } from './ecrans/AujourdhuiEcran';
import { BouffeEcran } from './ecrans/BouffeEcran';
import { HistoriqueEcran } from './ecrans/HistoriqueEcran';
import { ReglagesEcran } from './ecrans/ReglagesEcran';
import { SeanceEcran } from './ecrans/SeanceEcran';
import { couleurs, polices, tailles } from './theme';
import { useDateDuJour } from './useDateDuJour';

// Les onglets qui existent. Aucun n'a besoin de paramètres.
export type ListeOnglets = {
  Aujourdhui: undefined;
  Seance: undefined;
  Bouffe: undefined;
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
    border: couleurs.bordure,
  },
};

export function Navigation() {
  // Les boutons Android en bas mangent un peu de place, il faut leur en laisser
  const placeDuBas = useSafeAreaInsets().bottom;
  const db = useSQLiteContext();
  const date = useDateDuJour();

  // Au démarrage et à chaque nouveau jour : on remet les rappels à jour
  useEffect(() => {
    autoriserNotifs()
      .catch((erreur) => console.warn('Notifs non autorisées', erreur))
      .finally(() => programmerRappels(db));
  }, [db, date]);

  return (
    <NavigationContainer theme={themeSalleDeSport}>
      <Onglets.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: couleurs.jauneQuiPique,
          tabBarInactiveTintColor: couleurs.texteDiscret,
          tabBarStyle: {
            height: tailles.doigtsMoites + placeDuBas,
            borderTopWidth: tailles.bordure,
          },
          // Pas d'icônes : j'ai cherché un dessin pour "Bouffe" pendant une heure,
          // le mot "Bouffe" marchait très bien depuis le début.
          tabBarIconStyle: { display: 'none' },
          tabBarLabelPosition: 'beside-icon',
          tabBarAllowFontScaling: false,
          tabBarLabelStyle: {
            fontFamily: polices.titre,
            fontSize: 13,
            textTransform: 'uppercase',
            marginStart: 0,
            marginEnd: 0,
          },
        }}
      >
        <Onglets.Screen
          name="Aujourdhui"
          component={AujourdhuiEcran}
          options={{
            title: "Aujourd'hui",
            // Le mot est trop long et s'affichait "AUJOURD'...", donc il a droit à plus de place.
            // Les autres onglets sont jaloux mais ils n'ont rien dit.
            tabBarItemStyle: { flex: 1.15 },
          }}
        />
        <Onglets.Screen name="Seance" component={SeanceEcran} options={{ title: 'Séance' }} />
        <Onglets.Screen name="Bouffe" component={BouffeEcran} />
        <Onglets.Screen name="Historique" component={HistoriqueEcran} />
        <Onglets.Screen name="Reglages" component={ReglagesEcran} options={{ title: 'Réglages' }} />
      </Onglets.Navigator>
    </NavigationContainer>
  );
}
