// Final technical QC of the rendered MP4. Exits 1 on any failure.
import { spawnSync } from "node:child_process";

const file = process.argv[2];
const probe = JSON.parse(
  spawnSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-count_frames", "-of", "json", file], { encoding: "utf8" }).stdout,
);
const v = probe.streams.find((s) => s.codec_type === "video");
const a = probe.streams.find((s) => s.codec_type === "audio");
const loud = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const summary = loud.slice(loud.lastIndexOf("Summary:"));
const I = parseFloat(/I:\s+(-?[\d.]+) LUFS/.exec(summary)?.[1]);
const TP = parseFloat(/Peak:\s+(-?[\d.]+) dBFS/.exec(summary)?.[1]);

const checks = [
  ["codec H.264", v?.codec_name === "h264", v?.codec_name],
  ["1080 × 1920", v?.width === 1080 && v?.height === 1920, `${v?.width}×${v?.height}`],
  ["30 fps", v?.r_frame_rate === "30/1", v?.r_frame_rate],
  ["1200 frames", Number(v?.nb_read_frames) === 1200, v?.nb_read_frames],
  ["duration 40 s", Math.abs(parseFloat(probe.format.duration) - 40) < 0.1, `${parseFloat(probe.format.duration).toFixed(2)} s`],
  ["pixel format yuv420p", v?.pix_fmt === "yuv420p", v?.pix_fmt],
  ["audio track (AAC)", a?.codec_name === "aac", a ? `${a.codec_name} ${a.sample_rate} Hz ${a.channels} ch` : "none"],
  ["loudness ≈ −14 LUFS", Math.abs(I + 14) <= 1, `${I} LUFS`],
  ["true peak < −1 dBTP", TP < -1, `${TP} dBTP`],
];
let failed = false;
for (const [name, pass, value] of checks) {
  console.log(`  ${pass ? "✓" : "✗"} ${name.padEnd(22)} ${value}`);
  if (!pass) failed = true;
}
console.log(failed ? "VIDEO QC FAILED" : "VIDEO QC PASSED");
process.exit(failed ? 1 : 0);
