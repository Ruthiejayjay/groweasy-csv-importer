import { Pool } from "pg";
import { SCHEMA_SQL } from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.warn("DATABASE_URL is not set, database calls will fail.");
}

const isLocal =
  connectionString?.includes("localhost") ||
  connectionString?.includes("127.0.0.1") ||
  connectionString?.includes("@postgres:");

export const pool = new Pool({
  connectionString,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

pool.on("error", (err) => {
  console.warn("Idle PostgreSQL client closed:", err.message);
});

export async function initDb(): Promise<void> {
  await pool.query(SCHEMA_SQL);
  console.log("PostgreSQL schema verified");
}