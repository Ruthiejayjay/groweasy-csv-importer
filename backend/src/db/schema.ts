export const SCHEMA_SQL = `
  CREATE EXTENSION IF NOT EXISTS "pgcrypto";

  CREATE TABLE IF NOT EXISTS imports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    raw_csv TEXT NOT NULL,
    total_rows INTEGER NOT NULL,
    total_imported INTEGER NOT NULL,
    total_skipped INTEGER NOT NULL,
    duration_ms INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_imports_user_created
    ON imports (user_id, created_at DESC);

  CREATE TABLE IF NOT EXISTS import_rows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    import_id UUID NOT NULL REFERENCES imports(id) ON DELETE CASCADE,
    row_number INTEGER,
    status TEXT NOT NULL CHECK (status IN ('imported', 'skipped')),
    skip_reason TEXT,

    created_at_lead TEXT,
    name TEXT,
    email TEXT,
    country_code TEXT,
    mobile_without_country_code TEXT,
    company TEXT,
    city TEXT,
    state TEXT,
    country TEXT,
    lead_owner TEXT,
    crm_status TEXT,
    crm_note TEXT,
    data_source TEXT,
    possession_time TEXT,
    description TEXT,

    raw_data JSONB,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_import_rows_import_id
    ON import_rows (import_id);
`;