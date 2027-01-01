import { RawRow } from "./csvService";
import { ColumnType, ImportOptions, TargetColumn, TransformPlan } from "../types/schema";
import { CleanedRecord, ImportedRow, SkippedRow } from "../types/importResult";

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

function normalizeCell(
  rawValue: string,
  type: ColumnType,
  valueLookup: Map<string, string>,
): { value: string | null; changed: boolean } {
  const trimmed = rawValue.replace(/\s+/g, " ").trim();
  if (!trimmed) {
    return { value: null, changed: rawValue !== "" };
  }

  let normalized = trimmed;

  switch (type) {
    case "email": {
      const match = trimmed.match(EMAIL_REGEX);
      normalized = (match ? match[0] : trimmed).toLowerCase();
      break;
    }
    case "phone": {
      const hasPlus = trimmed.startsWith("+");
      const digits = trimmed.replace(/[^\d]/g, "");
      normalized = digits ? `${hasPlus ? "+" : ""}${digits}` : trimmed;
      break;
    }
    case "number":
    case "currency": {
      const stripped = trimmed.replace(/[$€£₹,\s]/g, "");
      const num = Number(stripped);
      if (!Number.isNaN(num) && stripped !== "") {
        normalized = type === "currency" ? num.toFixed(2) : String(num);
      }
      break;
    }
    case "date": {
      const parsed = new Date(trimmed);
      if (!Number.isNaN(parsed.getTime()) && trimmed.length >= 6) {
        normalized = parsed.toISOString().split("T")[0];
      }
      break;
    }
    case "boolean": {
      const lower = trimmed.toLowerCase();
      if (["true", "yes", "y", "1", "active"].includes(lower)) {
        normalized = "true";
      } else if (["false", "no", "n", "0", "inactive"].includes(lower)) {
        normalized = "false";
      }
      break;
    }
    case "category": {
      const mapped = valueLookup.get(trimmed.toLowerCase());
      if (mapped) normalized = mapped;
      break;
    }
    case "string":
    default:
      break;
  }

  return { value: normalized, changed: normalized !== rawValue };
}

function buildValueLookup(col: TargetColumn): Map<string, string> {
  const map = new Map<string, string>();
  for (const entry of col.valueMap || []) {
    if (entry.from && entry.to) {
      map.set(entry.from.trim().toLowerCase(), entry.to.trim());
    }
  }
  return map;
}

export interface TransformOutput {
  imported: ImportedRow[];
  skipped: SkippedRow[];
  cellsCleaned: number;
}

export function applyTransformPlan(
  rows: RawRow[],
  plan: TransformPlan,
  options: ImportOptions,
): TransformOutput {
  const imported: ImportedRow[] = [];
  const skipped: SkippedRow[] = [];
  let cellsCleaned = 0;

  const lookups = new Map<string, Map<string, string>>(
    plan.columns.map((col) => [col.key, buildValueLookup(col)]),
  );

  const requiredFields = new Set(options.requiredFields || []);
  const seenSignatures = new Set<string>();

  for (let i = 0; i < rows.length; i++) {
    const raw = rows[i];
    const rowNumber = i + 1;
    const cleaned: CleanedRecord = {};
    let hasAnyValue = false;

    for (const col of plan.columns) {
      const parts = col.sourceColumns
        .map((src) => (raw[src] ?? "").trim())
        .filter(Boolean);

      const rawCombined =
        parts.length === 0
          ? ""
          : parts.length === 1
            ? raw[col.sourceColumns[0]] ?? ""
            : parts.join(col.joinWith ?? " ");

      const { value, changed } = normalizeCell(
        rawCombined,
        col.type,
        lookups.get(col.key) || new Map(),
      );

      cleaned[col.key] = value;
      if (value !== null) hasAnyValue = true;
      if (changed && value !== null) cellsCleaned++;
    }

    if (!hasAnyValue) {
      skipped.push({
        row: rowNumber,
        reason: "Empty row — no values present",
        raw,
      });
      continue;
    }

    if (requiredFields.size > 0) {
      const missing = Array.from(requiredFields).filter((field) => !cleaned[field]);
      if (missing.length > 0) {
        skipped.push({
          row: rowNumber,
          reason: `Missing required field(s): ${missing.join(", ")}`,
          raw,
        });
        continue;
      }
    }

    if (options.deduplicate) {
      const signature = JSON.stringify(cleaned);
      if (seenSignatures.has(signature)) {
        skipped.push({
          row: rowNumber,
          reason: "Duplicate row",
          raw,
        });
        continue;
      }
      seenSignatures.add(signature);
    }

    imported.push({ row: rowNumber, data: cleaned });
  }

  return { imported, skipped, cellsCleaned };
}