import assert from "node:assert/strict";
import { test } from "node:test";
import { loadConfig } from "../src/config.ts";
import { looksLikeAudio, makeSlug, safeExtension } from "../src/media.ts";
import { NotAudioError, parseProbe } from "../src/probe.ts";
import { formatDuration, formatReport, qualityWarnings } from "../src/report.ts";

const probe = (stream: object, format = {}) => parseProbe(JSON.stringify({ streams: [stream], format }));

test("slugs", () => {
  const day = new Date(2026, 11, 15, 23, 30);
  assert.equal(makeSlug("DoorDash drivers!", day), "2026-12-15_doordash-drivers");
  assert.equal(makeSlug("Café's menu", day), "2026-12-15_cafes-menu");
  assert.equal(makeSlug("../../etc", day), "2026-12-15_etc");
  assert.equal(makeSlug("🎤", day), "2026-12-15_untitled");
});

test("file types", () => {
  assert.equal(safeExtension("Take 1.WAV"), "wav");
  assert.equal(safeExtension("x.w/../av"), "");
  assert.ok(looksLikeAudio({ file_name: "a.m4a", mime_type: "video/mp4" }));
  assert.ok(looksLikeAudio({ mime_type: "audio/x-wav" }));
  assert.ok(!looksLikeAudio({ file_name: "a.pdf", mime_type: "application/pdf" }));
});

test("24-bit WAV has no warnings", () => {
  const info = probe({ codec_name: "pcm_s24le", sample_rate: "48000", channels: 1, bits_per_sample: 24, duration: "75.4" });
  assert.equal(info.bitDepth, 24);
  assert.deepEqual(qualityWarnings(info), []);
  assert.match(formatReport("s", info), /48 kHz\nBit depth: 24-bit\nChannels: mono\nDuration: 1:15/);
});

test("16-bit FLAC at 22 kHz warns about both", () => {
  const info = probe({ codec_name: "flac", sample_rate: "22050", channels: 2, bits_per_sample: 0, bits_per_raw_sample: "16" }, { duration: "60" });
  assert.equal(info.durationS, 60);
  assert.equal(qualityWarnings(info).length, 2);
});

test("AAC is lossy with no bit depth", () => {
  const info = probe({ codec_name: "aac", sample_rate: "44100", channels: 1, bits_per_sample: 0 });
  assert.equal(info.bitDepth, null);
  assert.equal(qualityWarnings(info).length, 1);
});

test("no audio stream", () => {
  assert.throws(() => parseProbe('{"streams":[]}'), NotAudioError);
});

test("durations", () => {
  assert.equal(formatDuration(59.6), "1:00");
  assert.equal(formatDuration(null), "unknown");
});

test("config needs a numeric chat ID", () => {
  assert.throws(() => loadConfig({ BOT_TOKEN: "1:a" }), /ALLOWED_CHAT_ID/);
  assert.equal(loadConfig({ BOT_TOKEN: "1:a", ALLOWED_CHAT_ID: "42" }).allowedChatId, 42);
});
