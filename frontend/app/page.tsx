"use client";

import { useState } from "react";
import Papa from "papaparse";
import { useAuth, UserButton } from "@clerk/nextjs";
import UploadZone from "@/components/UploadZone";
import PreviewTable from "@/components/PreviewTable";
import ProgressBar from "@/components/ProgressBar";
import ResultsTable from "@/components/ResultsTable";
import ThemeToggle from "@/components/ThemeToggle";
import { ImportResult, ImportStep, SchemaMode } from "@/lib/types";

const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const API_URL = RAW_API_URL.replace(/\/+$/, "").replace(/\/api$/, "");

const MODE_OPTIONS: { id: SchemaMode; label: string; hint: string }[] = [
  {
    id: "auto",
    label: "Auto-Clean (Any CSV)",
    hint: "Preserve & clean file's own columns",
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
    hint: "Clean SKU & stock sheets",
  },
];

export default function Home() {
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

      const res = await fetch(`${API_URL}/api/import`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      if (!res.ok) {
        const body = await res
          .json()
          .catch(() => ({ message: `Import failed (HTTP ${res.status})` }));
        throw new Error(body.message || `Server responded with ${res.status}`);
      }

      const data: ImportResult = await res.json();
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
    setResult(null);
    setError(null);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-start justify-between mb-7">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-50">
            RowCraft
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Upload any CSV file and let AI clean, normalize, and structure it.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <UserButton />
        </div>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
        {step === "upload" && (
          <UploadZone onFileSelected={handleFileSelected} />
        )}

        {step === "preview" && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {MODE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSchemaMode(opt.id)}
                    title={opt.hint}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      schemaMode === opt.id
                        ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300"
                        : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={deduplicate}
                  onChange={(e) => setDeduplicate(e.target.checked)}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                Remove duplicate rows
              </label>
            </div>

            <PreviewTable headers={headers} rows={rows} />

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={handleReset}
                className="px-5 py-2.5 text-sm font-semibold rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                Choose a different file
              </button>
              <button
                onClick={handleConfirm}
                className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Clean &amp; import {rows.length} rows
              </button>
            </div>
          </>
        )}

        {step === "processing" && <ProgressBar rowCount={rows.length} />}

        {step === "results" && result && (
          <>
            <ResultsTable result={result} />
            <div className="flex justify-end mt-5">
              <button
                onClick={handleReset}
                className="px-5 py-2.5 text-sm font-semibold rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                Import another file
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
