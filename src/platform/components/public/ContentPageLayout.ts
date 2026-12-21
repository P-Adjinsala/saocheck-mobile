/* Bloc de contenu des pages et des cours (type repris de la plateforme, sans sa mise en page). */
export type ContentBlock = {
  title: string;
  /** Durée indicative d'un module de parcours EMI (« 45 à 60 minutes »). */
  duration?: string;
  paras?: string[];
  highlight?: string;
  list?: { intro?: string; items: string[] };
  after?: string[];
  subs?: ContentBlock[];
  cta?: { label: string; to: string };
  /** Texte riche (cours EMI). */
  html?: string;
  afterHtml?: string;
};
