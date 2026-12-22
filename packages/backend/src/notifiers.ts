import type { ChallengeDTO } from "./repo.js";

export interface Notifier {
  readonly name: string;
  postQuestion(challenge: ChallengeDTO): Promise<void>;
  postAnswer(challenge: ChallengeDTO): Promise<void>;
}

export function formatQuestion(challenge: ChallengeDTO): string {
  const hints = challenge.hints.length > 0 ? `\n\n💡 Hints:\n${challenge.hints.map((h, i) => `${i + 1}. ${h}`).join("\n")}` : "";
  return [
    `🧩 Daily Coding Challenge — ${challenge.title}`,
    `Difficulty: ${challenge.difficulty.toUpperCase()} · Topic: ${challenge.topic}`,
    "",
    challenge.statement,
    hints,
    "",
    "⏰ The answer and full solution will be posted tomorrow!",
  ].join("\n");
}

export function formatAnswer(challenge: ChallengeDTO): string {
  const answer = challenge.answer;
  if (!answer) {
    throw new Error(`Challenge "${challenge.slug}" has no answer yet`);
  }
  return [
    `✅ Answer — ${challenge.title}`,
    "",
    `📖 Explanation:\n${answer.explanation}`,
    "",
    `⚙️ Complexity: ${challenge.complexity ?? "n/a"}`,
    "",
    "```",
    answer.solutionCode,
    "```",
  ].join("\n");
}

export class ConsoleNotifier implements Notifier {
  readonly name = "console";

  async postQuestion(challenge: ChallengeDTO): Promise<void> {
    console.log("\n" + formatQuestion(challenge) + "\n");
  }

  async postAnswer(challenge: ChallengeDTO): Promise<void> {
    console.log("\n" + formatAnswer(challenge) + "\n");
  }
}

export class TelegramNotifier implements Notifier {
  readonly name = "telegram";

  constructor(
    private readonly botToken: string,
    private readonly chatId: string,
    private readonly fetchFn: typeof fetch = fetch,
  ) {}

  private async send(text: string): Promise<void> {
    const res = await this.fetchFn(`https://api.telegram.org/bot${this.botToken}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: this.chatId, text, parse_mode: "HTML" }),
    });
    if (!res.ok) {
      throw new Error(`Telegram API responded with ${res.status}`);
    }
  }

  async postQuestion(challenge: ChallengeDTO): Promise<void> {
    await this.send(escapeHtml(formatQuestion(challenge)));
  }

  async postAnswer(challenge: ChallengeDTO): Promise<void> {
    await this.send(escapeHtml(formatAnswer(challenge)));
  }
}

export class DiscordNotifier implements Notifier {
  readonly name = "discord";

  constructor(
    private readonly webhookUrl: string,
    private readonly fetchFn: typeof fetch = fetch,
  ) {}

  private async send(content: string): Promise<void> {
    const res = await this.fetchFn(this.webhookUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      // Discord caps message content at 2000 characters.
      body: JSON.stringify({ content: content.slice(0, 2000) }),
    });
    if (!res.ok) {
      throw new Error(`Discord webhook responded with ${res.status}`);
    }
  }

  async postQuestion(challenge: ChallengeDTO): Promise<void> {
    await this.send(formatQuestion(challenge));
  }

  async postAnswer(challenge: ChallengeDTO): Promise<void> {
    await this.send(formatAnswer(challenge));
  }
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}