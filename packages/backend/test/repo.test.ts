import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";
import { SCHEMA_SQL } from "../src/db/schema.js";
import { ChallengeRepository, toDTO } from "../src/repo.js";

/**
 * Repository tests run against the local docker postgres in a throwaway database
 * (test_database exists; created here and dropped after). Skipped when the server
 * is unreachable so the suite stays usable without docker.
 */
const ADMIN_URL = process.env.TEST_DATABASE_URL ?? "postgres://challenge:challenge@localhost:5432/postgres";
const TEST_DB = `daily_challenge_test_${process.pid}`;

let pool: pg.Pool;
let repo: ChallengeRepository;
let available = true;

async function insertChallenge(slug: string): Promise<number> {
  const { rows } = await pool.query<{ id: number }>(
    `INSERT INTO challenges (slug, title, difficulty, topic, statement, hints, answer_explanation, solution_code, complexity)
     VALUES ($1, $2, 'easy', 'test', 'stmt', '[]', 'expl', 'code', 'O(1)') RETURNING id`,
    [slug, slug],
  );
  return rows[0].id;
}

before(async () => {
  try {
    const admin = new pg.Pool({ connectionString: ADMIN_URL });
    await admin.query(`CREATE DATABASE ${TEST_DB}`);
    await admin.end();
    pool = new pg.Pool({ connectionString: ADMIN_URL.replace("/postgres", `/${TEST_DB}`) });
    await pool.query(SCHEMA_SQL);
    repo = new ChallengeRepository(pool);
  } catch {
    available = false;
  }
});

after(async () => {
  if (!available) return;
  await pool.end();
  const admin = new pg.Pool({ connectionString: ADMIN_URL });
  await admin.query(`DROP DATABASE IF EXISTS ${TEST_DB} WITH (FORCE)`);
  await admin.end();
});

test("pickNext returns the first unposted challenge by slug and null when exhausted", async (t) => {
  if (!available) return t.skip("postgres not available");
  const idA = await insertChallenge("alpha");
  const idB = await insertChallenge("beta");

  const first = await repo.pickNext();
  assert.equal(first?.slug, "alpha");

  await repo.markQuestionPosted(idA);
  const second = await repo.pickNext();
  assert.equal(second?.slug, "beta");

  await repo.markQuestionPosted(idB);
  assert.equal(await repo.pickNext(), null);
});

test("findPendingAnswer returns the most recent question without an answer", async (t) => {
  if (!available) return t.skip("postgres not available");

  // Clear any pending answers left by earlier tests so the assertions below are exact.
  await pool.query("UPDATE challenges SET question_posted_at = NULL, answer_posted_at = NULL");

  const idC = await insertChallenge("gamma");
  await pool.query("UPDATE challenges SET question_posted_at = '2026-12-14T09:00:00Z' WHERE id = $1", [idC]);
  const idD = await insertChallenge("delta");
  await pool.query("UPDATE challenges SET question_posted_at = '2026-12-15T09:00:00Z' WHERE id = $1", [idD]);

  const pending = await repo.findPendingAnswer();
  assert.equal(pending?.slug, "delta");
  await repo.markAnswerPosted(idD);
  assert.equal((await repo.findPendingAnswer())?.slug, "gamma");
});

test("markAnswerPosted is a no-op for a challenge without a posted question", async (t) => {
  if (!available) return t.skip("postgres not available");
  const idE = await insertChallenge("epsilon");
  await repo.markAnswerPosted(idE);
  const row = await repo.findBySlug("epsilon");
  assert.equal(row?.answer_posted_at, null);
});

test("listPosted returns only posted challenges newest first and count totals the bank", async (t) => {
  if (!available) return t.skip("postgres not available");
  const gamma = await repo.findBySlug("gamma");
  assert.ok(gamma);
  const posted = await repo.listPosted(100, 0);
  assert.ok(posted.some((r) => r.slug === "gamma"));
  // Every returned row must be posted; ordering is by posted time (nulls last in DESC).
  assert.ok(posted.every((r) => r.question_posted_at !== null));
  const timestamps = posted.map((r) => r.question_posted_at ?? "");
  const sorted = [...timestamps].sort().reverse();
  assert.deepEqual(timestamps, sorted);

  const total = await repo.count();
  assert.ok(total >= 5);
});

test("toDTO maps a posted row with answer once released", async (t) => {
  if (!available) return t.skip("postgres not available");
  // Clear gamma's answer state, then check the DTO reflects "question posted, answer pending".
  await pool.query("UPDATE challenges SET answer_posted_at = NULL WHERE slug = 'gamma'");
  const row = await repo.findBySlug("gamma");
  assert.ok(row);
  const dto = toDTO(row, false);
  assert.equal(dto.slug, "gamma");
  assert.equal(dto.answer, undefined); // answer not posted yet
  assert.deepEqual(dto.hints, []);
});