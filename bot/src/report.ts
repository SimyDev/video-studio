import type { AudioInfo } from "./probe.ts";

export function formatDuration(seconds: number | null): string {
  if (seconds === null) return "unknown";
  const total = Math.round(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function formatChannels(channels: number): string {
  if (channels === 1) return "mono";
  if (channels === 2) return "stereo";
  return String(channels);
}

export function qualityWarnings(info: AudioInfo): string[] {
  const warnings: string[] = [];
  if (!info.lossless) warnings.push(`Lossy codec (${info.codec}). WAV or FLAC is better.`);
  if (info.sampleRate < 44_100) warnings.push("Sample rate is under 44.1 kHz.");
  if (info.bitDepth !== null && info.bitDepth <= 16) {
    warnings.push(`${info.bitDepth}-bit. 24-bit is better.`);
  }
  return warnings;
}

export function formatReport(slug: string, info: AudioInfo, look?: string | null, extra: string[] = []): string {
  const depth = info.bitDepth !== null ? `${info.bitDepth}-bit` : info.lossless ? "unknown" : "n/a (lossy)";
  const lines = [
    `Saved: ${slug}`,
    "",
    `Codec: ${info.codec}`,
    `Sample rate: ${info.sampleRate / 1000} kHz`,
    `Bit depth: ${depth}`,
    `Channels: ${formatChannels(info.channels)}`,
    `Duration: ${formatDuration(info.durationS)}`,
    ...(look ? [`Look: ${look}`] : []),
    ...extra,
  ];
  const warnings = qualityWarnings(info);
  if (warnings.length > 0) lines.push("", ...warnings.map((w) => `⚠️ ${w}`));
  return lines.join("\n");
}
