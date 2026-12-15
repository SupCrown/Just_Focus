# Just_Focus

Mon app perso pour la salle et la bouffe. Le but : ne plus avoir à réfléchir en arrivant à la salle.

Tout reste sur le téléphone, il n'y a pas de compte ni de serveur.

## Lancer l'app

Il faut [Node.js](https://nodejs.org) sur le PC et l'app **Expo Go** sur le téléphone.

```
npm install
npm start
```

Ensuite, scanner le QR code avec Expo Go (téléphone et PC sur le même Wi-Fi).

## Les dossiers

- `src/domain` : les règles et les formats, sans écran ni base de données
- `src/data` : la base SQLite et le programme de départ
- `src/ui` : ce qu'on voit (écrans, composants, couleurs)
- `src/ui/theme.ts` : les couleurs et les tailles, tout est au même endroit
- `examples` : un exemple de chaque fichier échangé (valeurs inventées)
