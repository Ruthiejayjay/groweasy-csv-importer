import { pool } from "./pool";
import { AiSummary, ImportedRow, SkippedRow } from "../types/importResult";
import { SchemaMode, TargetColumn } from "../types/schema";

export interface SaveImportInput {
  userId: string;
  fileName: string;
  fileSize: number;
  rawCsv: string;
  schemaMode: SchemaMode;
  columns: TargetColumn[];
  aiSummary: AiSummary;
  totalRows: number;
  imported: ImportedRow[];
  skipped: SkippedRow[];
  cellsCleaned: number;
  durationMs: number;
}

interface RowToInsert {
  rowNumber: number;
  status: "imported" | "skipped";
  skipReason: string | null;
  cleanedData: Record<string, string | null> | null;
  rawData: Record<string, string> | null;
}

const BULK_CHUNK_SIZE = 500;

export async function saveImport(input: SaveImportInput): Promise<string> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const importRes = await client.query<{ id: string }>(
      `INSERT INTO imports (
        user_id, file_name, file_size, raw_csv,
        schema_mode, target_columns, ai_summary,
        total_rows, total_imported, total_skipped, cells_cleaned, duration_ms
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING id`,
      [
        input.userId,
        input.fileName,
        input.fileSize,
        input.rawCsv,
        input.schemaMode,
        JSON.stringify(input.columns),
        JSON.stringify(input.aiSummary),
        input.totalRows,
        input.imported.length,
        input.skipped.length,
        input.cellsCleaned,
        input.durationMs,
      ],
    );

    const importId = importRes.rows[0].id;

    const allRows: RowToInsert[] = [
      ...input.imported.map((r) => ({
        rowNumber: r.row,
        status: "imported" as const,
        skipReason: null,
        cleanedData: r.data,
        rawData: null,
      })),
      ...input.skipped.map((s) => ({
        rowNumber: s.row,
        status: "skipped" as const,
        skipReason: s.reason,
        cleanedData: null,
        rawData: s.raw,
      })),
    ];

    for (let i = 0; i < allRows.length; i += BULK_CHUNK_SIZE) {
      const chunk = allRows.slice(i, i + BULK_CHUNK_SIZE);
      const values: unknown[] = [];
      const placeholders: string[] = [];

      chunk.forEach((row, idx) => {
        const base = idx * 6;
        placeholders.push(
          `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6})`,
        );
        values.push(
          importId,
          row.rowNumber,
          row.status,
          row.skipReason,
          row.cleanedData ? JSON.stringify(row.cleanedData) : null,
          row.rawData ? JSON.stringify(row.rawData) : null,
        );
      });

      await client.query(
        `INSERT INTO import_rows (
          import_id, row_number, status, skip_reason, cleaned_data, raw_data
        )
        VALUES ${placeholders.join(", ")}`,
        values,
      );
    }

    await client.query("COMMIT");
    return importId;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}