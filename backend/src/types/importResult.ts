import { SchemaMode, TargetColumn } from "./schema";

export type CleanedRecord = Record<string, string | null>;

export interface ImportedRow {
  row: number;
  data: CleanedRecord;
}

export interface SkippedRow {
  row: number;
  reason: string;
  raw: Record<string, string>;
}

export interface AiSummary {
  detectedDomain: string;
  summary: string;
  issuesDetected: string[];
}

export interface ImportResult {
  importId?: string;
  fileName: string;
  schemaMode: SchemaMode;
  columns: TargetColumn[];
  aiSummary: AiSummary;
  imported: ImportedRow[];
  skipped: SkippedRow[];
  totalRows: number;
  totalImported: number;
  totalSkipped: number;
  cellsCleaned: number;
  durationMs: number;
}