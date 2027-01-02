"use client";

import { SAMPLE_CSVS, SampleCsv } from "@/lib/sampleCsvs";

interface SampleCsvDirectoryProps {
  onSelectSample: (sample: SampleCsv) => void;
}

export default function SampleCsvDirectory({
  onSelectSample,
}: SampleCsvDirectoryProps) {
  return (
    <section className="overflow-hidden rounded-[6px] border border-hairline bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-subtle px-5 py-3">
        <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wide text-ink-secondary">
          Test with a sample file
        </h2>
        <span className="text-xs text-ink-muted">
          Realistic messy exports you can preview immediately
        </span>
      </div>

      <div className="divide-y divide-row-divider">
        {SAMPLE_CSVS.map((sample) => (
          <div
            key={sample.id}
            className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-canvas/60 transition-colors"
          >
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4 min-w-0">
              <span className="font-mono text-xs font-medium text-ink sm:w-[200px] shrink-0 truncate">
                {sample.fileName}
              </span>
              <span className="inline-flex w-fit rounded-[4px] bg-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-ink-secondary shrink-0">
                {sample.modeLabel}
              </span>
              <p className="text-xs text-ink-secondary truncate">
                {sample.detail}
              </p>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
              <span className="font-mono text-[11px] text-ink-muted">
                {sample.rowCount} rows
              </span>
              <button
                type="button"
                onClick={() => onSelectSample(sample)}
                className="rounded-[4px] border border-border-strong bg-surface px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-subtle transition-colors cursor-pointer"
              >
                Load
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}