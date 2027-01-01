export const SCHEMA_SQL = `
  CREATE EXTENSION IF NOT EXISTS "pgcrypto";

  CREATE TABLE IF NOT EXISTS imports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    raw_csv TEXT NOT NULL,
    schema_mode TEXT NOT NULL DEFAULT 'auto',
    target_columns JSONB NOT NULL DEFAULT '[]'::jsonb,
    ai_summary JSONB,
    total_rows INTEGER NOT NULL,
    total_imported INTEGER NOT NULL,
    total_skipped INTEGER NOT NULL,
    cells_cleaned INTEGER NOT NULL DEFAULT 0,
    duration_ms INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  ALTER TABLE imports ADD COLUMN IF NOT EXISTS schema_mode TEXT NOT NULL DEFAULT 'auto';
  ALTER TABLE imports ADD COLUMN IF NOT EXISTS target_columns JSONB NOT NULL DEFAULT '[]'::jsonb;
  ALTER TABLE imports ADD COLUMN IF NOT EXISTS ai_summary JSONB;
  ALTER TABLE imports ADD COLUMN IF NOT EXISTS cells_cleaned INTEGER NOT NULL DEFAULT 0;

  CREATE INDEX IF NOT EXISTS idx_imports_user_created
    ON imports (user_id, created_at DESC);

  CREATE TABLE IF NOT EXISTS import_rows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    import_id UUID NOT NULL REFERENCES imports(id) ON DELETE CASCADE,
    row_number INTEGER,
    status TEXT NOT NULL CHECK (status IN ('imported', 'skipped')),
    skip_reason TEXT,
    cleaned_data JSONB,
    raw_data JSONB,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  ALTER TABLE import_rows ADD COLUMN IF NOT EXISTS cleaned_data JSONB;

  CREATE INDEX IF NOT EXISTS idx_import_rows_import_id
    ON import_rows (import_id);
`;