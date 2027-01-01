export interface CrmRecord {
  created_at: string | null;
  name: string | null;
  email: string | null;
  country_code: string | null;
  mobile_without_country_code: string | null;
  company: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  lead_owner: string | null;
  crm_status: string | null;
  crm_note: string | null;
  data_source: string | null;
  possession_time: string | null;
  description: string | null;
}

export interface SkippedRecord {
  row: number;
  reason: string;
  raw: Record<string, unknown>;
}

export type SchemaMode =
  | "auto"
  | "crm_leads"
  | "ecommerce_orders"
  | "product_inventory"
  | "custom";

export type ColumnType =
  | "string"
  | "email"
  | "phone"
  | "number"
  | "currency"
  | "date"
  | "boolean"
  | "category";

export interface TargetColumn {
  key: string;
  label: string;
  sourceColumns: string[];
  type: ColumnType;
  description?: string | null;
}

export interface ImportedRow {
  row: number;
  data: Record<string, string | null>;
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

export type ImportStep = "upload" | "preview" | "processing" | "results";