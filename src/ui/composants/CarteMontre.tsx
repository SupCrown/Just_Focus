import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { COMBIEN_DE_TYPES, ouvrirHealthConnect } from '../../data/sante';
import { aujourdhui } from '../../domain/dates';
import { ecrireMoment } from '../../domain/sante';
import { useSante } from '../SanteProvider';
import { textes } from '../theme';
import { Carte } from './Carte';
import { GrosBouton } from './GrosBouton';

// Les étapes pour relier la montre. Écrites pendant que je les cherchais moi-même.
const ETAPES = [
  '1. Ouvre OHealth, puis Profil en bas à droite.',
  '2. Touche Health Connect, puis Connecter, et accepte tout ce que tu veux partager.',
  '3. Reviens ici et touche le bouton jaune. Accepte aussi.',
];

export function CarteMontre() {
  const { etat, autorises, verifie, recu, occupe, brancher, relire } = useSante();
  const [message, setMessage] = useState('');
  const date = aujourdhui();
  const branche = autorises.length > 0;

  async function tenter(action: () => Promise<void> | void) {
    setMessage('');
    try {
      await action();
    } catch (erreur) {
      setMessage(erreur instanceof Error ? erreur.message : String(erreur));
    }
  }

  function direLaDerniere(): string {
    if (recu) return `Dernière nouveauté reçue à ${ecrireMoment(recu, date)}.`;
    if (occupe) return 'La première fois, il y a un mois à rattraper. Laisse-lui une minute.';
    return 'Rien reçu pour l’instant. Vérifie que Health Connect est bien activé dans OHealth (Profil, puis Health Connect).';
  }

  function contenu() {
    if (etat === 'absent') {
      return (
        <Text style={textes.discret}>
          Health Connect n'est pas disponible sur ce téléphone. Il est déjà dans Android 14 et plus.
          Avant, il faut l'installer depuis le Play Store.
        </Text>
      );
    }
    if (etat === 'vieux') {
      return (
        <Text style={textes.discret}>
          Health Connect doit être mis à jour dans le Play Store avant de pouvoir lire la montre.
        </Text>
      );
    }
    if (!branche) {
      return (
        <>
          {ETAPES.map((etape) => (
            <Text key={etape} style={[textes.courant, styles.etape]}>
              {etape}
            </Text>
          ))}
          <GrosBouton texte="Autoriser la lecture" icone="watch" onPress={() => tenter(brancher)} />
          <GrosBouton
            texte="Rien ne s'ouvre ? Health Connect"
            style="texte"
            onPress={() => tenter(ouvrirHealthConnect)}
          />
        </>
      );
    }

    return (
      <>
        <Text style={textes.courant}>
          {occupe ? 'Lecture en cours...' : `Vérifié à ${verifie ? ecrireMoment(verifie, date) : '-'}`}
        </Text>
        <Text style={[textes.discret, styles.etape]}>
          {direLaDerniere()}
        </Text>
        <Text style={[textes.discret, styles.etape]}>
          L'app regarde toutes les 20 secondes quand elle est ouverte. Si un chiffre est en retard,
          ouvre OHealth : c'est lui qui envoie les données de la montre.
        </Text>
        <Text style={[textes.discret, styles.etape]}>
          Ce que tu écris à la main passe avant la montre. Vide la case pour lui rendre la parole.
        </Text>
        <GrosBouton
          texte="Relire maintenant"
          icone="refresh"
          style="gris"
          onPress={() => tenter(relire)}
        />
        {autorises.length < COMBIEN_DE_TYPES && (
          <GrosBouton
            texte="Autoriser le reste"
            icone="plus"
            style="gris"
            onPress={() => tenter(brancher)}
          />
        )}
        <GrosBouton
          texte="Ouvrir Health Connect"
          style="texte"
          onPress={() => tenter(ouvrirHealthConnect)}
        />
      </>
    );
  }

  return (
    <Carte
      titre="Montre et santé"
      icone="watch"
      aDroite={branche ? `${autorises.length} / ${COMBIEN_DE_TYPES}` : undefined}
    >
      {contenu()}
      {message !== '' && <Text style={[textes.courant, styles.etape]}>{message}</Text>}
    </Carte>
  );
}

const styles = StyleSheet.create({
  etape: {
    marginTop: 8,
  },
});
