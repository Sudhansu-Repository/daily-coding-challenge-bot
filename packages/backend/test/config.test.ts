import { test } from "node:test";
import assert from "node:assert/strict";

// Import config fresh so dotenv cannot have populated process.env from .env yet.
const { loadConfig } = await import("../src/config.js");

const baseEnv: NodeJS.ProcessEnv = {
  DATABASE_URL: "postgres://user:pass@localhost:5432/db",
};

test("loadConfig uses defaults and console-only notifiers", () => {
  const config = loadConfig({ ...baseEnv } as NodeJS.ProcessEnv);
  assert.equal(config.port, 3001);
  assert.equal(config.questionCron, "0 9 * * *");
  assert.equal(config.answerCron, "0 9 * * *");
  assert.deepEqual(config.notifiers, ["console"]);
  assert.equal(config.telegramBotToken, undefined);
});

test("loadConfig parses PORT and comma-separated notifiers", () => {
  const config = loadConfig({
    ...baseEnv,
    PORT: "4000",
    NOTIFIERS: "console, telegram, discord",
    TELEGRAM_BOT_TOKEN: "tok",
    TELEGRAM_CHAT_ID: "123",
    DISCORD_WEBHOOK_URL: "https://example.invalid/hook",
  } as NodeJS.ProcessEnv);
  assert.equal(config.port, 4000);
  assert.deepEqual(config.notifiers, ["console", "telegram", "discord"]);
});

test("loadConfig requires telegram credentials when telegram notifier is on", () => {
  assert.throws(
    () => loadConfig({ ...baseEnv, NOTIFIERS: "telegram" } as NodeJS.ProcessEnv),
    /TELEGRAM_BOT_TOKEN/,
  );
});

test("loadConfig requires DATABASE_URL", () => {
  assert.throws(() => loadConfig({ PORT: "1" } as NodeJS.ProcessEnv), /DATABASE_URL/);
});

test("loadConfig falls back to console for empty NOTIFIERS", () => {
  const config = loadConfig({ ...baseEnv, NOTIFIERS: "  " } as NodeJS.ProcessEnv);
  assert.deepEqual(config.notifiers, ["console"]);
});