"use client";

import Link from "next/link";

export default function FormerFilesPage() {
  return (
    <div className="space-y-6">
      {/* Unified Monochrome Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-[6px] border border-hairline bg-surface divide-y lg:divide-y-0 lg:divide-x divide-hairline">
        {[
          { label: "SAVED FILES", value: "0", sub: "saved in your account" },
          { label: "ROWS CLEANED", value: "0", sub: "across all imports" },
          {
            label: "CELLS NORMALIZED",
            value: "0",
            sub: "dates, prices, labels",
          },
          { label: "AVG DURATION", value: "-", sub: "per uploaded CSV" },
        ].map((metric) => (
          <div key={metric.label} className="px-5 py-4 space-y-0.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
              {metric.label}
            </p>
            <p className="font-mono text-[22px] font-semibold text-ink">
              {metric.value}
            </p>
            <p className="text-[11px] text-ink-muted">{metric.sub}</p>
          </div>
        ))}
      </section>

      {/* Saved Files Directory Container */}
      <section className="overflow-hidden rounded-[6px] border border-hairline bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-5 py-3.5">
          <div className="flex items-center gap-2 rounded-[4px] border border-hairline bg-canvas px-3 py-1.5 text-xs text-ink-muted w-full sm:w-72">
            <svg
              width="14"
              height="14"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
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
            <span>Search saved files...</span>
          </div>

          <Link
            href="/"
            className="rounded-[4px] bg-ink px-3.5 py-2 text-xs font-medium text-ink-inverse hover:opacity-90 transition-opacity"
          >
            + New Import
          </Link>
        </div>

        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <p className="text-sm font-semibold text-ink">
            Your saved imports will appear here
          </p>
          <p className="mt-1 max-w-md text-xs text-ink-secondary">
            Every CSV you clean is already being stored in your account. History
            browsing, reopening, and re-downloading will connect here next.
          </p>
          <Link
            href="/"
            className="mt-5 rounded-[4px] border border-border-strong bg-surface px-4 py-2 text-xs font-medium text-ink hover:bg-subtle transition-colors"
          >
            Upload a CSV file
          </Link>
        </div>
      </section>
    </div>
  );
}
