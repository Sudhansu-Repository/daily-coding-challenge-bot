import { QUESTION_BANK } from "../questions.js";
import { createPool } from "./pool.js";

async function main(): Promise<void> {
  const pool = createPool();
  try {
    for (const q of QUESTION_BANK) {
      await pool.query(
        `INSERT INTO challenges
           (slug, title, difficulty, topic, statement, hints, answer_explanation, solution_code, complexity)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (slug) DO NOTHING`,
        [
          q.slug,
          q.title,
          q.difficulty,
          q.topic,
          q.statement,
          JSON.stringify(q.hints),
          q.answerExplanation,
          q.solutionCode,
          q.complexity,
        ],
      );
    }
    const { rows } = await pool.query("SELECT COUNT(*)::int AS count FROM challenges");
    console.log(`Seeded question bank: ${rows[0].count} challenges in the database.`);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});