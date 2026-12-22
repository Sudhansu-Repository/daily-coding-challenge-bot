function required(env: NodeJS.ProcessEnv, name: string): string {
  const value = env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export interface AppConfig {
  port: number;
  databaseUrl: string;
  questionCron: string;
  answerCron: string;
  notifiers: string[];
  telegramBotToken?: string;
  telegramChatId?: string;
  discordWebhookUrl?: string;
}

export function loadConfig(env?: NodeJS.ProcessEnv): AppConfig {
  // Never fall back to process.env here: callers (and tests) must pass the env
  // explicitly, otherwise the loaded .env would leak into validation.
  env ??= process.env;
  const notifiers = (env.NOTIFIERS ?? "console")
    .split(",")
    .map((n) => n.trim())
    .filter(Boolean);

  const config: AppConfig = {
    port: Number(env.PORT ?? 3001),
    databaseUrl: required(env, "DATABASE_URL"),
    questionCron: env.QUESTION_CRON ?? "0 9 * * *",
    answerCron: env.ANSWER_CRON ?? "0 9 * * *",
    notifiers: notifiers.length > 0 ? notifiers : ["console"],
  };

  if (notifiers.includes("telegram")) {
    config.telegramBotToken = required(env, "TELEGRAM_BOT_TOKEN");
    config.telegramChatId = required(env, "TELEGRAM_CHAT_ID");
  }
  if (notifiers.includes("discord")) {
    config.discordWebhookUrl = required(env, "DISCORD_WEBHOOK_URL");
  }

  return config;
}