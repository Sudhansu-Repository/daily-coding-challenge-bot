import type { Pool } from "pg";
import type { Question } from "./questions.js";

export interface ChallengeRow {
  id: number;
  slug: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  statement: string;
  hints: string[];
  answer_explanation: string | null;
  solution_code: string | null;
  complexity: string | null;
  question_posted_at: string | null;
  answer_posted_at: string | null;
}

export interface ChallengeDTO {
  slug: string;
  title: string;
  difficulty: string;
  topic: string;
  statement: string;
  hints: string[];
  complexity: string | null;
  answer?: {
    explanation: string;
    solutionCode: string;
  } | null;
  questionPostedAt: string | null;
  answerPostedAt: string | null;
}

export function toDTO(row: ChallengeRow, includeAnswer = true): ChallengeDTO {
  const dto: ChallengeDTO = {
    slug: row.slug,
    title: row.title,
    difficulty: row.difficulty,
    topic: row.topic,
    statement: row.statement,
    hints: row.hints ?? [],
    complexity: row.complexity,
    questionPostedAt: row.question_posted_at,
    answerPostedAt: row.answer_posted_at,
  };
  if (includeAnswer && row.answer_explanation && row.solution_code) {
    dto.answer = { explanation: row.answer_explanation, solutionCode: row.solution_code };
  }
  return dto;
}

export class ChallengeRepository {
  constructor(private readonly pool: Pool) {}

  /** Picks the next challenge whose question has not been posted yet (round robin by slug). */
  async pickNext(): Promise<ChallengeRow | null> {
    const { rows } = await this.pool.query<ChallengeRow>(
      `SELECT * FROM challenges
        WHERE question_posted_at IS NULL
        ORDER BY slug
        LIMIT 1`,
    );
    return rows[0] ?? null;
  }

  async findBySlug(slug: string): Promise<ChallengeRow | null> {
    const { rows } = await this.pool.query<ChallengeRow>("SELECT * FROM challenges WHERE slug = $1", [slug]);
    return rows[0] ?? null;
  }

  async markQuestionPosted(id: number): Promise<void> {
    await this.pool.query(
      "UPDATE challenges SET question_posted_at = now() WHERE id = $1 AND question_posted_at IS NULL",
      [id],
    );
  }

  async markAnswerPosted(id: number): Promise<void> {
    await this.pool.query(
      `UPDATE challenges
          SET answer_posted_at = now(),
              answer_explanation = COALESCE(answer_explanation, ''),
              solution_code = COALESCE(solution_code, '')
        WHERE id = $1 AND question_posted_at IS NOT NULL AND answer_posted_at IS NULL`,
      [id],
    );
  }

  /** The challenge whose question was posted most recently and whose answer is still pending. */
  async findPendingAnswer(): Promise<ChallengeRow | null> {
    const { rows } = await this.pool.query<ChallengeRow>(
      `SELECT * FROM challenges
        WHERE question_posted_at IS NOT NULL AND answer_posted_at IS NULL
        ORDER BY question_posted_at DESC
        LIMIT 1`,
    );
    return rows[0] ?? null;
  }

  /** Challenges with the question already posted, newest first. */
  async listPosted(limit = 30, offset = 0): Promise<ChallengeRow[]> {
    const { rows } = await this.pool.query<ChallengeRow>(
      `SELECT * FROM challenges
        WHERE question_posted_at IS NOT NULL
        ORDER BY question_posted_at DESC
        LIMIT $1 OFFSET $2`,
      [limit, offset],
    );
    return rows;
  }

  /** Total number of challenges in the bank. */
  async count(): Promise<number> {
    const { rows } = await this.pool.query<{ count: number }>("SELECT COUNT(*)::int AS count FROM challenges");
    return rows[0].count;
  }
}