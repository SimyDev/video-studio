import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

export interface AudioInfo {
  codec: string;
  lossless: boolean;
  sampleRate: number;
  /** null for lossy codecs, which have no fixed bit depth. */
  bitDepth: number | null;
  channels: number;
  durationS: number | null;
}

export class NotAudioError extends Error {}

const LOSSLESS = new Set(["flac", "alac", "wavpack", "ape", "tta"]);
const LOSSY_PCM = new Set(["pcm_mulaw", "pcm_alaw", "pcm_vidc"]);

const positive = (value: unknown): number | null => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
};

export function parseProbe(json: string): AudioInfo {
  const data = JSON.parse(json);
  const stream = data.streams?.[0];
  if (!stream) throw new NotAudioError("no audio stream found");

  const codec: string = stream.codec_name ?? "unknown";
  const lossless =
    LOSSLESS.has(codec) || (codec.startsWith("pcm_") && !LOSSY_PCM.has(codec));

  return {
    codec,
    lossless,
    sampleRate: Number(stream.sample_rate),
    // FLAC/ALAC report the real depth in bits_per_raw_sample, PCM in bits_per_sample.
    bitDepth: lossless
      ? (positive(stream.bits_per_raw_sample) ?? positive(stream.bits_per_sample))
      : null,
    channels: Number(stream.channels),
    durationS: positive(stream.duration) ?? positive(data.format?.duration),
  };
}

export async function probeAudio(path: string): Promise<AudioInfo> {
  let stdout: string;
  try {
    ({ stdout } = await run(
      "ffprobe",
      ["-v", "error", "-select_streams", "a:0", "-show_streams", "-show_format", "-of", "json", path],
      { timeout: 60_000 },
    ));
  } catch (error) {
    const { code } = error as { code?: unknown };
    // A numeric code means ffprobe ran and rejected the file. Anything else
    // (not installed, timed out) is our problem, not the file's.
    if (typeof code === "number") throw new NotAudioError("ffprobe couldn't read the file");
    if (code === "ENOENT") throw new Error("ffprobe isn't installed");
    throw error;
  }
  return parseProbe(stdout);
}

export interface VideoInfo {
  width: number;
  height: number;
  durationS: number;
}

export async function probeVideo(path: string): Promise<VideoInfo> {
  const { stdout } = await run(
    "ffprobe",
    ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", path],
    { timeout: 60_000 },
  );
  const { streams, format } = JSON.parse(stdout);
  return { width: streams[0].width, height: streams[0].height, durationS: Number(format.duration) };
}
