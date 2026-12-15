// One-time step: logs the bot out of Telegram's cloud API so the local server
// can take over. It can't log back in to the cloud API for 10 minutes.
import { Api } from "grammy";

const token = process.env.BOT_TOKEN?.trim();
if (!token) throw new Error("BOT_TOKEN is missing from .env");

await new Api(token).logOut();
console.log("Logged out of the cloud API. The bot can now run on the local server.");
