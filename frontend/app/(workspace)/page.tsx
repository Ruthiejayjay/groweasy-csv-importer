"use client";

import { useState } from "react";
import Papa from "papaparse";
import { useAuth } from "@clerk/nextjs";
import StepIndicator from "@/components/StepIndicator";
import UploadZone from "@/components/UploadZone";
import SampleCsvDirectory from "@/components/SampleCsvDirectory";
import PreviewTable from "@/components/PreviewTable";
import ProgressBar from "@/components/ProgressBar";
import ResultsTable from "@/components/ResultsTable";
import { apiFetch } from "@/lib/api";
import { createSampleCsvFile, SampleCsv } from "@/lib/sampleCsvs";
import { ImportResult, ImportStep, SchemaMode } from "@/lib/types";

const MODE_OPTIONS: { id: SchemaMode; label: string; hint: string }[] = [
  {
    id: "auto",
    label: "Auto-Clean (Any CSV)",
    hint: "Preserve and clean the file's own columns",
  },
  {
    id: "crm_leads",
    label: "CRM Leads",
    hint: "Map to universal contact fields",
  },
  {
    id: "ecommerce_orders",
    label: "E-commerce Orders",
    hint: "Standardize order exports",
  },
  {
    id: "product_inventory",
    label: "Product Inventory",
    hint: "Clean SKU and stock sheets",
  },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function NewImportPage() {
  const [step, setStep] = useState<ImportStep>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [schemaMode, setSchemaMode] = useState<SchemaMode>("auto");
  const [deduplicate, setDeduplicate] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { getToken } = useAuth();

  function handleFileSelected(selectedFile: File) {
    setError(null);
    setFile(selectedFile);

    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedRows = results.data as Record<string, string>[];
        const parsedHeaders = results.meta.fields || [];

        if (parsedRows.length === 0) {
          setError("This CSV appears to have no data rows.");
          return;
        }

        setHeaders(parsedHeaders);
        setRows(parsedRows);
        setStep("preview");
      },
      error: (err) => {
        setError(`Could not parse CSV: ${err.message}`);
      },
    });
  }

  function handleLoadSample(sample: SampleCsv) {
    setSchemaMode(sample.schemaMode);
    setDeduplicate(Boolean(sample.recommendedDeduplicate));
    handleFileSelected(createSampleCsvFile(sample));
  }

  async function handleConfirm() {
    if (!file) return;
    setStep("processing");
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("schemaMode", schemaMode);
      formData.append("deduplicate", String(deduplicate));

      const token = await getToken();
      const data = await apiFetch<ImportResult>(
        "/api/import",
        { method: "POST", body: formData },
        token,
      );

      setResult(data);
      setStep("results");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong during import.",
      );
      setStep("preview");
    }
  }

  function handleReset() {
    setStep("upload");
    setFile(null);
    setHeaders([]);
    setRows([]);
    setSchemaMode("auto");
    setDeduplicate(false);
    setResult(null);
    setError(null);
  }

  return (
    <div className="space-y-6">
      <StepIndicator currentStep={step} />

      {error && (
        <div
          role="alert"
          className="rounded-[4px] border border-rust/30 bg-rust-tint px-4 py-3 text-[13px] text-rust"
        >
          {error}
        </div>
      )}

      <section className="rounded-[6px] border border-hairline bg-surface p-6 lg:p-7">
        {step === "upload" && (
          <UploadZone
            onFileSelected={handleFileSelected}
            onError={(msg) => setError(msg)}
          />
        )}

        {step === "preview" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
              <div className="space-y-1">
                <p className="font-mono text-xs font-medium text-ink">
                  {file?.name}
                </p>
                <p className="font-mono text-[11px] text-ink-muted">
                  {file ? `${formatFileSize(file.size)} · ` : ""}
                  {rows.length.toLocaleString()} rows &middot; {headers.length}{" "}
                  columns
                </p>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-ink-secondary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={deduplicate}
                  onChange={(e) => setDeduplicate(e.target.checked)}
                  className="h-3.5 w-3.5 rounded-[3px] border-border-strong accent-pine"
                />
                Remove duplicate rows
              </label>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Target Schema
              </p>
              <div className="flex flex-wrap gap-2">
                {MODE_OPTIONS.map((opt) => {
                  const active = schemaMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSchemaMode(opt.id)}
                      title={opt.hint}
                      className={`rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "border-ink bg-ink text-ink-inverse"
                          : "border-hairline bg-canvas text-ink-secondary hover:bg-subtle hover:text-ink"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <PreviewTable headers={headers} rows={rows} />

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={handleReset}
                className="rounded-[4px] border border-border-strong bg-surface px-4 py-2 text-[13px] font-medium text-ink hover:bg-subtle transition-colors cursor-pointer"
              >
                Choose a different file
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="rounded-[4px] bg-ink px-4 py-2 text-[13px] font-medium text-ink-inverse hover:opacity-90 transition-opacity cursor-pointer"
              >
                Clean &amp; import {rows.length.toLocaleString()} rows
              </button>
            </div>
          </div>
        )}

        {step === "processing" && <ProgressBar rowCount={rows.length} />}

        {step === "results" && result && (
          <div className="space-y-5">
            <ResultsTable result={result} />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleReset}
                className="rounded-[4px] border border-border-strong bg-surface px-4 py-2 text-[13px] font-medium text-ink hover:bg-subtle transition-colors cursor-pointer"
              >
                Import another file
              </button>
            </div>
          </div>
        )}
      </section>

      {step === "upload" && (
        <SampleCsvDirectory onSelectSample={handleLoadSample} />
      )}
    </div>
  );
}
