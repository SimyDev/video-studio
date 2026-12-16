import { Assistant } from "./assistant.ts";
import { createBot, describe } from "./bot.ts";
import { CodexEngine } from "./codex.ts";
import { loadConfig } from "./config.ts";
import { ClaudeEngine } from "./engine.ts";
import { JobStore } from "./jobs.ts";
import { shortName } from "./names.ts";
import { onlyOne } from "./startup.ts";
import { createSteps } from "./steps.ts";

let config;
try {
  config = loadConfig();
  await onlyOne();
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}

const store = new JobStore(config.dbPath);
const engine = new ClaudeEngine(config.repoDir);
const steps = createSteps(store, engine, config.repoDir, config.nasPath, undefined, { codex: new CodexEngine(config.repoDir), defaults: config.builders });
const { bot, runner, publishCommands, announce } = createBot(config, store, steps, (topic) => shortName(engine, topic), new Assistant(engine));

function shutDown(): void {
  runner.stop();
  void bot.stop();
}
process.once("SIGINT", shutDown);
process.once("SIGTERM", shutDown);

try {
  await bot.start({
    allowed_updates: ["message", "callback_query"],
    onStart: async (me) => {
      console.log(`@${me.username} is running. Ctrl+C stops it.`);
      void publishCommands();
      await announce();
      runner.start();
    },
  });
} catch (error) {
  console.error(`Bot stopped: ${describe(config, error)}`);
  console.error(`Is the Bot API server running at ${config.apiRoot}?`);
  process.exit(1);
}
