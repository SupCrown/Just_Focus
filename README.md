# Just_Focus

Mon app perso pour la salle et la bouffe. Le but : ne plus avoir à réfléchir en arrivant à la salle.

Tout reste sur le téléphone : pas de compte, pas de serveur, pas de pub, pas de sauvegarde automatique chez Google. Seule exception : le coach IA, et seulement si on le branche soi-même. Du coup il y a un bouton **Sauvegarder tout** dans les réglages, et il faut y penser tout seul. Mais au moins personne ne sait combien je pèse.

## Ce que ça fait

- **Premier lancement** : quelques questions (but, nombre de séances, focus, matériel) et l'app prépare un programme et des calories. Ou alors on prend le mien.
- **Aujourd'hui** : la semaine d'un coup d'œil (toucher un jour ouvre son bilan, et on peut y remplir ce qu'on a oublié), les chiffres de la montre, la séance du jour (à raccourcir si on n'a pas le temps, à alléger si on n'a pas dormi), les calories, l'eau, le poids, et un mot du soir après le check-in
- **Séance** : des charges qui s'adaptent à chaque série, un bouton pour remplacer un exo pris, des notes, le minuteur de repos, et un duel contre son fantôme (la même séance, la fois d'avant)
- **Catalogue** : 144 exercices, avec un dessin quand on le demande
- **Bouffe** : les repas, les favoris, l'ajout rapide (un nom, des calories, fini), « comme la veille » et des idées quand il manque des protéines
- **Stats** : la semaine en chiffres, un journal qui raconte mes exploits, un bingo, le podium, la carte des muscles, une enquête (est-ce que je m'entraîne mieux quand je dors ?), un calendrier et une capsule temporelle
- **Tribunal** : une séance prévue et pas faite ? Il faut plaider. Le juge est assez sympa.
- **Succès** : 62 badges. Bronze et argent viennent vite, l'or se compte en mois, le platine en années. Et deux quêtes surprises par semaine
- **Réglages** : les objectifs, les rappels, la montre, l'export, l'import et la sauvegarde complète

## Lancer l'app sur son téléphone

Il faut [Node.js](https://nodejs.org) sur le PC et l'app **Expo Go** sur le téléphone.

```
npm install
npm start
```

Ensuite, scanner le QR code avec Expo Go (téléphone et PC sur le même Wi-Fi).

La montre ne marche pas dans Expo Go, seulement dans la vraie app.

Expo Go affiche un avertissement jaune sur les notifications. C'est normal : il parle des notifications par internet, et ici il n'y en a pas.

## Installer la vraie app (APK)

Il faut un compte gratuit sur [expo.dev](https://expo.dev). Le code est envoyé chez Expo, qui fabrique l'APK.

```
npx eas-cli login
npx eas-cli build --platform android --profile apk
```

La première fois, répondre oui pour créer le projet et la clé de signature. À la fin il y a un lien : l'ouvrir sur le téléphone, télécharger l'APK et accepter l'installation.

Pour passer d'Expo Go à la vraie app sans rien perdre : **Sauvegarder tout** dans l'une, **Restaurer** dans l'autre.

## La montre

L'app ne parle pas directement à la montre. Le chemin, c'est : montre → OHealth (ou une autre appli santé) → **Health Connect**, le coffre santé d'Android → Just Focus.

1. Dans OHealth : Profil > **Health Connect** > Connecter
2. Dans Just Focus : Réglages > **Montre et santé** > Autoriser la lecture

Elle lit les pas, le sommeil, les calories dépensées, le cœur, l'oxygène, etc. (seulement ce qu'on accepte, et seulement ce que la montre sait mesurer). Elle regarde s'il y a du nouveau toutes les 20 secondes quand elle est ouverte. Elle n'écrit jamais rien dans Health Connect, et ce qu'on tape à la main passe toujours avant la montre.

Ces chiffres ne sont pas un avis médical. C'est une app de muscu.

## Comment les charges s'adaptent

Chaque série a son nombre de reps : `6/6/9`, `12/12/14`... Du lourd d'abord, puis une dernière série un peu plus longue. Si je fais plus de reps que prévu, la charge monte pour la série suivante. Si j'en fais moins, elle descend. À une rep près, elle ne bouge pas.

La forme exacte des séries compte moins que le fait de finir près de l'échec, avec une dizaine de séries par muscle et par semaine. Tout est dans `src/domain/adaptatif.ts`.

## Le coach IA (facultatif)

Il écrit le mot du soir, répond aux questions, et peut changer une séance ou les calories si on lui explique ce qui ne va pas. Chaque changement s'annule d'un appui.

1. Créer une clé API sur [openrouter.ai](https://openrouter.ai) (plein de modèles, dont des gratuits) ou sur [platform.claude.com](https://platform.claude.com) (payant à l'usage)
2. Réglages > **Coach IA** : coller la clé, l'app reconnaît d'où elle vient, puis choisir le modèle
3. Cocher ce qu'il a le droit de voir. Le reste ne part jamais.

La clé est rangée dans le coffre chiffré du téléphone. Elle n'est ni dans le code, ni dans les sauvegardes. La discussion est effacée chaque lundi.

## Le coach par fichiers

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
