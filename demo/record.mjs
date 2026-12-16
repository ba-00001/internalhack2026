#!/usr/bin/env node
/**
 * Record narrated demos to demo/videos/*.mp4
 *
 * Voice: XAI_API_KEY → Grok TTS; else macOS `say` for MP4 audio.
 * Live pages without ?voice=files still use Google US English in Chrome.
 *
 *   node demo/record.mjs              # full continuous (event + partners)
 *   node demo/record.mjs --video 1|2|both|full|all
 *   node demo/record.mjs --audio-only
 *   node demo/record.mjs --reuse-audio
 */
import { spawn } from "node:child_process";
import { mkdir, writeFile, readFile, access, unlink, stat } from "node:fs/promises";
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
const reuseAudio = args.includes("--reuse-audio");
const videoArg = args.includes("--video") ? args[args.indexOf("--video") + 1] : "full";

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
  return String(text).replace(/\.Tech/g, "dot tech").replace(/\bMLH\b/g, "M L H");
}

function run(cmd, argv, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, argv, { stdio: opts.stdio || "inherit", ...opts });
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
  if (!res.ok) throw new Error("Grok TTS " + res.status + ": " + (await res.text()).slice(0, 200));
  await writeFile(outPath, Buffer.from(await res.arrayBuffer()));
}

async function fetchSayMp3(text, outPath) {
  const aiff = outPath + ".aiff";
  await run("say", ["-v", process.env.SAY_VOICE || "Samantha", "-r", process.env.SAY_RATE || "165", "-o", aiff, pronounce(text)]);
  await run("ffmpeg", ["-y", "-i", aiff, "-ar", "24000", "-ac", "1", "-b:a", "128k", outPath], { stdio: "ignore" });
  try {
    await unlink(aiff);
  } catch {
    /* ignore */
  }
  const st = await stat(outPath);
  if (st.size < 2000) throw new Error("TTS too small: " + outPath + " (" + st.size + " bytes)");
  const dur = await probeDuration(outPath);
  if (!(dur > 0.4)) throw new Error("TTS duration bad: " + outPath + " (" + dur + "s)");
}

async function bakeAudio(label, scriptPath, outDir, engine) {
  await mkdir(outDir, { recursive: true });
  const script = parseScript(await readFile(scriptPath, "utf8"));
  const meta = {
    voice: engine,
    voice_id: engine === "grok" ? process.env.GROK_VOICE_ID || "eve" : process.env.SAY_VOICE || "Samantha",
    lines: [],
  };
  const ids = Object.keys(script)
    .map(Number)
    .sort((a, b) => a - b);
  for (const sid of ids) {
    const lines = script[sid];
    for (let i = 0; i < lines.length; i += 1) {
      const file = "s" + sid + "-l" + i + ".mp3";
      const dest = path.join(outDir, file);
      process.stdout.write("  TTS (" + engine + ") " + label + " scene " + sid + " line " + (i + 1) + "… ");
      if (engine === "grok") await fetchGrokMp3(lines[i], dest);
      else await fetchSayMp3(lines[i], dest);
      console.log("ok");
      meta.lines.push({ scene: sid, i, file, text: lines[i] });
    }
  }
  await writeFile(path.join(outDir, "manifest.json"), JSON.stringify(meta, null, 2));
  return meta;
}

async function concatMp3(files, outPath) {
  const listPath = outPath + ".txt";
  await writeFile(listPath, files.map((f) => "file '" + f.replace(/'/g, "'\\''") + "'").join("\n"));
  await run("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", listPath, "-c", "copy", outPath], { stdio: "ignore" });
}

async function probeDuration(file) {
  const probe = spawn("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    file,
  ]);
  let durTxt = "";
  await new Promise((resolve, reject) => {
    probe.stdout.on("data", (d) => {
      durTxt += d;
    });
    probe.on("error", reject);
    probe.on("exit", (code) => (code === 0 ? resolve() : reject(new Error("ffprobe failed"))));
  });
  return Math.max(1, Number(String(durTxt).trim()) || 1);
}

async function serveRepo() {
  const saved = process.env.XAI_API_KEY;
  delete process.env.XAI_API_KEY;
  const { make } = require(path.join(root, "deploy/vultr/server.js"));
  const server = make();
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  if (saved) process.env.XAI_API_KEY = saved;
  return { server, base: "http://127.0.0.1:" + server.address().port };
}

async function recordOne({ base, pagePath, outMp4, audioDir, useFiles }) {
  await mkdir(videosDir, { recursive: true });
  let browser;
  try {
    browser = await chromium.launch({
      channel: "chrome",
      headless: false,
      args: ["--autoplay-policy=no-user-gesture-required", "--window-size=1920,1080"],
    });
  } catch (e) {
    console.log("Chrome channel failed, using bundled Chromium:", e.message.split("\n")[0]);
    browser = await chromium.launch({
      headless: true,
      args: ["--autoplay-policy=no-user-gesture-required", "--window-size=1920,1080"],
    });
  }
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: videosDir, size: { width: 1920, height: 1080 } },
  });
  const page = await context.newPage();
  const qs = new URLSearchParams({ record: "1" });
  if (useFiles) {
    qs.set("voice", "files");
    qs.set("audio", path.relative(__dirname, audioDir).replace(/\\/g, "/"));
  }
  await page.goto(base + pagePath + "?" + qs.toString(), { waitUntil: "domcontentloaded" });
  await page.click("#btnStart");
  console.log("Recording", pagePath, "…");
  await page.waitForFunction(
    () => String(document.title).startsWith("demo done") || String(document.title).startsWith("DEMO ERROR"),
    null,
    { timeout: 600000 }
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
  await run("ffmpeg", ["-y", "-i", webm, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "30", "-an", tmpMp4], {
    stdio: "ignore",
  });

  if (useFiles && (await fileExists(path.join(audioDir, "manifest.json")))) {
    const manifest = JSON.parse(await readFile(path.join(audioDir, "manifest.json"), "utf8"));
    const clips = manifest.lines.map((l) => path.join(audioDir, l.file));
    const narration = outMp4 + ".narration.mp3";
    await concatMp3(clips, narration);
    const vdur = await probeDuration(tmpMp4);
    await run(
      "ffmpeg",
      [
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
      ],
      { stdio: "ignore" }
    );
  } else {
    await run("ffmpeg", ["-y", "-i", tmpMp4, "-c", "copy", outMp4], { stdio: "ignore" });
  }
  return durations;
}

function jobsFor(arg) {
  const full = {
    label: "full",
    script: path.join(__dirname, "voice-over-full.txt"),
    audioDir: path.join(audioRoot, "full"),
    page: "/demo/full.html",
    out: path.join(videosDir, "organizerhq-ducky-full.mp4"),
    also: ["organizerhq-ducky-demo.mp4"],
  };
  const v1 = {
    label: "v1",
    script: path.join(__dirname, "voice-over-video-1.txt"),
    audioDir: path.join(audioRoot, "v1"),
    page: "/demo/index.html",
    out: path.join(videosDir, "organizerhq-ducky-event.mp4"),
  };
  const v2 = {
    label: "v2",
    script: path.join(__dirname, "voice-over-video-2.txt"),
    audioDir: path.join(audioRoot, "v2"),
    page: "/demo/tech.html",
    out: path.join(videosDir, "organizerhq-ducky-tech.mp4"),
  };
  if (arg === "1") return [v1];
  if (arg === "2") return [v2];
  if (arg === "both") return [v1, v2];
  if (arg === "all") return [full, v1, v2];
  return [full];
}

async function main() {
  const grok = hasKey();
  const engine = grok ? "grok" : "say";
  console.log("Voice plan:", grok ? "Grok TTS" : "macOS say (no XAI_API_KEY; live pages use Google US English)");

  const jobs = jobsFor(videoArg);
  if (!jobs.length) throw new Error("No jobs for --video " + videoArg);

  for (const job of jobs) {
    const hasManifest = await fileExists(path.join(job.audioDir, "manifest.json"));
    if (reuseAudio && hasManifest) {
      console.log("Reusing audio for", job.label);
      continue;
    }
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
      const dur = await recordOne({
        base,
        pagePath: job.page,
        outMp4: job.out,
        audioDir: job.audioDir,
        useFiles,
      });
      summary.push({ out: job.out, ...dur });
      console.log("Wrote", job.out, "total", dur.total);
      for (const name of job.also || []) {
        await run("cp", [job.out, path.join(videosDir, name)]);
        console.log("Also wrote", path.join(videosDir, name));
      }
    }
  } finally {
    server.close();
  }

  await writeFile(path.join(videosDir, "last-run.json"), JSON.stringify({ voice: engine, summary }, null, 2));
  console.log("Done. Voice used:", engine);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
