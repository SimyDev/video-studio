// Prints the chat ID of anyone who recently messaged the bot. Uses Telegram's
// cloud API, so run it before moving the bot to the local server.
import { Api } from "grammy";

const token = process.env.BOT_TOKEN?.trim();
if (!token) throw new Error("BOT_TOKEN is missing from .env");

const api = new Api(token);
const me = await api.getMe();
console.log(`Send any message to @${me.username} now. Waiting up to 50 seconds...`);

const chats = new Map<number, string>();
for (const { message } of await api.getUpdates({ timeout: 50, allowed_updates: ["message"] })) {
  if (message?.chat.type === "private") chats.set(message.chat.id, message.chat.first_name);
}

if (chats.size === 0) console.log("No messages arrived. Run this again.");
for (const [id, name] of chats) console.log(`ALLOWED_CHAT_ID=${id}   (${name})`);
