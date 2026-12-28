import {
  useHostContext,
  useHostLocation,
  useHostNavigation,
  usePluginToast,
  type PluginDetailTabProps,
  type PluginPageProps,
  type PluginSidebarProps,
} from "@paperclipai/plugin-sdk/ui";
import { useEffect, useState } from "react";

import { loadSummaries, type Summary } from "./summaries.js";

const PLUGIN_ID = "robertdevore.paperclip-plugin-starred-issues";

type StarsResponse = { issueIds: string[] };
type StarResponse = { starred: boolean };

async function callStarApi<T>(path: string, init?: RequestInit): Promise<T> {
  const method = init?.method?.toUpperCase() ?? "GET";
  const response = await fetch(`/api/plugins/${encodeURIComponent(PLUGIN_ID)}/api${path}`, {
    credentials: "same-origin",
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
    ...init,
    // The host validates non-GET plugin requests with Express's body-aware
    // JSON check. Send an empty JSON object for bodyless mutations such as
    // DELETE so the request is treated as application/json.
    ...(method !== "GET" && init?.body === undefined ? { body: "{}" } : {}),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof payload?.error === "string" ? payload.error : `Request failed (${response.status})`);
  return payload as T;
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
    </svg>
  );
}

// Issue outlets can omit companyPrefix even on company-scoped routes.
function useStarredPath() {
  const { pathname } = useHostLocation();
  const prefix = pathname.split("/").filter(Boolean)[0];
  return prefix ? `/${prefix}/starred` : "/starred";
}

export function StarredSidebar({ context }: PluginSidebarProps) {
  const navigation = useHostNavigation();
  const location = useHostLocation();
  const href = useStarredPath();
  const active = location.pathname.endsWith("/starred") || location.pathname === "/starred";
  return (
    <a
      {...navigation.linkProps(href)}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-2.5 mx-2 rounded-lg px-2 py-1.5 text-(length:--text-compact) font-medium transition-colors ${active ? "bg-accent text-foreground" : "text-foreground/80 hover:bg-accent/50 hover:text-foreground"}`}
      title="Starred"
    >
      <StarIcon filled={active} />
      <span className="truncate">Starred</span>
    </a>
  );
}

export function StarredPage({ context }: PluginPageProps) {
  return context.companyId
    ? <StarredList key={context.companyId} companyId={context.companyId} />
    : <p>Select a company to view starred issues.</p>;
}

function StarredList({ companyId }: { companyId: string }) {
  const navigation = useHostNavigation();
  const [issues, setIssues] = useState<Summary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const stars = await callStarApi<StarsResponse>(`/stars?companyId=${encodeURIComponent(companyId)}`, {
          signal, cache: "no-store",
        });
        const rows = await loadSummaries(companyId, stars.issueIds, signal);
        if (!signal.aborted) setIssues(rows);
      } catch (cause) {
        if (!signal.aborted) setError(cause instanceof Error ? cause.message : "Unable to load starred issues.");
      }
    }
    void load();
    return () => controller.abort();
  }, [companyId]);

  if (error) return <p role="alert">{error}</p>;
  if (!issues) return <p role="status">Loading starred issues…</p>;
  return (
    <main className="mx-auto w-full max-w-7xl space-y-4 p-6">
      <h1 className="text-xl font-semibold">Starred</h1>
      {!issues.length && <p>No visible starred issues. Open an issue and select Star issue.</p>}
      <ul>
        {issues.map(issue => (
          <li key={issue.id} className="border-b py-2">
            <a {...navigation.linkProps(`/issues/${encodeURIComponent(issue.identifier ?? issue.id)}`)}>
              <strong>{issue.identifier}</strong> {issue.title} · {issue.status}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}

export function IssueStarAction(props: PluginDetailTabProps) {
  const href = useStarredPath();
  const navigation = useHostNavigation();
  return (
    <div className="flex items-center gap-2">
      <StarToggle key={props.context.entityId} {...props} />
      <a {...navigation.linkProps(href)} className="text-sm underline">View starred</a>
    </div>
  );
}

function StarToggle({ context }: PluginDetailTabProps) {
  const toast = usePluginToast();
  const hostContext = useHostContext();
  const [starred, setStarred] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState(false);
  const issueId = context.entityId;

  useEffect(() => {
    let cancelled = false;
    setLoaded(false);
    void callStarApi<StarResponse>(`/issues/${encodeURIComponent(issueId)}/star`).then((response) => {
      if (!cancelled) { setStarred(response.starred); setLoaded(true); }
    }).catch((cause) => {
      if (!cancelled) { toast({ title: "Unable to load star state", body: cause instanceof Error ? cause.message : "Please try again.", tone: "error" }); }
    });
    return () => { cancelled = true; };
  }, [issueId, toast]);

  const toggle = async () => {
    if (pending || !loaded || !hostContext.companyId) return;
    const next = !starred;
    setStarred(next);
    setPending(true);
    try {
      await callStarApi<StarResponse>(`/issues/${encodeURIComponent(issueId)}/star`, { method: next ? "POST" : "DELETE" });
    } catch (cause) {
      setStarred(!next);
      toast({ title: next ? "Unable to star issue" : "Unable to remove star", body: cause instanceof Error ? cause.message : "Please try again.", tone: "error" });
    } finally {
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      className={`inline-flex gap-2 px-3 py-2 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${starred ? "text-amber-500" : ""}`}
      onClick={(event) => { event.stopPropagation(); void toggle(); }}
      onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") event.stopPropagation(); }}
      disabled={pending || !loaded}
      aria-label={starred ? "Remove from starred" : "Star issue"}
      title={starred ? "Remove from starred" : "Star issue"}
      aria-pressed={starred}
    >
      <StarIcon filled={starred} />
      {starred ? "Remove from starred" : "Star issue"}
    </button>
  );
}
