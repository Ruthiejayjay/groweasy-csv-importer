import { pool } from "./pool";
import { CrmRecord } from "../types/crm";
import { SkippedRecord } from "../services/validationService";

export interface SaveImportInput {
  userId: string;
  fileName: string;
  fileSize: number;
  rawCsv: string;
  totalRows: number;
  imported: CrmRecord[];
  skipped: SkippedRecord[];
  durationMs: number;
}

export async function saveImport(input: SaveImportInput): Promise<string> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const importRes = await client.query<{ id: string }>(
      `INSERT INTO imports (
        user_id, file_name, file_size, raw_csv,
        total_rows, total_imported, total_skipped, duration_ms
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id`,
      [
        input.userId,
        input.fileName,
        input.fileSize,
        input.rawCsv,
        input.totalRows,
        input.imported.length,
        input.skipped.length,
        input.durationMs,
      ],
    );

    const importId = importRes.rows[0].id;

    for (const row of input.imported) {
      await client.query(
        `INSERT INTO import_rows (
          import_id, status,
          created_at_lead, name, email, country_code, mobile_without_country_code,
          company, city, state, country, lead_owner,
          crm_status, crm_note, data_source, possession_time, description
        )
        VALUES ($1, 'imported', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
        [
          importId,
          row.created_at,
          row.name,
          row.email,
          row.country_code,
          row.mobile_without_country_code,
          row.company,
          row.city,
          row.state,
          row.country,
          row.lead_owner,
          row.crm_status || null,
          row.crm_note,
          row.data_source || null,
          row.possession_time,
          row.description,
        ],
      );
    }

    for (const row of input.skipped) {
      await client.query(
        `INSERT INTO import_rows (
          import_id, row_number, status, skip_reason, raw_data
        )
        VALUES ($1, $2, 'skipped', $3, $4)`,
        [importId, row.row, row.reason, JSON.stringify(row.raw)],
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