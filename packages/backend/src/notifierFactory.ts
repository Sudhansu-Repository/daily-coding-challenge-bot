import type { AppConfig } from "./config.js";
import { ConsoleNotifier, DiscordNotifier, TelegramNotifier, type Notifier } from "./notifiers.js";

/** Builds the list of notifiers from config; only enabled ones are returned. */
export function createNotifiers(config: AppConfig): Notifier[] {
  const notifiers: Notifier[] = [];
  for (const name of config.notifiers) {
    switch (name) {
      case "console":
        notifiers.push(new ConsoleNotifier());
        break;
      case "telegram":
        notifiers.push(new TelegramNotifier(config.telegramBotToken!, config.telegramChatId!));
        break;
      case "discord":
        notifiers.push(new DiscordNotifier(config.discordWebhookUrl!));
        break;
      default:
        console.warn(`[notifiers] Unknown notifier "${name}", skipping`);
    }
  }
  return notifiers;
}

/** Posts to every notifier; one failing notifier never stops the others. */
export async function notifyAll(
  notifiers: Notifier[],
  action: "question" | "answer",
  challenge: Parameters<Notifier["postQuestion"]>[0],
): Promise<void> {
  for (const notifier of notifiers) {
    try {
      if (action === "question") await notifier.postQuestion(challenge);
      else await notifier.postAnswer(challenge);
    } catch (err) {
      console.error(`[notifiers] ${notifier.name} failed to post ${action}:`, (err as Error).message);
    }
  }
}