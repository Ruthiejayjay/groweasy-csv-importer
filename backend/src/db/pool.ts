import { Pool } from "pg";
import { SCHEMA_SQL } from "./schema";

if(!process.env.DATABASE_URL) {
    console.warn("DATABASE_URL is not set, database calls will fail.");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function initDb(): Promise<void> {
  await pool.query(SCHEMA_SQL);
  console.log("PostgreSQL schema verified");
}