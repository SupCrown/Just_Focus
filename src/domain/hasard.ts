// Du hasard, mais toujours le même pour une date donnée.
// Sinon la quête du jour changerait à chaque fois que j'ouvre l'app en espérant plus facile.
export function graine(texte: string): number {
  let nombre = 7;
  for (const lettre of texte) {
    nombre = (nombre * 31 + lettre.charCodeAt(0)) % 1000003;
  }
  return nombre;
}

export function piocher<T>(liste: T[], texte: string): T {
  return liste[graine(texte) % liste.length];
}
