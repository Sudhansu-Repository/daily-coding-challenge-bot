import { test } from "node:test";
import assert from "node:assert/strict";
import { formatQuestion, formatAnswer, ConsoleNotifier, DiscordNotifier, type Notifier } from "../src/notifiers.js";
import { toDTO, type ChallengeRow } from "../src/repo.js";

const row: ChallengeRow = {
  id: 1,
  slug: "two-sum",
  title: "Two Sum",
  difficulty: "easy",
  topic: "Arrays & Hashing",
  statement: "Find two indices that add up to target.",
  hints: ["Use a map", "Look for target - num"],
  answer_explanation: "One pass with a hash map.",
  solution_code: "function twoSum() {}",
  complexity: "O(n) time, O(n) space",
  question_posted_at: "2026-12-15T09:00:00.000Z",
  answer_posted_at: null,
};

test("toDTO hides the answer until it is posted", () => {
  const pending = toDTO(row, false);
  assert.equal(pending.answer, undefined);
  const released = toDTO(row, true);
  assert.deepEqual(released.answer, {
    explanation: "One pass with a hash map.",
    solutionCode: "function twoSum() {}",
  });
});

test("formatQuestion includes title, difficulty, statement and numbered hints", () => {
  const text = formatQuestion(toDTO(row, false));
  assert.match(text, /Daily Coding Challenge — Two Sum/);
  assert.match(text, /EASY/);
  assert.match(text, /1\. Use a map/);
  assert.match(text, /2\. Look for target - num/);
  assert.doesNotMatch(text, /solution_code|function twoSum/);
});

test("formatQuestion with no hints omits the hints section", () => {
  const text = formatQuestion(toDTO({ ...row, hints: [] }, false));
  assert.doesNotMatch(text, /Hints/);
});

test("formatAnswer includes explanation, complexity and code block", () => {
  const text = formatAnswer(toDTO(row, true));
  assert.match(text, /Answer — Two Sum/);
  assert.match(text, /One pass with a hash map\./);
  assert.match(text, /O\(n\) time/);
  assert.match(text, /```\nfunction twoSum\(\) \{\}\n```/);
});

test("formatAnswer throws when the answer is missing", () => {
  assert.throws(() => formatAnswer(toDTO(row, false)), /has no answer yet/);
});

test("ConsoleNotifier posts without throwing", async () => {
  const notifier: Notifier = new ConsoleNotifier();
  await notifier.postQuestion(toDTO(row, false));
  await notifier.postAnswer(toDTO(row, true));
});

test("DiscordNotifier truncates content to 2000 characters", async () => {
  const bodies: string[] = [];
  const fetchStub = (async (_url: string, init?: RequestInit) => {
    bodies.push(String(init?.body));
    return new Response(null, { status: 200 });
  }) as unknown as typeof fetch;
  const notifier = new DiscordNotifier("https://example.invalid/hook", fetchStub);
  await notifier.postQuestion(toDTO({ ...row, statement: "x".repeat(5000) }, false));
  assert.equal(bodies.length, 1);
  const content = JSON.parse(bodies[0]).content as string;
  assert.ok(content.length <= 2000);
});

test("DiscordNotifier throws on a failed webhook response", async () => {
  const fetchStub = (async () => new Response(null, { status: 500 })) as unknown as typeof fetch;
  const notifier = new DiscordNotifier("https://example.invalid/hook", fetchStub);
  await assert.rejects(() => notifier.postQuestion(toDTO(row, false)), /500/);
});