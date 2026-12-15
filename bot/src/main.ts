import { createBot, describe } from "./bot.ts";
import { loadConfig } from "./config.ts";

let config;
try {
  config = loadConfig();
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}

const bot = createBot(config);
process.once("SIGINT", () => void bot.stop());
process.once("SIGTERM", () => void bot.stop());

try {
  await bot.start({
    allowed_updates: ["message"],
    onStart: (me) => console.log(`@${me.username} is running. Ctrl+C stops it.`),
  });
} catch (error) {
  console.error(`Bot stopped: ${describe(config, error)}`);
  console.error(`Is the Bot API server running at ${config.apiRoot}?`);
  process.exit(1);
}
