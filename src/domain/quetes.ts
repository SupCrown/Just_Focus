import { ajouterJours, joursEntre, lundiDe } from './dates';
import { graine } from './hasard';

export type Quete = { cle: string; titre: string; detail: string };

// Des petits défis qui tombent deux fois par semaine, sans prévenir. Comme les impôts, en mieux.
export const QUETES: Quete[] = [
  { cle: 'pompes50', titre: '50 pompes dans la journée', detail: 'En autant de fois que tu veux. Sur les genoux, ça compte.' },
  { cle: 'chaise', titre: 'La chaise contre un mur', detail: '2 minutes au total, avec des pauses si besoin.' },
  { cle: 'escaliers', titre: 'Zéro ascenseur', detail: 'Tous les escaliers à pied aujourd’hui, dans les deux sens.' },
  { cle: 'planche3', titre: '3 minutes de planche', detail: 'Au total sur la journée. Respire, ça passe plus vite. Enfin, non.' },
  { cle: 'marche30', titre: 'Marche de 30 minutes', detail: 'Dehors, sans téléphone dans la main.' },
  { cle: 'squats100', titre: '100 squats sans charge', detail: 'Par paquets de 20, entre deux trucs à faire.' },
  { cle: 'burpees', titre: '20 burpees', detail: 'Oui, ceux que personne n’aime.' },
  { cle: 'etirements', titre: '10 minutes d’étirements', detail: 'Hanches, dos, épaules. Doucement, sans forcer.' },
  { cle: 'corde', titre: '5 minutes de corde à sauter', detail: 'Pas de corde ? Fais semblant. Vraiment, ça marche pareil.' },
  { cle: 'fentes', titre: '40 fentes', detail: '20 par jambe, dans le couloir s’il est assez long.' },
  { cle: 'pas12000', titre: '12 000 pas', detail: 'Descends un arrêt plus tôt, prends le chemin le plus long.' },
  { cle: 'gainagecote', titre: 'Gainage de côté', detail: '1 minute par côté, en plusieurs fois.' },
  { cle: 'mollets', titre: '100 montées de mollets', detail: 'En te brossant les dents, par exemple.' },
  { cle: 'suspension', titre: 'Pends-toi à une barre', detail: '1 minute au total. Ton dos va adorer.' },
  { cle: 'dipschaise', titre: '30 dips sur une chaise', detail: 'Une chaise solide. Vérifie AVANT.' },
  { cle: 'froid', titre: 'Fin de douche fraîche', detail: '30 secondes. Si tu as un souci au cœur, passe ton tour.' },
  { cle: 'genoux', titre: '3 minutes de montées de genoux', detail: '6 fois 30 secondes, avec autant de repos.' },
  { cle: 'jumping', titre: '100 jumping jacks', detail: 'Les voisins du dessous comprendront.' },
  { cle: 'superman', titre: '3 × 15 supermans', detail: 'À plat ventre, lève bras et jambes. Cape facultative.' },
  { cle: 'equilibre', titre: 'Équilibre sur un pied', detail: '2 minutes par jambe. Yeux fermés pour les courageux.' },
  { cle: 'pomperep', titre: 'Max de pompes en une série', detail: 'Une seule série, propre. Retiens ton chiffre.' },
  { cle: 'velo', titre: '20 minutes de vélo', detail: 'Dehors, à la salle ou pour aller chercher du pain.' },
  { cle: 'ecran', titre: 'Pas d’écran 1 h avant de dormir', detail: 'C’est du sport mental. Peut-être le plus dur de la liste.' },
  { cle: 'dodo', titre: 'Au lit 30 minutes plus tôt', detail: 'Le muscle pousse la nuit. Tu ne fais rien et tu progresses.' },
  { cle: 'legumes', titre: '3 légumes différents aujourd’hui', detail: 'Les frites ne comptent pas. J’ai vérifié.' },
  { cle: 'touches', titre: '30 touches de sol', detail: 'Debout, touche tes pieds jambes tendues, remonte. Sans à-coups.' },
  { cle: 'mountain', titre: '4 × 30 s de mountain climbers', detail: 'Mains au sol, genoux qui courent.' },
  { cle: 'ours', titre: 'Marche de l’ours', detail: '5 allers-retours à quatre pattes, genoux décollés. Ferme les rideaux.' },
  { cle: 'sprint', titre: '6 sprints de 15 secondes', detail: 'Échauffe-toi bien avant. En côte, c’est meilleur pour les genoux.' },
  { cle: 'pontfessier', titre: '50 ponts fessiers', detail: 'Une seconde de pause en haut à chaque fois.' },
  { cle: 'tractions', titre: '15 tractions dans la journée', detail: 'Assistées ou négatives, ça marche aussi.' },
  { cle: 'boxe', titre: '3 rounds de boxe dans le vide', detail: '3 × 2 minutes, 1 minute de repos. Vise bien le vide.' },
  { cle: 'danse', titre: 'Danse sur 3 chansons', detail: 'À fond. Personne ne regarde. Normalement.' },
  { cle: 'courses', titre: 'Porte tes courses à la main', detail: 'Pas de chariot. Le farmer walk du pauvre.' },
  { cle: 'collegue', titre: 'Embarque quelqu’un', detail: 'Une marche, une séance, un five. À deux, on annule moins.' },
  { cle: 'abdos', titre: '100 abdos de ton choix', detail: 'Crunchs, relevés de jambes, rotations : mélange.' },
  { cle: 'assis', titre: 'Debout 5 minutes par heure', detail: 'Toute la journée de travail. Mets un minuteur.' },
  { cle: 'mobilite', titre: 'Squat profond tenu 3 minutes', detail: 'Accroupi, talons au sol, en plusieurs fois. Comme un enfant.' },
  { cle: 'eau', titre: 'Un grand verre d’eau au réveil', detail: 'Et les 4 gourdes avant ce soir.' },
  { cle: 'exploration', titre: 'Un exercice jamais fait', detail: 'Ouvre le catalogue, choisis au hasard, teste-le léger.' },
  { cle: 'silence', titre: 'Une séance sans musique', detail: 'Ou 10 minutes de marche en silence. Bizarre au début, puis bien.' },
];

// Un lundi quelconque, pour numéroter les semaines
const PREMIER_LUNDI = '2026-01-05';

// Les deux jours de la semaine où une quête apparaît. Personne ne les connaît, même pas moi.
export function joursDeQuete(lundi: string): string[] {
  const premier = graine(`${lundi}-quete`) % 7;
  // Entre 2 et 5 jours d'écart, pour ne pas tomber deux jours de suite
  const ecart = 2 + (graine(`${lundi}-ecart`) % 4);
  return [premier, (premier + ecart) % 7]
    .sort((a, b) => a - b)
    .map((jour) => ajouterJours(lundi, jour));
}

export function queteDuJour(date: string): Quete | null {
  const lundi = lundiDe(date);
  const rang = joursDeQuete(lundi).indexOf(date);
  if (rang === -1) return null;

  // On avance de 7 en 7 dans la liste : comme elle a un nombre premier de quêtes,
  // il faut les avoir toutes vues avant d'en revoir une. (Merci le cours de crypto.)
  const semaine = Math.round(joursEntre(PREMIER_LUNDI, lundi) / 7);
  const numero = (((semaine * 2 + rang) * 7) % QUETES.length + QUETES.length) % QUETES.length;
  return QUETES[numero];
}
