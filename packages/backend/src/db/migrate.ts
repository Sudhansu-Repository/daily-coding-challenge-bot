import { SCHEMA_SQL } from "./schema.js";
import { createPool } from "./pool.js";

async function main(): Promise<void> {
  const pool = createPool();
  try {
    await pool.query(SCHEMA_SQL);
    console.log("Migrations applied: challenges table is up to date.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});