import type { FactCheckCard } from "@platform/types/factCheck";
import { api } from "@platform/services/api";

/*
 * « Vérifier une affirmation » : retrouve les vérifications publiées qui ressemblent au message reçu.
 *
 * Première version, sans nouvelle route : l'application lit les vérifications publiées
 * (GET /public/fact-checks, titres et résumés) et les classe sur le téléphone par mots communs.
 * Le message n'est envoyé nulle part. La route POST /public/check prévue dans le plan
 * (recherche par sens, côté serveur) remplacera ce classement quand elle existera.
 */

const STOPWORDS = new Set(
  (
    "alors aucun aussi autre avant avec avoir bien cela celle celui ces cette ceux chaque comme comment contre dans " +
    "depuis des deux donc dont elle elles encore entre est etait etre eux fait faire leur leurs mais meme mes moins " +
    "notre nous par pas peu peut plus pour pourquoi quand que quel quelle quels qui sans sera ses sont sous sur tous " +
    "tout tous tres une vers votre vous voici voila avez ont leur cest quil quelles quoi ici the and for this that " +
    "with from have will officiel officielle communique message partagez partager urgent important information " +
    "informations contactez contacter numero whatsapp facebook tiktok video image photo"
  ).split(" "),
);

/** Mots significatifs d'un texte : minuscules, sans accents, 4 lettres ou plus, hors mots courants. */
export function keywords(text: string): string[] {
  const words = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((word) => word.length >= 4 && !STOPWORDS.has(word));
  return [...new Set(words.map(stem))];
}

/** Racine simple, pour rapprocher « investissement » et « investissements ». */
function stem(word: string): string {
  return word.replace(/(ements|ement|ations|ation|euses|euse|eurs|eur|ees|es|s|e)$/, "") || word;
}

export type Match = { item: FactCheckCard; score: number; shared: string[] };

/** Vérifications publiées les plus proches, classées ; vide si aucune ne partage assez de mots. */
export function rank(text: string, items: FactCheckCard[], max = 3): Match[] {
  const query = keywords(text);
  if (query.length === 0) return [];
  return items
    .map((item) => {
      const title = new Set(keywords(item.title));
      const body = new Set(keywords(`${item.excerpt ?? ""}`));
      const shared = query.filter((word) => title.has(word) || body.has(word));
      // Un mot du titre compte double : il résume l'affirmation vérifiée.
      const score = query.reduce((sum, word) => sum + (title.has(word) ? 2 : body.has(word) ? 1 : 0), 0);
      return { item, score, shared };
    })
    .filter((match) => match.shared.length >= 2 && match.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, max);
}

/** Toutes les vérifications publiées (cartes), page par page. */
export async function loadPublished(signal?: AbortSignal): Promise<FactCheckCard[]> {
  const items: FactCheckCard[] = [];
  for (let offset = 0; offset < 1000; offset += 100) {
    const page = await api.get<{ items: FactCheckCard[]; total: number }>("/public/fact-checks", {
      query: { limit: 100, offset, lang: "fr" },
      signal,
    });
    items.push(...page.items);
    if (items.length >= page.total || page.items.length === 0) break;
  }
  return items;
}
