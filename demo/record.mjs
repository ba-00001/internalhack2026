#!/usr/bin/env node
/**
 * Record demo pages to demo/videos/*.mp4
 *
 * Voice preference:
 *  1. If XAI_API_KEY is set: bake Grok TTS mp3 clips, play with ?voice=files, mux into MP4.
 *  2. Else: play Google US English (Chrome Web Speech) during a headed Chrome run and
 *     capture page video. System-audio loopback is not assumed; if Grok clips are missing,
 *     the MP4 is video + captions (narration still works live in the demo pages).
 *
 * Usage:
 *   node demo/record.mjs              # both videos
 *   node demo/record.mjs --audio-only # only bake Grok clips
 *   node demo/record.mjs --video 1
 */
import { spawn } from "node:child_process";
import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const videosDir = path.join(__dirname, "videos");
const audioRoot = path.join(__dirname, "audio");

const args = process.argv.slice(2);
const audioOnly = args.includes("--audio-only");
const videoArg = args.includes("--video") ? args[args.indexOf("--video") + 1] : "both";

function hasKey() {
  const k = process.env.XAI_API_KEY || "";
  return Boolean(k && k !== "changeme" && !k.startsWith("your"));
}

function parseScript(text) {
  const scenes = {};
  let cur = null;
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^#\s*scene\s+(\d+)\s*$/i);
    if (m) {
      cur = Number(m[1]);
      scenes[cur] = scenes[cur] || [];
      continue;
    }
    if (cur == null) continue;
    scenes[cur].push(line);
  }
  return scenes;
}

function pronounce(text) {
  return String(text)
    .replace(/\.Tech/g, "dot tech")
    .replace(/\bMLH\b/g, "M L H")
    .replace(/\bDucky\b/g, "duck-ee");
}

async function fetchGrokMp3(text, outPath) {
  const res = await fetch("https://api.x.ai/v1/tts", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + process.env.XAI_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: pronounce(text),
      voice_id: process.env.GROK_VOICE_ID || "eve",
      language: "en",
      speed: Number(process.env.GROK_VOICE_SPEED || "0.9"),
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error("Grok TTS " + res.status + ": " + body.slice(0, 200));
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(outPath, buf);
}

/** macOS `say` fallback so MP4s still have narration when XAI_API_KEY is missing. */
async function fetchSayMp3(text, outPath) {
  const aiff = outPath + ".aiff";
  await run("say", ["-v", process.env.SAY_VOICE || "Samantha", "-r", process.env.SAY_RATE || "165", "-o", aiff, pronounce(text)]);
  await run("ffmpeg", ["-y", "-i", aiff, "-ar", "24000", "-ac", "1", "-b:a", "128k", outPath]);
}

async function bakeAudio(label, scriptPath, outDir, engine) {
  await mkdir(outDir, { recursive: true });
  const script = parseScript(await readFile(scriptPath, "utf8"));
  const meta = {
    voice: engine,
    voice_id: engine === "grok" ? process.env.GROK_VOICE_ID || "eve" : process.env.SAY_VOICE || "Samantha",
    lines: [],
  };
  for (const [sid, lines] of Object.entries(script)) {
    for (let i = 0; i < lines.length; i += 1) {
      const file = "s" + sid + "-l" + i + ".mp3";
      const dest = path.join(outDir, file);
      process.stdout.write("  TTS (" + engine + ") " + label + " scene " + sid + " line " + (i + 1) + "… ");
      if (engine === "grok") await fetchGrokMp3(lines[i], dest);
      else await fetchSayMp3(lines[i], dest);
      console.log("ok");
      meta.lines.push({ scene: Number(sid), i, file, text: lines[i] });
    }
  }
  await writeFile(path.join(outDir, "manifest.json"), JSON.stringify(meta, null, 2));
  return meta;
}

function run(cmd, argv, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, argv, { stdio: "inherit", ...opts });
    child.on("error", reject);
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(cmd + " exited " + code))));
  });
}

async function fileExists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function concatMp3(files, outPath) {
  const listPath = outPath + ".txt";
  const body = files.map((f) => "file '" + f.replace(/'/g, "'\\''") + "'").join("\n");
  await writeFile(listPath, body);
  await run("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", listPath, "-c", "copy", outPath]);
}

async function serveRepo() {
  /* Keep partner connectors keyless during capture so UI matches the no-key demo. */
  const saved = process.env.XAI_API_KEY;
  delete process.env.XAI_API_KEY;
  const { make } = require(path.join(root, "deploy/vultr/server.js"));
  const server = make();
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  if (saved) process.env.XAI_API_KEY = saved;
  const port = server.address().port;
  return { server, base: "http://127.0.0.1:" + port };
}

async function recordOne({ base, pagePath, outMp4, audioDir, useFiles }) {
  await mkdir(videosDir, { recursive: true });
  const browser = await chromium.launch({
    channel: "chrome",
    headless: false,
    args: ["--autoplay-policy=no-user-gesture-required", "--window-size=1920,1080"],
  });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: videosDir, size: { width: 1920, height: 1080 } },
  });
  const page = await context.newPage();
  const q = useFiles
    ? "?voice=files&audio=" + encodeURIComponent(path.relative(__dirname, audioDir).replace(/\\/g, "/"))
    : "";
  await page.goto(base + pagePath + q, { waitUntil: "domcontentloaded" });
  await page.click("#btnStart");
  await page.waitForFunction(
    () => String(document.title).startsWith("demo done") || String(document.title).startsWith("DEMO ERROR"),
    null,
    { timeout: 240000 }
  );
  const title = await page.title();
  if (title.startsWith("DEMO ERROR")) {
    await context.close();
    await browser.close();
    throw new Error(title);
  }
  const durations = await page.evaluate(() => ({
    scenes: window.__demoSceneDurations || [],
    total: window.__demoTotalSeconds,
    voice: window.__demoVoiceMode,
  }));
  const video = page.video();
  await context.close();
  await browser.close();
  const webm = await video.path();
  const tmpMp4 = outMp4 + ".raw.mp4";
  await run("ffmpeg", ["-y", "-i", webm, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "30", "-an", tmpMp4]);

  if (useFiles && (await fileExists(path.join(audioDir, "manifest.json")))) {
    const manifest = JSON.parse(await readFile(path.join(audioDir, "manifest.json"), "utf8"));
    const clips = manifest.lines.map((l) => path.join(audioDir, l.file));
    const narration = outMp4 + ".narration.mp3";
    await concatMp3(clips, narration);
    /* Pad narration to the video length so the walkthrough is not cut short. */
    const probe = spawn("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      tmpMp4,
    ]);
    let durTxt = "";
    await new Promise((resolve, reject) => {
      probe.stdout.on("data", (d) => {
        durTxt += d;
      });
      probe.on("error", reject);
      probe.on("exit", (code) => (code === 0 ? resolve() : reject(new Error("ffprobe failed"))));
    });
    const vdur = Math.max(1, Number(String(durTxt).trim()) || 120);
    await run("ffmpeg", [
      "-y",
      "-i",
      tmpMp4,
      "-i",
      narration,
      "-filter_complex",
      "[1:a]apad=whole_dur=" + vdur.toFixed(3) + "[a]",
      "-map",
      "0:v",
      "-map",
      "[a]",
      "-c:v",
      "copy",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-t",
      String(vdur.toFixed(3)),
      outMp4,
    ]);
  } else {
    await run("ffmpeg", ["-y", "-i", tmpMp4, "-c", "copy", outMp4]);
  }
  return durations;
}

async function main() {
  const grok = hasKey();
  const engine = grok ? "grok" : "say";
  console.log(
    "Voice plan:",
    grok ? "Grok TTS (XAI_API_KEY present)" : "macOS say → MP3 (no XAI_API_KEY; set key for Grok)"
  );

  const jobs = [];
  if (videoArg === "both" || videoArg === "1" || videoArg === "continuous") {
    jobs.push({
      label: "v1",
      script: path.join(__dirname, "voice-over-video-1.txt"),
      audioDir: path.join(audioRoot, "v1"),
      page: "/demo/index.html",
      out: path.join(videosDir, "organizerhq-ducky-event.mp4"),
      continuous: true,
    });
  }
  if (videoArg === "both" || videoArg === "2") {
    jobs.push({
      label: "v2",
      script: path.join(__dirname, "voice-over-video-2.txt"),
      audioDir: path.join(audioRoot, "v2"),
      page: "/demo/tech.html",
      out: path.join(videosDir, "organizerhq-ducky-tech.mp4"),
    });
  }

  for (const job of jobs) {
    console.log("Baking audio (" + engine + ") for", job.label);
    await bakeAudio(job.label, job.script, job.audioDir, engine);
  }

  if (audioOnly) {
    console.log("Audio only. Done.");
    return;
  }

  const { server, base } = await serveRepo();
  const summary = [];
  try {
    for (const job of jobs) {
      const useFiles = await fileExists(path.join(job.audioDir, "manifest.json"));
      console.log("Recording", job.page, useFiles ? "with baked audio files" : "video only");
      const dur = await recordOne({
        base,
        pagePath: job.page,
        outMp4: job.out,
        audioDir: job.audioDir,
        useFiles,
      });
      summary.push({ out: job.out, ...dur });
      console.log("Wrote", job.out);
      console.log(JSON.stringify(dur, null, 2));
      if (job.continuous) {
        const continuous = path.join(videosDir, "organizerhq-ducky-demo.mp4");
        await run("cp", [job.out, continuous]);
        console.log("Also wrote continuous download:", continuous);
      }
    }
  } finally {
    server.close();
  }

  await writeFile(
    path.join(videosDir, "last-run.json"),
    JSON.stringify({ voice: engine, summary }, null, 2)
  );
  console.log("Done. Voice used:", engine);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
