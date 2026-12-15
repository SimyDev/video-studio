import { createBot, describe } from "./bot.ts";
import { loadConfig } from "./config.ts";
import { ClaudeEngine } from "./engine.ts";
import { JobStore } from "./jobs.ts";
import { createSteps } from "./steps.ts";

let config;
try {
  config = loadConfig();
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}

const store = new JobStore(config.dbPath);
const steps = createSteps(store, new ClaudeEngine(config.repoDir), config.repoDir);
const { bot, runner, publishCommands } = createBot(config, store, steps);

function shutDown(): void {
  runner.stop();
  void bot.stop();
}
process.once("SIGINT", shutDown);
process.once("SIGTERM", shutDown);

try {
  await bot.start({
    allowed_updates: ["message", "callback_query"],
    onStart: (me) => {
      console.log(`@${me.username} is running. Ctrl+C stops it.`);
      void publishCommands();
      runner.start();
    },
  });
} catch (error) {
  console.error(`Bot stopped: ${describe(config, error)}`);
  console.error(`Is the Bot API server running at ${config.apiRoot}?`);
  process.exit(1);
}
