import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";

// The .env lives at the repository root (three levels above packages/backend/src/db).
dotenv.config({ path: fileURLToPath(new URL("../../../.env", import.meta.url)) });

export function createPool(databaseUrl?: string): pg.Pool {
  const url = databaseUrl ?? process.env.DATABASE_URL;
  if (!url) {
    throw new Error("Missing required environment variable: DATABASE_URL");
  }
  return new pg.Pool({ connectionString: url });
}