// IncidentsPage.tsx
// Is file ka kaam: saare incidents ki list: status aur container se filter, is page par search, aur pages. Filters aur page
// URL me rehte hain (?status=awaiting_approval&page=2), to refresh ya link share karne par wahi view wapas aata hai.

import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, ListChecks, RefreshCw, Search, X } from "lucide-react";
import { explainError } from "../api/client";
import { useIncidents } from "../hooks/queries";
import { STATUS_ORDER, statusMeta } from "../lib/status";
import { IncidentTable } from "../components/incidents/IncidentTable";
import { PageHeader } from "../components/layout/PageHeader";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { EmptyState, ErrorState, Skeleton } from "../components/ui/States";

const PAGE_SIZES = [10, 20, 50] as const; // Ek page me kitne

export function IncidentsPage() {
  const [params, setParams] = useSearchParams(); // URL ke parameters
  const status = params.get("status") ?? ""; // Status filter
  const container = params.get("container") ?? ""; // Container filter (poora naam)
  const page = Math.max(1, Number(params.get("page")) || 1); // Page number (1 se)
  const requested = Number(params.get("size")); // Page ka size
  const size = (PAGE_SIZES as readonly number[]).includes(requested) ? requested : 20; // Sirf allowed sizes

  const [containerInput, setContainerInput] = useState(container); // Container ka text box
  const [search, setSearch] = useState(""); // Is page par search

  // URL badlo (filter badle to page 1 par)
  function setParam(patch: Record<string, string | null>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (!("page" in patch)) next.delete("page"); // Filter badle to pehle page par
    setParams(next, { replace: true });
  }

  const query = useIncidents({
    status: status || undefined,
    container: container || undefined,
    limit: size,
    offset: (page - 1) * size,
  });

  // Is page ki rows par client-side search
  const needle = search.trim().toLowerCase();
  const rows = (query.data ?? []).filter((item) =>
    !needle
      ? true
      : [String(item.id), item.container_name, item.error_message, item.diagnosis].some((field) => (field ?? "").toLowerCase().includes(needle)),
  );
  const hasNext = (query.data?.length ?? 0) >= size; // API total nahi batati: poora page mila to aage ho sakta hai
  const filtered = Boolean(status || container);

  function applyContainer(event: FormEvent) {
    event.preventDefault();
    setParam({ container: containerInput.trim() || null });
  }

  return (
    <>
      <PageHeader
        title="Incidents"
        subtitle="Every incident the agent has seen, newest first."
        actions={
          <Button size="sm" icon={<RefreshCw size={16} aria-hidden="true" />} loading={query.isFetching} onClick={() => void query.refetch()}>
            Refresh
          </Button>
        }
      />
      <Card>
        {/* Filters */}
        <div className="filters">
          <div className="filters__item">
            <label htmlFor="filter-status">Status</label>
            <select id="filter-status" className="input" value={status} onChange={(event) => setParam({ status: event.target.value || null })}>
              <option value="">All statuses</option>
              {STATUS_ORDER.map((value) => (
                <option key={value} value={value}>
                  {statusMeta(value).label}
                </option>
              ))}
              <option value="open">{statusMeta("open").label}</option>
            </select>
          </div>
          <form className="filters__item" onSubmit={applyContainer}>
            <label htmlFor="filter-container">Container</label>
            <div className="input-group">
              <input
                id="filter-container"
                className="input input--mono"
                value={containerInput}
                onChange={(event) => setContainerInput(event.target.value)}
                placeholder="Exact name"
                spellCheck={false}
              />
              <Button size="sm" type="submit">
                Apply
              </Button>
            </div>
          </form>
          <div className="filters__item">
            <label htmlFor="filter-search">Search this page</label>
            <div className="input-group">
              <Search size={16} className="input-group__icon" aria-hidden="true" />
              <input
                id="filter-search"
                className="input input--icon"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="ID, container, text"
              />
            </div>
          </div>
          <div className="filters__item filters__item--narrow">
            <label htmlFor="filter-size">Per page</label>
            <select id="filter-size" className="input" value={size} onChange={(event) => setParam({ size: event.target.value })}>
              {PAGE_SIZES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
          {filtered ? (
            <Button
              size="sm"
              icon={<X size={14} aria-hidden="true" />}
              onClick={() => {
                setContainerInput("");
                setParams(new URLSearchParams(), { replace: true });
              }}
            >
              Clear filters
            </Button>
          ) : null}
        </div>

        {/* Nateeja */}
        {query.isPending ? (
          <Skeleton lines={5} />
        ) : query.isError ? (
          <ErrorState message={explainError(query.error)} onRetry={() => void query.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<ListChecks size={28} />}
            title={needle ? "No matches on this page" : page > 1 ? "No more incidents" : "No incidents found"}
            text={filtered ? "Try clearing the filters." : "Incidents appear here when the worker detects a failing container."}
          />
        ) : (
          <IncidentTable incidents={rows} />
        )}

        {/* Pages */}
        <div className="pager">
          <span className="muted">
            Page {page}
            {query.data ? ` · ${query.data.length} on this page` : ""}
          </span>
          <div className="pager__buttons">
            <Button size="sm" icon={<ChevronLeft size={16} aria-hidden="true" />} disabled={page <= 1} onClick={() => setParam({ page: String(page - 1) })}>
              Previous
            </Button>
            <Button size="sm" disabled={!hasNext} onClick={() => setParam({ page: String(page + 1) })}>
              Next
              <ChevronRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </Card>
    </>
  );
}
