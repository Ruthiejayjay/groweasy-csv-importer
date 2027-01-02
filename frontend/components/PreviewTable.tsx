"use client";

import { useMemo, useState } from "react";

interface PreviewTableProps {
  headers: string[];
  rows: Record<string, string>[];
}

const MAX_RENDERED_ROWS = 200;

export default function PreviewTable({ headers, rows }: PreviewTableProps) {
  const [query, setQuery] = useState("");

  const columnStats = useMemo(() => {
    const total = rows.length || 1;
    return headers.map((header) => {
      let filled = 0;
      for (const row of rows) {
        if (row[header] !== undefined && String(row[header]).trim() !== "") {
          filled++;
        }
      }
      return {
        header,
        fillPct: Math.round((filled / total) * 100),
      };
    });
  }, [headers, rows]);

  const filteredRows = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return rows.map((row, idx) => ({ row, rowNumber: idx + 1 }));

    const matches: { row: Record<string, string>; rowNumber: number }[] = [];
    rows.forEach((row, idx) => {
      const hit = headers.some((h) =>
        String(row[h] ?? "")
          .toLowerCase()
          .includes(term),
      );
      if (hit) matches.push({ row, rowNumber: idx + 1 });
    });
    return matches;
  }, [headers, rows, query]);

  const visibleRows = filteredRows.slice(0, MAX_RENDERED_ROWS);

  return (
    <div className="space-y-4">
      {/* Detected columns strip */}
      <div className="space-y-2">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
          Detected Columns ({headers.length})
        </p>
        <div className="flex flex-wrap gap-1.5">
          {columnStats.map((col) => (
            <span
              key={col.header}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-hairline bg-canvas px-2 py-1 font-mono text-[11px] text-ink"
            >
              <span>{col.header}</span>
              <span
                className={col.fillPct < 100 ? "text-ink-muted" : "text-pine"}
              >
                {col.fillPct}%
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Search & count toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <svg
            width="14"
            height="14"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
          >
            <circle
              cx="9"
              cy="9"
              r="5.5"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M13.2 13.2L16.5 16.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
            />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter raw rows..."
            className="w-full rounded-[4px] border border-hairline bg-canvas py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-border-strong focus:outline-none"
          />
        </div>

        <p className="font-mono text-[11px] text-ink-muted">
          Showing {visibleRows.length.toLocaleString()} of{" "}
          {filteredRows.length.toLocaleString()} rows
          {filteredRows.length > MAX_RENDERED_ROWS
            ? ` (capped at ${MAX_RENDERED_ROWS} for preview)`
            : ""}
        </p>
      </div>

      {/* Scrollable editorial data table */}
      <div className="overflow-auto max-h-[420px] rounded-[6px] border border-hairline bg-surface">
        <table className="min-w-full text-left text-xs whitespace-nowrap">
          <thead className="sticky top-0 z-10 bg-subtle">
            <tr className="border-b border-hairline font-mono text-[10px] uppercase tracking-wide text-ink-muted">
              <th className="px-4 py-2.5 font-semibold">#</th>
              {headers.map((h) => (
                <th key={h} className="px-4 py-2.5 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-row-divider">
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={headers.length + 1}
                  className="px-4 py-10 text-center text-xs text-ink-muted"
                >
                  No rows match &ldquo;{query}&rdquo;.
                </td>
              </tr>
            ) : (
              visibleRows.map(({ row, rowNumber }) => (
                <tr key={rowNumber} className="hover:bg-canvas/60">
                  <td className="px-4 py-2 font-mono text-ink-muted">
                    {rowNumber}
                  </td>
                  {headers.map((h) => (
                    <td key={h} className="px-4 py-2 text-ink">
                      {row[h] ?? ""}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
