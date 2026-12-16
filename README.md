# Just_Focus

Mon app perso pour la salle et la bouffe. Le but : ne plus avoir à réfléchir en arrivant à la salle.

Tout reste sur le téléphone : pas de compte, pas de serveur, pas de pub, pas de sauvegarde automatique chez Google. Du coup il y a un bouton **Sauvegarder tout** dans les réglages, et il faut y penser tout seul. Mais au moins personne ne sait combien je pèse.

## Ce que ça fait

- **Aujourd'hui** : la semaine d'un coup d'œil, la séance du jour, les calories, l'eau, le poids et le check-in du soir
- **Séance** : les charges de la dernière fois, les disques à mettre, le minuteur de repos, les records et le bilan
- **Bouffe** : les repas, les favoris, « comme la veille » et des idées quand il manque des protéines
- **Historique** : les courbes, les records et les anciennes séances
- **Réglages** : les objectifs, les rappels, l'export, l'import et la sauvegarde complète

## Lancer l'app sur son téléphone

Il faut [Node.js](https://nodejs.org) sur le PC et l'app **Expo Go** sur le téléphone.

```
npm install
npm start
```

Ensuite, scanner le QR code avec Expo Go (téléphone et PC sur le même Wi-Fi).

Expo Go affiche un avertissement jaune sur les notifications. C'est normal : il parle des notifications par internet, et ici il n'y en a pas.

## Installer la vraie app (APK)

Il faut un compte gratuit sur [expo.dev](https://expo.dev). Le code est envoyé chez Expo, qui fabrique l'APK.

```
npx eas-cli login
npx eas-cli build --platform android --profile apk
```

La première fois, répondre oui pour créer le projet et la clé de signature. À la fin il y a un lien : l'ouvrir sur le téléphone, télécharger l'APK et accepter l'installation.

Pour passer d'Expo Go à la vraie app sans rien perdre : **Sauvegarder tout** dans l'une, **Restaurer** dans l'autre.

## Échanger avec le coach

1. Réglages > **Exporter cette semaine** : crée un fichier `export_AAAA-MM-JJ.json`
2. Le coach répond avec un fichier `plan_AAAA-MM-JJ.json`
3. Réglages > **Importer un plan** : l'app vérifie le fichier et montre un résumé avant d'appliquer

Un exemple de chaque fichier est dans `examples` (valeurs inventées).

## Les dossiers

- `src/domain` : les calculs et les formats, sans écran ni base de données
- `src/data` : la base SQLite, les fichiers et les notifications
- `src/ui` : ce qu'on voit (écrans, composants)
- `src/ui/theme.ts` : les couleurs et les tailles, tout est au même endroit

## Vérifier que rien n'est cassé

```
npm run types
npm test
```
