"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ColumnType, SchemaMode } from "@/lib/types";

interface PresetField {
  key: string;
  label: string;
  type: ColumnType;
  description: string;
}

interface SchemaPreset {
  id: Exclude<SchemaMode, "custom">;
  name: string;
  description: string;
  fields: PresetField[];
}

const CLEANING_RULES: { type: string; behavior: string }[] = [
  { type: "email", behavior: "Lowercased and trimmed; extracts primary email from surrounding text." },
  { type: "phone", behavior: "Strips separators and formatting while preserving digits and leading +." },
  { type: "date", behavior: "Standardizes mixed date formats to ISO YYYY-MM-DD." },
  { type: "currency", behavior: "Removes currency symbols and commas; formats cleanly to 2 decimals." },
  { type: "boolean", behavior: "Normalizes yes/no, y/n, 1/0, and active/inactive to true or false." },
  { type: "category", behavior: "Unifies inconsistent casing and spelling variants into one label." },
];

export default function SchemaPresetsPage() {
  const [presets, setPresets] = useState<SchemaPreset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    apiFetch<{ presets: SchemaPreset[] }>("/api/presets")
      .then((data) => {
        if (active) setPresets(data.presets || []);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load schema presets.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Automatic normalization reference */}
      <section className="overflow-hidden rounded-[6px] border border-hairline bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-subtle px-5 py-3">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wide text-ink-secondary">
            Automatic Field Normalization
          </h2>
          <span className="text-xs text-ink-muted">
            Applied automatically across every preset
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-hairline">
          {CLEANING_RULES.map((rule) => (
            <div key={rule.type} className="space-y-1.5 border-b border-row-divider px-5 py-4">
              <span className="inline-block rounded-[4px] bg-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-ink">
                {rule.type}
              </span>
              <p className="text-xs leading-relaxed text-ink-secondary">
                {rule.behavior}
              </p>
            </div>
          ))}
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-[4px] border border-rust/30 bg-rust-tint px-4 py-3 text-[13px] text-rust"
        >
          {error}
        </div>
      )}

      {/* Skeleton loader */}
      {loading && (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-[6px] border border-hairline bg-surface p-5 space-y-3"
            >
              <div className="h-4 w-48 rounded-[3px] bg-subtle animate-pulse" />
              <div className="h-3 w-96 max-w-full rounded-[3px] bg-subtle animate-pulse" />
              <div className="h-24 w-full rounded-[4px] bg-canvas animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {/* Loaded Presets */}
      {!loading &&
        presets.map((preset) => (
          <section
            key={preset.id}
            className="overflow-hidden rounded-[6px] border border-hairline bg-surface"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline px-5 py-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-[15px] font-semibold text-ink">
                    {preset.name}
                  </h3>
                  <span className="rounded-[4px] bg-pine-tint px-2 py-0.5 font-mono text-[11px] font-medium text-pine">
                    {preset.fields.length === 0
                      ? "dynamic columns"
                      : `${preset.fields.length} fields`}
                  </span>
                </div>
                <p className="text-[13px] text-ink-secondary">
                  {preset.description}
                </p>
              </div>

              <Link
                href="/"
                className="rounded-[4px] border border-border-strong bg-surface px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-subtle transition-colors"
              >
                Use in New Import
              </Link>
            </div>

            {preset.fields.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-hairline bg-subtle font-mono text-[10px] uppercase tracking-wide text-ink-muted">
                      <th className="px-5 py-2.5 font-semibold">Column Key</th>
                      <th className="px-5 py-2.5 font-semibold">Label</th>
                      <th className="px-5 py-2.5 font-semibold">Type</th>
                      <th className="px-5 py-2.5 font-semibold">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-row-divider">
                    {preset.fields.map((field) => (
                      <tr key={field.key} className="hover:bg-canvas/60">
                        <td className="px-5 py-2.5 font-mono font-medium text-ink">
                          {field.key}
                        </td>
                        <td className="px-5 py-2.5 text-ink">{field.label}</td>
                        <td className="px-5 py-2.5">
                          <span className="rounded-[4px] bg-subtle px-2 py-0.5 font-mono text-[11px] text-ink-secondary">
                            {field.type}
                          </span>
                        </td>
                        <td className="px-5 py-2.5 text-ink-secondary">
                          {field.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-5 py-4 text-xs text-ink-secondary">
                Inspects your file&apos;s headers and sample rows, keeps all meaningful
                columns, renames headers cleanly, and normalizes dates, numbers,
                emails, phones, and categories without requiring a fixed template.
              </div>
            )}
          </section>
        ))}
    </div>
  );
}