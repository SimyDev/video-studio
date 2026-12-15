import type { Transformer } from "grammy";
import type { Message, Update } from "grammy/types";

const MAX_LENGTH = 200;

/** Squeezes text onto one line and drops control characters. */
export function oneLine(text: string): string {
  const line = text
    .replace(/\s*\n\s*/g, " | ")
    .replace(/[\x00-\x1f\x7f-\x9f]+/g, " ")
    .trim();
  return line.length > MAX_LENGTH ? `${line.slice(0, MAX_LENGTH - 1)}…` : line;
}

export function log(text: string): void {
  const time = new Date().toLocaleTimeString("en-GB");
  console.log(`${time} ${oneLine(text)}`);
}

function describeMessage(message: Message): string {
  const file = message.document ?? message.audio;
  if (file) {
    const size = file.file_size ? `, ${(file.file_size / 1e6).toFixed(1)} MB` : "";
    const caption = message.caption ? `, caption "${message.caption}"` : "";
    return `${message.document ? "file" : "audio"} "${file.file_name ?? "unnamed"}"${size}${caption}`;
  }
  if (message.voice) return `voice note, ${message.voice.duration} s`;
  if (message.text !== undefined) return message.text;
  return "other message (photo, sticker, ...)";
}

export function describeUpdate(update: Update): string {
  if (update.message) return describeMessage(update.message);
  if (update.callback_query) return `[button] ${update.callback_query.data ?? ""}`;
  return "other update";
}

/** Telegram's "error" for an edit that changes nothing. Harmless. */
export const isNotModified = (description: string): boolean =>
  description.includes("message is not modified");

/** Logs one line for everything the bot sends. */
export const logReplies: Transformer = async (prev, method, payload, signal) => {
  const result = await prev(method, payload, signal);
  const kind = { sendMessage: "→", sendVideo: "→ [video]", editMessageText: "→ [edit]", answerCallbackQuery: "→ [popup]" }[
    method as string
  ];
  if (kind && (result.ok || !isNotModified(result.description))) {
    const { text, caption } = payload as { text?: string; caption?: string };
    const said = text ?? caption ?? "";
    log(result.ok ? `${kind} ${said}` : `${kind} FAILED (${result.description}): ${said}`);
  }
  return result;
};
