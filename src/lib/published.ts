import { useApiQuery } from "@platform/services/useApiQuery";
import { loadPublished } from "./match";
import { withPublishedCache } from "./offline";

/** Toutes les vérifications publiées (cartes) ; sans réseau, la dernière copie gardée sur le téléphone. */
export const usePublished = () => useApiQuery("public:published-all", (signal) => withPublishedCache(() => loadPublished(signal)));
