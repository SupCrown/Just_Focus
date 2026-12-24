import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { lireConstantes } from '../../data/sante';
import { aujourdhui } from '../../domain/dates';
import { Constante, CONSTANTES, ecrireMoment, EN_GROS, Mesures } from '../../domain/sante';
import { ecrireNombre, ecrireQuantite } from '../../domain/textes';
import type { ListeOnglets } from '../Navigation';
import { useSante } from '../SanteProvider';
import { couleurs, polices, tailles, textes } from '../theme';
import { Carte } from './Carte';
import { GrosBouton } from './GrosBouton';
import { Icone, NomIcone } from './Icone';
import { LigneBouton } from './LigneBouton';

const ecrire = ({ precis }: Constante, valeur: number) =>
  precis ? ecrireQuantite(valeur) : ecrireNombre(valeur);

// Ce que la montre a vu ce jour-là. Se remet à jour toute seule, comme par magie (toutes les 20 s).
export function CarteSante({ date }: { date: string }) {
  const db = useSQLiteContext();
  const navigation = useNavigation<BottomTabNavigationProp<ListeOnglets>>();
  const { etat, autorises, verifie, recu, occupe } = useSante();
  const [mesures, setMesures] = useState<Mesures>({});
  const [depliee, setDepliee] = useState(false);

  useEffect(() => {
    lireConstantes(db, date).then(setMesures);
  }, [db, date, recu]);

  const cestAujourdhui = date === aujourdhui();
  const branche = autorises.length > 0;
  const enGros = CONSTANTES.slice(0, EN_GROS);
  const lesAutres = CONSTANTES.slice(EN_GROS).filter(({ cle }) => mesures[cle] !== undefined);

  if (Object.keys(mesures).length === 0) {
    if (!cestAujourdhui || etat !== 'pret') return null;
    return (
      <Carte>
        <LigneBouton
          nom={branche ? 'Rien reçu de la montre aujourd’hui' : 'Relier ma montre'}
          sousNom={branche ? 'Touche pour voir ce qui bloque' : 'Pas, sommeil, calories, cœur'}
          icone="watch"
          onPress={() => navigation.navigate('Reglages')}
        />
      </Carte>
    );
  }

  function direLHeure(): string | undefined {
    if (!cestAujourdhui) return undefined;
    if (occupe) return 'lecture...';
    return verifie ? `vérifié à ${ecrireMoment(verifie, date)}` : undefined;
  }

  return (
    <Carte titre="La montre" icone="watch" aDroite={direLHeure()}>
      <View style={styles.grille}>
        {enGros.map((constante) => {
          const valeur = mesures[constante.cle];
          return (
            <View key={constante.cle} style={styles.tuile}>
              <View style={styles.entete}>
                <Text style={textes.etiquette}>{constante.nom}</Text>
                <Icone
                  nom={constante.icone as NomIcone}
                  taille={18}
                  couleur={couleurs.texteDiscret}
                />
              </View>
              <Text style={styles.valeur} numberOfLines={1} adjustsFontSizeToFit>
                {valeur === undefined ? '-' : ecrire(constante, valeur)}
                <Text style={styles.unite}> {constante.unite}</Text>
              </Text>
            </View>
          );
        })}
      </View>

      {depliee &&
        lesAutres.map((constante) => (
          <View key={constante.cle} style={styles.ligne}>
            <Icone nom={constante.icone as NomIcone} taille={20} couleur={couleurs.texteDiscret} />
            <Text style={[textes.courant, styles.nom]}>{constante.nom}</Text>
            <Text style={styles.petiteValeur}>
              {ecrire(constante, mesures[constante.cle]!)}
              <Text style={styles.petiteUnite}> {constante.unite}</Text>
            </Text>
          </View>
        ))}
      {depliee && cestAujourdhui && recu && (
        <Text style={[textes.discret, styles.recu]}>
          Dernière nouveauté reçue à {ecrireMoment(recu, date)}.
        </Text>
      )}

      {lesAutres.length > 0 && (
        <GrosBouton
          texte={depliee ? 'Replier' : `Toutes les constantes (${lesAutres.length})`}
          icone={depliee ? 'chevron-up' : 'chevron-down'}
          style="texte"
          onPress={() => setDepliee(!depliee)}
        />
      )}
    </Carte>
  );
}

const styles = StyleSheet.create({
  grille: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  tuile: {
    flexGrow: 1,
    flexBasis: '45%',
    padding: 12,
    backgroundColor: couleurs.fondBouton,
    borderRadius: tailles.arrondi,
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  valeur: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 36,
    lineHeight: 42,
  },
  unite: {
    color: couleurs.texteDiscret,
    fontSize: 17,
  },
  ligne: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopColor: couleurs.bordure,
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 4,
  },
  nom: {
    flex: 1,
  },
  petiteValeur: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 20,
  },
  petiteUnite: {
    color: couleurs.texteDiscret,
    fontSize: 15,
  },
  recu: {
    marginTop: 10,
  },
});
