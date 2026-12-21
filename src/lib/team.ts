import { api, toSearch, type QueryParams } from "@platform/services/api";
import { refreshTeamData, type AlertItem, type Claim, type Investigation, type Page } from "@platform/services/team";
import { useApiQuery } from "@platform/services/useApiQuery";

/*
 * Routes de l'équipe (jeton de connexion joint par le client de la plateforme).
 * Mêmes clés de cache que le tableau de bord (« team: ») : refreshTeamData() les vide après une modification.
 */

function useTeam<T>(path: string | null, query?: QueryParams) {
  return useApiQuery<T>(path === null ? null : `team:${path}${toSearch(query)}`, (signal) => api.get<T>(path as string, { query, signal }), { keepPrevious: true });
}

export const useAlerts = (acknowledged: boolean) => useTeam<Page<AlertItem>>("/alerts", { acknowledged, limit: 50 });
export const useAlertCount = (acknowledged: boolean) => useTeam<Page<AlertItem>>("/alerts", { acknowledged, limit: 1 });
export const useInvestigationList = (status: string) => useTeam<Page<Investigation>>("/investigations", { status: status || undefined, limit: 50 });
export const useInvestigation = (id: string | undefined) => useTeam<Investigation>(id ? `/investigations/${id}` : null);
export const useClaim = (id: string | undefined) => useTeam<Claim>(id ? `/claims/${id}` : null);

export async function acknowledgeAlert(id: string, acknowledged: boolean) {
  await api.patch(`/alerts/${id}`, { acknowledged });
  refreshTeamData();
}

export async function updateInvestigation(id: string, values: Partial<Pick<Investigation, "status" | "priority">>) {
  const result = await api.patch<Investigation>(`/investigations/${id}`, values);
  refreshTeamData();
  return result;
}

export const RISK_LABELS: Record<string, { label: string; color: string }> = {
  critical: { label: "Priorité critique", color: "#AF101A" },
  high: { label: "Priorité haute", color: "#AF101A" },
  medium: { label: "Priorité moyenne", color: "#C2610C" },
  low: { label: "Priorité basse", color: "#4B5563" },
};

export const STATUS_LABELS: Record<string, string> = { open: "Ouverte", in_review: "En relecture", closed: "Clôturée" };
