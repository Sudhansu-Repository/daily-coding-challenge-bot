import { Router } from "express";
import type { Pool } from "pg";
import type { SchedulerHandle } from "./scheduler.js";
import { ChallengeRepository, toDTO } from "./repo.js";

export function createApiRouter(pool: Pool, scheduler: SchedulerHandle): Router {
  const router = Router();
  const repo = new ChallengeRepository(pool);

  router.get("/", (_req, res) => {
    res.json({
      name: "daily-coding-challenge-bot",
      endpoints: [
        "/health",
        "/api/today",
        "/api/challenges",
        "/api/challenges/:slug",
        "/api/schedule/next",
        "/api/schedule/answer",
      ],
    });
  });

  // Today's challenge: the newest posted question (with its answer once released).
  router.get("/api/today", async (_req, res, next) => {
    try {
      const rows = await repo.listPosted(1);
      if (rows.length === 0) {
        res.status(404).json({ error: "No challenge posted yet" });
        return;
      }
      const postedToday =
        rows[0].question_posted_at !== null &&
        new Date(rows[0].question_posted_at).toDateString() === new Date().toDateString();
      res.json({ ...toDTO(rows[0], postedToday || rows[0].answer_posted_at !== null), postedToday });
    } catch (err) {
      next(err);
    }
  });

  // Archive of every posted challenge, newest first.
  router.get("/api/challenges", async (req, res, next) => {
    try {
      const limit = Math.min(Math.max(Number(req.query.limit ?? 30) || 30, 1), 100);
      const offset = Math.max(Number(req.query.offset ?? 0) || 0, 0);
      const rows = await repo.listPosted(limit, offset);
      const total = await repo.count();
      res.json({
        total,
        limit,
        offset,
        challenges: rows.map((row) => toDTO(row, row.answer_posted_at !== null)),
      });
    } catch (err) {
      next(err);
    }
  });

  router.get("/api/challenges/:slug", async (req, res, next) => {
    try {
      const row = await repo.findBySlug(req.params.slug);
      if (!row) {
        res.status(404).json({ error: `Challenge "${req.params.slug}" not found` });
        return;
      }
      res.json(toDTO(row, row.answer_posted_at !== null));
    } catch (err) {
      next(err);
    }
  });

  // Manual triggers — handy in development without waiting for cron.
  router.post("/api/schedule/next", async (_req, res, next) => {
    try {
      const slug = await scheduler.postQuestionNow();
      res.json({ posted: "question", slug });
    } catch (err) {
      next(err);
    }
  });

  router.post("/api/schedule/answer", async (_req, res, next) => {
    try {
      const slug = await scheduler.postAnswerNow();
      res.json({ posted: "answer", slug });
    } catch (err) {
      next(err);
    }
  });

  return router;
}