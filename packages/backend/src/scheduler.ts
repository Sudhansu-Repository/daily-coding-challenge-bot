import cron from "node-cron";
import type { Pool } from "pg";
import type { AppConfig } from "./config.js";
import { createPool } from "./db/pool.js";
import { ChallengeRepository, toDTO } from "./repo.js";
import { createNotifiers, notifyAll } from "./notifierFactory.js";
import type { Notifier } from "./notifiers.js";

export interface SchedulerHandle {
  stop: () => void;
  postQuestionNow: () => Promise<string>;
  postAnswerNow: () => Promise<string>;
}

export class ChallengeService {
  constructor(
    private readonly repo: ChallengeRepository,
    private readonly notifiers: Notifier[],
  ) {}

  /** Posts the next unposted question; returns its slug or null when the bank is exhausted. */
  async postNextQuestion(): Promise<string | null> {
    const row = await this.repo.pickNext();
    if (!row) return null;
    await notifyAll(this.notifiers, "question", toDTO(row, false));
    await this.repo.markQuestionPosted(row.id);
    return row.slug;
  }

  /** Posts the answer for the challenge whose question was posted most recently. */
  async postPendingAnswer(): Promise<string | null> {
    const row = await this.repo.findPendingAnswer();
    if (!row) return null;
    await notifyAll(this.notifiers, "answer", toDTO(row, true));
    await this.repo.markAnswerPosted(row.id);
    return row.slug;
  }
}

export function createService(pool: Pool, config: AppConfig): ChallengeService {
  return new ChallengeService(new ChallengeRepository(pool), createNotifiers(config));
}

export function startScheduler(config: AppConfig): SchedulerHandle {
  const pool = createPool();
  const service = createService(pool, config);

  const questionTask = cron.schedule(config.questionCron, async () => {
    const slug = await service.postNextQuestion().catch((err) => {
      console.error("[scheduler] question job failed:", err.message);
      return null;
    });
    if (slug) console.log(`[scheduler] posted question: ${slug}`);
    else console.log("[scheduler] question bank exhausted — nothing to post");
  });

  const answerTask = cron.schedule(config.answerCron, async () => {
    const slug = await service.postPendingAnswer().catch((err) => {
      console.error("[scheduler] answer job failed:", err.message);
      return null;
    });
    if (slug) console.log(`[scheduler] posted answer: ${slug}`);
    else console.log("[scheduler] no pending answer");
  });

  return {
    stop: () => {
      questionTask.stop();
      answerTask.stop();
      void pool.end();
    },
    postQuestionNow: async () => {
      const slug = await service.postNextQuestion();
      if (!slug) throw Object.assign(new Error("Question bank exhausted"), { status: 409 });
      return slug;
    },
    postAnswerNow: async () => {
      const slug = await service.postPendingAnswer();
      if (!slug) throw Object.assign(new Error("No pending answer"), { status: 409 });
      return slug;
    },
  };
}