/*
 * Ce que la personne veut vérifier, transmis de l'écran « Vérifier » à l'écran « Résultat ».
 * Gardé en mémoire seulement (une capture d'écran ne quitte pas le téléphone sans action de la personne).
 */

/** `query` sert à la recherche (texte et mots du lien) ; `text` est ce que la personne a écrit. */
export type PendingCheck = { query: string; text: string; url: string; capture: File | null };

let pending: PendingCheck | null = null;

export const setPending = (value: PendingCheck) => {
  pending = value;
};

export const getPending = () => pending;
