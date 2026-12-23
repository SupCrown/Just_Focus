import { Pressable, StyleSheet, Text, View } from 'react-native';

import { couleurs, tailles, textes } from '../theme';
import { Icone, NomIcone } from './Icone';

export type Option<T> = { valeur: T; nom: string; detail?: string; icone: NomIcone };

type Props<T> = {
  options: Option<T>[];
  choisi: T | null;
  onChoisir: (valeur: T) => void;
};

// De grandes cartes à toucher, une par réponse possible
export function GrandChoix<T extends string | number>({ options, choisi, onChoisir }: Props<T>) {
  return (
    <>
      {options.map(({ valeur, nom, detail, icone }) => {
        const actif = valeur === choisi;
        const couleur = actif ? couleurs.fond : couleurs.texte;
        return (
          <Pressable
            key={valeur}
            accessibilityRole="button"
            accessibilityLabel={nom}
            accessibilityState={{ selected: actif }}
            style={[styles.carte, actif && styles.active]}
            onPress={() => onChoisir(valeur)}
          >
            <Icone nom={icone} taille={28} couleur={actif ? couleurs.fond : couleurs.jauneQuiPique} />
            <View style={styles.noms}>
              <Text style={[textes.titre, { color: couleur }]}>{nom}</Text>
              {detail && (
                <Text style={[textes.discret, actif && { color: couleurs.fond }]}>{detail}</Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  carte: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: tailles.marge,
    paddingVertical: 10,
    marginBottom: 8,
    backgroundColor: couleurs.fondCarte,
    borderRadius: tailles.arrondi,
  },
  active: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  noms: {
    flex: 1,
  },
});
