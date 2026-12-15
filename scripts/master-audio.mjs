// Audio mastering for Instagram / phone playback. The video stream is copied untouched.
//  1. high-pass at 28 Hz (removes inaudible sub energy)
//  2. gain to the target loudness + a transparent peak limiter on the hits
//  3. two-pass EBU R128 loudnorm in LINEAR mode (no pumping) → −14 LUFS, ≤ −1.5 dBTP
import { spawnSync } from "node:child_process";

const [input, output] = process.argv.slice(2);
const T = { I: -14, TP: -1.5, LRA: 11 };
const ffmpeg = (args) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 64 << 20 });
  if (r.status !== 0) {
    console.error(r.stderr);
    process.exit(1);
  }
  return r.stderr;
};
const measure = (chain) => {
  const log = ffmpeg(["-i", input, "-vn", "-af", `${chain}loudnorm=I=${T.I}:TP=${T.TP}:LRA=${T.LRA}:print_format=json`, "-f", "null", "-"]);
  return JSON.parse(log.slice(log.lastIndexOf("{"), log.lastIndexOf("}") + 1));
};

const raw = measure("highpass=f=28,");
console.log(`  raw mix:      ${raw.input_i} LUFS, ${raw.input_tp} dBTP`);
const gain = T.I - parseFloat(raw.input_i) + 0.5;
const pre = `highpass=f=28,volume=${gain.toFixed(2)}dB,alimiter=limit=0.708:attack=4:release=120:level=disabled,`;
const m = measure(pre);
console.log(`  after limiter: ${m.input_i} LUFS, ${m.input_tp} dBTP`);
const final =
  `${pre}loudnorm=I=${T.I}:TP=${T.TP}:LRA=${T.LRA}:measured_I=${m.input_i}:measured_TP=${m.input_tp}` +
  `:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`;
ffmpeg(["-y", "-i", input, "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy", "-af", final,
  "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-movflags", "+faststart", output]);
console.log(`  wrote ${output}`);
