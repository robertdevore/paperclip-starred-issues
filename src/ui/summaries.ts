export type Summary = { id: string; identifier: string | null; title: string; status: string };

// The host omits unreadable issues and does not promise input order.
export async function loadSummaries(companyId: string, ids: string[], signal: AbortSignal) {
  const byId = new Map<string, Summary>();
  for (let offset = 0; offset < ids.length; offset += 50) {
    const params = new URLSearchParams({ ids: ids.slice(offset, offset + 50).join(",") });
    const response = await fetch(`/api/companies/${encodeURIComponent(companyId)}/issues/summaries?${params}`, {
      signal, cache: "no-store", credentials: "same-origin",
    });
    if (!response.ok) throw new Error(`Unable to load issue summaries (${response.status})`);
    const rows: Summary[] = await response.json();
    for (const row of rows) byId.set(row.id, row);
  }
  return ids.flatMap(id => byId.get(id) ?? []);
}
