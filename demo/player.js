/* Shared narrated-demo player for OrganizerHQ Ducky. No libraries. */
(function () {
  "use strict";

  const STAGE_W = 1920;
  const STAGE_H = 1080;
  const REQUIRED_VOICE = "Google US English";
  const DEFAULT_RATE = 0.9;
  /* Tighten the app for the 1920×(1080−captions) stage. Chrome modes toggle simbar/ducky. */
  const DEMO_FIT_BASE = [
    ".guide{display:none!important;visibility:hidden!important}",
    ".simbar strong{display:none!important}",
    ":root{--wrap:1680px;--pad:24px}",
    "html{scroll-padding-top:72px;scroll-padding-bottom:24px}",
    "body{font-size:16px}",
    ".top{min-height:56px}",
    ".hero{padding:16px var(--pad) 28px}",
    "main{padding-bottom:40px}",
    ".foot{display:none!important}",
    ".toast{bottom:20px}",
    "iframe.site{height:480px}",
    ".ptech{padding-bottom:24px}",
  ].join("");
  const DEMO_FIT_CLEAN = DEMO_FIT_BASE + ".simbar,.duckfab,#duckfab,.ducky{display:none!important;visibility:hidden!important}";
  const DEMO_FIT_ROLES = DEMO_FIT_BASE + ".simbar{display:flex!important;visibility:visible!important}.duckfab,#duckfab,.ducky{display:none!important;visibility:hidden!important}";
  const DEMO_FIT_DUCKY = DEMO_FIT_BASE + ".simbar{display:none!important;visibility:hidden!important}.duckfab,#duckfab{display:grid!important;visibility:visible!important}";

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function parseScript(text) {
    const scenes = {};
    let cur = null;
    String(text).split(/\r?\n/).forEach((raw) => {
      const line = raw.trim();
      if (!line || line.startsWith("VIDEO ") || line.startsWith("Voice:")) return;
      const m = line.match(/^#\s*scene\s+(\d+)\s*$/i);
      if (m) {
        cur = Number(m[1]);
        scenes[cur] = scenes[cur] || [];
        return;
      }
      if (cur == null) return;
      if (/^\d+:\d+/.test(line)) return;
      scenes[cur].push(line);
    });
    return scenes;
  }

  /* Captions and spoken text keep normal spelling. Ducky is one word.
     Only expand abbreviations that TTS otherwise misreads. */
  function pronounce(text) {
    return String(text)
      .replace(/\.Tech/g, "dot tech")
      .replace(/\bMLH\b/g, "M L H");
  }

  function waitForRequiredVoice() {
    return new Promise((resolve) => {
      const find = () => (speechSynthesis.getVoices() || []).find((v) => v.name === REQUIRED_VOICE);
      if (find()) { resolve(find()); return; }
      let settled = false;
      const finish = () => {
        if (settled) return;
        const voice = find();
        if (!voice) return;
        settled = true;
        speechSynthesis.removeEventListener("voiceschanged", finish);
        resolve(voice);
      };
      speechSynthesis.addEventListener("voiceschanged", finish);
      setTimeout(() => {
        if (settled) return;
        settled = true;
        speechSynthesis.removeEventListener("voiceschanged", finish);
        resolve(find() || null);
      }, 4000);
    });
  }

  function scaleStage() {
    const stage = document.getElementById("stage");
    if (!stage) return;
    const s = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    stage.style.transform = "scale(" + s + ")";
  }

  function DemoPlayer(config) {
    this.config = config;
    this.manifest = null;
    this.running = false;
    this.startScene = Math.max(1, Number(new URLSearchParams(location.search).get("scene")) || 1);
    this.sceneDurations = [];
    this.currentAudio = null;
    this.muteTimer = null;
    this.timerVisible = true;
    this.t0 = 0;
    this.clock = null;
    this.cursorPos = { x: STAGE_W / 2, y: STAGE_H / 2 };
    this.token = 0;
    this.muteIframe = false;
    this.sceneLabel = 0;
    this.rate = DEFAULT_RATE;
    this.voice = null;
    this.voiceMode = "google"; /* "google" | "grok" | "files" */
    this.audioBase = "";
    this.utterances = [];
    this.audios = [];
    this.chromeMode = "clean"; /* clean | roles | ducky */
  }

  DemoPlayer.prototype.alive = function () {
    return this._token === this.token;
  };

  DemoPlayer.prototype.sleep = function (ms) {
    const token = this.token;
    return sleep(ms).then(() => {
      if (token !== this.token) {
        const err = new Error("aborted");
        err.name = "AbortError";
        throw err;
      }
    });
  };

  DemoPlayer.prototype.$ = function (sel, root) {
    return (root || document).querySelector(sel);
  };

  DemoPlayer.prototype.$$ = function (sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  };

  DemoPlayer.prototype.doc = function () {
    const f = this.$("#appFrame");
    return f && f.contentDocument;
  };

  DemoPlayer.prototype.win = function () {
    const f = this.$("#appFrame");
    return f && f.contentWindow;
  };

  DemoPlayer.prototype.setCaption = function (text) {
    const el = this.$("#captions span");
    if (el) el.textContent = text || "";
  };

  DemoPlayer.prototype.showError = function (msg) {
    const box = this.$("#errorBox");
    box.textContent = msg;
    box.classList.add("show");
    this.$("#startGate").classList.add("hidden");
    document.title = "DEMO ERROR " + msg;
  };

  DemoPlayer.prototype.fitCss = function () {
    if (this.chromeMode === "roles") return DEMO_FIT_ROLES;
    if (this.chromeMode === "ducky") return DEMO_FIT_DUCKY;
    return DEMO_FIT_CLEAN;
  };

  DemoPlayer.prototype.setChromeMode = function (mode) {
    this.chromeMode = mode || "clean";
    this.hideChrome();
  };

  DemoPlayer.prototype.hideChrome = function () {
    const doc = this.doc();
    if (!doc) return;
    let style = doc.getElementById("demo-hide-chrome");
    if (!style) {
      style = doc.createElement("style");
      style.id = "demo-hide-chrome";
      (doc.head || doc.documentElement).appendChild(style);
    }
    style.textContent = this.fitCss();
    try {
      const heroP = doc.querySelector("#hero p");
      if (heroP && /in this simulation/i.test(heroP.textContent || "")) {
        heroP.textContent = String(heroP.textContent).replace(/\s*It is .+? in this simulation\.?/i, "").trim();
      }
      const jumpP = doc.querySelector("#dlg p");
      if (jumpP && /simulation/i.test(jumpP.textContent || "")) {
        jumpP.textContent = "Pick a moment. Earlier steps run for you and replace what you have now.";
      }
    } catch (e) { /* same-origin iframe only */ }
  };

  DemoPlayer.prototype.fade = async function (out) {
    const stage = this.$("#stage");
    if (out) {
      stage.classList.add("fading");
      await sleep(200);
    } else {
      stage.classList.remove("fading");
      await sleep(200);
    }
  };

  DemoPlayer.prototype.showTitle = function (html) {
    const layer = this.$("#titleLayer");
    const frame = this.$("#appFrame");
    frame.classList.add("hidden");
    if (frame.getAttribute("src")) frame.src = "about:blank";
    this.$("#cursor").classList.remove("on");
    layer.innerHTML = html;
    layer.classList.add("show");
  };

  DemoPlayer.prototype.hideTitle = function () {
    this.$("#titleLayer").classList.remove("show");
    this.$("#titleLayer").innerHTML = "";
  };

  DemoPlayer.prototype.moveCursor = async function (x, y, ms) {
    const cur = this.$("#cursor");
    cur.classList.add("on");
    const dur = ms == null ? 500 : ms;
    const from = { x: this.cursorPos.x, y: this.cursorPos.y };
    const t0 = performance.now();
    await new Promise((resolve) => {
      const step = (now) => {
        const t = Math.min(1, (now - t0) / dur);
        const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const nx = from.x + (x - from.x) * e;
        const ny = from.y + (y - from.y) * e;
        cur.style.left = nx + "px";
        cur.style.top = ny + "px";
        this.cursorPos = { x: nx, y: ny };
        if (t < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  };

  /* Iframe elements report layout pixels inside the frame. The stage transform
     scales the frame on screen, so convert through the frame's visual box. */
  DemoPlayer.prototype.pointAt = async function (el, opts) {
    opts = opts || {};
    const frame = this.$("#appFrame");
    const stageEl = this.$("#stage");
    const stage = stageEl.getBoundingClientRect();
    const scale = stage.width / STAGE_W || 1;
    const rect = el.getBoundingClientRect();
    let cx;
    let cy;
    if (el.ownerDocument && el.ownerDocument !== document) {
      const fr = frame.getBoundingClientRect();
      const layoutW = frame.clientWidth || STAGE_W;
      const layoutH = frame.clientHeight || 1;
      const sx = fr.width / layoutW;
      const sy = fr.height / layoutH;
      cx = fr.left + (rect.left + rect.width / 2) * sx;
      cy = fr.top + (rect.top + rect.height / 2) * sy;
    } else {
      cx = rect.left + rect.width / 2;
      cy = rect.top + rect.height / 2;
    }
    await this.moveCursor((cx - stage.left) / scale, (cy - stage.top) / scale, opts.ms || 550);
  };

  DemoPlayer.prototype.clickEl = async function (el) {
    if (!this.alive()) {
      const err = new Error("aborted");
      err.name = "AbortError";
      throw err;
    }
    await this.pointAt(el);
    const cur = this.$("#cursor");
    cur.classList.remove("clicking");
    void cur.offsetWidth;
    cur.classList.add("clicking");
    await this.sleep(200);
    if (typeof el.click === "function") el.click();
    else el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: this.win() }));
    cur.classList.remove("clicking");
    await sleep(120);
  };

  DemoPlayer.prototype.typeText = async function (el, text, msPerChar) {
    await this.pointAt(el, { ms: 400 });
    el.focus();
    const gap = msPerChar || 38;
    const view = (el.ownerDocument && el.ownerDocument.defaultView) || window;
    const proto = el.tagName === "TEXTAREA" ? view.HTMLTextAreaElement.prototype : view.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value");
    if (setter && setter.set) setter.set.call(el, "");
    else el.value = "";
    el.dispatchEvent(new Event("input", { bubbles: true }));
    for (let i = 0; i < text.length; i += 1) {
      const next = text.slice(0, i + 1);
      if (setter && setter.set) setter.set.call(el, next);
      else el.value = next;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      await sleep(gap);
    }
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };

  DemoPlayer.prototype.waitFor = async function (selector, timeout) {
    const t0 = performance.now();
    const limit = timeout || 20000;
    while (performance.now() - t0 < limit) {
      const doc = this.doc();
      if (doc) {
        this.hideChrome();
        const el = doc.querySelector(selector);
        if (el) return el;
      }
      await sleep(80);
    }
    throw new Error("Timed out waiting for " + selector);
  };

  DemoPlayer.prototype.installSpeechGuard = function () {
    const w = this.win();
    if (!w || !w.speechSynthesis || w.__demoGuard) return;
    const syn = w.speechSynthesis;
    const orig = syn.speak.bind(syn);
    const self = this;
    syn.speak = function (utter) {
      if (self.muteIframe) {
        try {
          if (utter) utter.onstart = function () { try { syn.cancel(); } catch (e) { /* already quiet */ } };
        } catch (e) { /* utterance may be sealed */ }
        try { syn.cancel(); } catch (e) { /* no utterance yet */ }
        return;
      }
      return orig(utter);
    };
    w.__demoGuard = true;
  };

  DemoPlayer.prototype.loadApp = async function (src, waitSelector) {
    this.hideTitle();
    const frame = this.$("#appFrame");
    frame.classList.remove("hidden");
    this.$("#cursor").classList.add("on");
    const token = this.token;
    await new Promise((resolve, reject) => {
      const onLoad = () => {
        frame.removeEventListener("load", onLoad);
        try {
          this.hideChrome();
          this.installSpeechGuard();
          this.hookConsole(frame.contentWindow);
          resolve();
        } catch (e) {
          reject(e);
        }
      };
      frame.addEventListener("load", onLoad);
      frame.src = src;
    });
    if (token !== this.token) {
      const err = new Error("aborted");
      err.name = "AbortError";
      throw err;
    }
    await this.sleep(180);
    this.hideChrome();
    this.installSpeechGuard();
    if (waitSelector) await this.waitFor(waitSelector);
    this.hideChrome();
  };

  DemoPlayer.prototype.setHash = async function (hash, waitSelector) {
    const w = this.win();
    if (!w) throw new Error("iframe missing");
    if (w.location.hash === hash) {
      /* force re-render path if needed */
    } else {
      w.location.hash = hash;
    }
    await sleep(250);
    this.hideChrome();
    if (waitSelector) await this.waitFor(waitSelector);
  };

  DemoPlayer.prototype.scrollInto = async function (el) {
    if (el && el.scrollIntoView) {
      el.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
      await sleep(450);
    }
  };

  DemoPlayer.prototype.mark = function (event, extra) {
    window.__demoMarks = window.__demoMarks || [];
    window.__demoMarks.push(Object.assign({ event: event, t: performance.now() }, extra || {}));
  };

  DemoPlayer.prototype.playAudioFile = async function (url) {
    const abs = new URL(url, location.href).href;
    const audio = new Audio(abs);
    this.audios.push(audio);
    await new Promise((resolve, reject) => {
      audio.onended = () => resolve();
      audio.onerror = () => reject(new Error("Audio failed: " + abs));
      const p = audio.play();
      if (p && p.then) p.catch((err) => reject(err || new Error("Audio play blocked: " + abs)));
    });
  };

  DemoPlayer.prototype.speakLines = async function (sceneId, lines) {
    for (let i = 0; i < lines.length; i += 1) {
      if (!this.alive()) {
        const err = new Error("aborted");
        err.name = "AbortError";
        throw err;
      }
      const caption = lines[i];
      this.setCaption(caption);
      if (this.voiceMode === "files" && this.audioBase) {
        const url = this.audioBase + "/s" + sceneId + "-l" + i + ".mp3";
        await this.playAudioFile(url);
        await this.sleep(80);
        continue;
      }
      const spoken = pronounce(caption);
      await new Promise((resolve, reject) => {
        const utter = new SpeechSynthesisUtterance(spoken);
        utter.voice = this.voice;
        utter.lang = "en-US";
        utter.rate = this.rate;
        utter.pitch = 1;
        utter.volume = 1;
        this.utterances.push(utter);
        utter.onend = () => resolve();
        utter.onerror = (ev) => {
          const code = ev && ev.error;
          if (code === "interrupted" || code === "canceled") resolve();
          else reject(new Error("Speech failed: " + (code || "unknown")));
        };
        speechSynthesis.speak(utter);
      });
      await this.sleep(80);
    }
  };

  DemoPlayer.prototype.muteIframeSpeech = function (ms) {
    const w = this.win();
    if (!w || !w.speechSynthesis) return;
    this.installSpeechGuard();
    this.muteIframe = true;
    try { w.speechSynthesis.cancel(); } catch (e) { /* not speaking */ }
    clearInterval(this.muteTimer);
    const until = performance.now() + (ms || 2000);
    const self = this;
    this.muteTimer = setInterval(() => {
      try { w.speechSynthesis.cancel(); } catch (e) { /* frame navigated */ }
      if (performance.now() > until) {
        clearInterval(self.muteTimer);
        self.muteTimer = null;
        self.muteIframe = false;
      }
    }, 70);
  };

  DemoPlayer.prototype.tryPartner = async function (partner, op) {
    let doc = this.doc();
    let btn = doc.querySelector('[data-act="tryPartner"][data-p="' + partner + '"][data-op="' + op + '"]');
    if (!btn) {
      await this.loadApp("/?at=10#/coach/tech", '[data-act="tryPartner"][data-p="' + partner + '"][data-op="' + op + '"]');
      doc = this.doc();
      btn = doc.querySelector('[data-act="tryPartner"][data-p="' + partner + '"][data-op="' + op + '"]');
    }
    if (!btn) throw new Error("Missing tryPartner " + partner + "/" + op);
    await this.scrollInto(btn);
    if (partner === "elevenlabs") this.muteIframeSpeech(2600);
    await this.clickEl(btn);
    if (partner === "elevenlabs") this.muteIframeSpeech(2200);
    const t0 = performance.now();
    while (performance.now() - t0 < 10000) {
      this.hideChrome();
      doc = this.doc();
      const liveBtn = doc.querySelector('[data-act="tryPartner"][data-p="' + partner + '"][data-op="' + op + '"]');
      const card = liveBtn && (liveBtn.closest("section.card") || liveBtn.closest(".card"));
      const box = card && card.querySelector(".presult");
      if (box && box.textContent.trim()) {
        await this.scrollInto(box);
        await this.pointAt(box, { ms: 400 });
        await sleep(650);
        return box;
      }
      await sleep(100);
    }
    throw new Error("No .presult for " + partner + "/" + op);
  };

  DemoPlayer.prototype.fmt = function (ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");
  };

  DemoPlayer.prototype.updateTimer = function () {
    const el = this.$("#timer");
    if (!el) return;
    const total = this.fmt(performance.now() - this.t0);
    const scene = this.fmt(performance.now() - (this.sceneT || this.t0));
    el.textContent = "scene " + scene + "   total " + total;
  };

  DemoPlayer.prototype.runScene = async function (scene, lines) {
    const t0 = performance.now();
    this.sceneT = t0;
    this.sceneLabel = scene.id;
    this.mark("scene-start", { scene: scene.id });
    this.setCaption("");
    await this.fade(true);
    if (scene.titleHtml) this.showTitle(scene.titleHtml);
    else this.hideTitle();
    if (scene.setup) await scene.setup(this);
    await this.fade(false);
    const speech = this.speakLines(scene.id, lines || []);
    const actions = scene.actions ? scene.actions(this) : Promise.resolve();
    await Promise.all([speech, actions]);
    const dur = (performance.now() - t0) / 1000;
    const seconds = Number(dur.toFixed(2));
    this.sceneDurations.push({ scene: scene.id, seconds });
    this.mark("scene-end", { scene: scene.id, seconds: seconds });
    console.log("scene " + scene.id + ": " + seconds + "s");
    document.title = "demo " + this.sceneDurations.map((d) => d.scene + ":" + d.seconds).join(" ");
    return dur;
  };

  DemoPlayer.prototype.stopSpeech = function () {
    try { speechSynthesis.cancel(); } catch (e) { /* not speaking */ }
    this.audios.forEach((a) => {
      try { a.pause(); } catch (e) { /* already stopped */ }
    });
    this.audios = [];
    clearInterval(this.muteTimer);
    this.muteIframe = false;
  };

  DemoPlayer.prototype.resolveVoiceMode = async function () {
    const params = new URLSearchParams(location.search);
    const want = (params.get("voice") || "").toLowerCase();
    const audioBase = params.get("audio") || "";
    if (want === "files" || audioBase) {
      this.voiceMode = "files";
      this.audioBase = (audioBase || "audio").replace(/\/$/, "");
      return;
    }
    if (want === "grok") {
      /* Browser cannot hold XAI_API_KEY. Pre-bake clips with demo/record.mjs, then ?voice=files. */
      this.showError("Grok voice needs pre-baked clips. Run: node demo/record.mjs --audio-only (with XAI_API_KEY), then open with ?voice=files&audio=audio/v1");
      throw Object.assign(new Error("grok needs files"), { name: "AbortError" });
    }
    this.voiceMode = "google";
    const voice = await waitForRequiredVoice();
    if (!voice) {
      this.showError("Open this page in Google Chrome, online, to get the Google US English voice.");
      throw Object.assign(new Error("missing voice"), { name: "AbortError" });
    }
    this.voice = voice;
  };

  DemoPlayer.prototype.play = async function () {
    if (this.running) return;
    this.token += 1;
    const token = this.token;
    this._token = token;
    this.running = true;
    this.$("#startGate").classList.add("hidden");
    this.$("#errorBox").classList.remove("show");
    this.sceneDurations = [];
    window.__demoSceneDurations = this.sceneDurations;
    window.__demoVoiceMode = null;
    this.t0 = performance.now();
    this.sceneT = this.t0;
    clearInterval(this.clock);
    this.clock = setInterval(() => this.updateTimer(), 250);
    this.updateTimer();

    try {
      await this.resolveVoiceMode();
      window.__demoVoiceMode = this.voiceMode;
      if (token !== this.token) return;

      const res = await fetch(this.config.scriptUrl, { cache: "no-store" });
      const script = parseScript(await res.text());
      const scenes = this.config.scenes;
      let total = 0;

      for (let i = 0; i < scenes.length; i += 1) {
        if (token !== this.token) return;
        const scene = scenes[i];
        if (scene.id < this.startScene) continue;
        const lines = script[scene.id] || [];
        if (!lines.length) throw new Error("No voice-over lines for scene " + scene.id);
        const dur = await this.runScene(scene, lines);
        total += dur;
      }

      if (token !== this.token) return;
      clearInterval(this.clock);
      this.updateTimer();
      const summary = this.sceneDurations.map((d) => d.scene + ":" + d.seconds).join(" ");
      const errs = window.__demoErrors || [];
      const errNote = errs.length ? " errors:" + errs.length + " " + String(errs[0]).slice(0, 160) : "";
      const voiceNote = " voice:" + this.voiceMode;
      document.title = "demo done " + summary + " total:" + Number(total.toFixed(2)) + voiceNote + errNote;
      window.__demoTotalSeconds = Number(total.toFixed(2));
      this.sceneDurations.forEach((d) => console.log("scene " + d.scene + ": " + d.seconds + "s"));
      console.log("total: " + Number(total.toFixed(2)) + "s");
      console.log("voice: " + this.voiceMode);
    } catch (e) {
      if (e && e.name === "AbortError") return;
      console.error(e);
      this.showError(e && e.message ? e.message : String(e));
    } finally {
      if (token === this.token) {
        clearInterval(this.clock);
        this.running = false;
      }
    }
  };

  DemoPlayer.prototype.restart = function () {
    this.token += 1;
    this.stopSpeech();
    this.muteIframe = false;
    clearInterval(this.clock);
    this.running = false;
    this.setCaption("");
    this.hideTitle();
    const frame = this.$("#appFrame");
    frame.classList.add("hidden");
    if (frame.getAttribute("src")) frame.src = "about:blank";
    this.$("#cursor").classList.remove("on");
    this.$("#errorBox").classList.remove("show");
    this.$("#startGate").classList.remove("hidden");
    this.$("#timer").textContent = "scene 00:00   total 00:00";
  };

  DemoPlayer.prototype.noteError = function (msg) {
    window.__demoErrors = window.__demoErrors || [];
    window.__demoErrors.push(String(msg));
  };

  DemoPlayer.prototype.hookConsole = function (win) {
    if (!win || win.__demoErrHook) return;
    try {
      const orig = win.console.error.bind(win.console);
      const self = this;
      win.console.error = function () {
        const msg = Array.prototype.map.call(arguments, (a) => (a && a.stack) ? a.stack : String(a)).join(" ");
        self.noteError(msg);
        return orig.apply(win.console, arguments);
      };
      win.__demoErrHook = true;
    } catch (e) { /* console may be sealed */ }
  };

  DemoPlayer.prototype.applyRecordChrome = function () {
    const params = new URLSearchParams(location.search);
    const recording = params.get("record") === "1" || params.get("voice") === "files";
    if (!recording) return;
    this.timerVisible = false;
    const timer = this.$("#timer");
    const hud = this.$("#hud");
    if (timer) timer.classList.add("hidden");
    if (hud) hud.classList.add("hidden");
  };

  DemoPlayer.prototype.bind = function () {
    this.hookConsole(window);
    scaleStage();
    window.addEventListener("resize", scaleStage);
    this.applyRecordChrome();
    const startFromClick = () => {
      try { speechSynthesis.resume(); } catch (e) { /* autoplay policy */ }
      if (this.voiceMode !== "files") {
        const prime = new SpeechSynthesisUtterance(" ");
        prime.volume = 0;
        prime.rate = 2;
        prime.onend = function () {};
        prime.onerror = function () {};
        this.utterances.push(prime);
        speechSynthesis.speak(prime);
      }
      this.play();
    };
    this.$("#btnStart").addEventListener("click", startFromClick);
    /* Recording helpers may pass ?autostart=1 after a real user gesture is not available;
       Playwright clicks Start instead. Keep the flag for manual re-runs. */
    if (new URLSearchParams(location.search).get("autostart") === "1") {
      setTimeout(() => {
        if (!this.running && this.$("#startGate") && !this.$("#startGate").classList.contains("hidden")) {
          this.$("#btnStart").click();
        }
      }, 400);
    }
    window.addEventListener("error", (ev) => {
      const msg = (ev && ev.message) || "script error";
      if (!String(document.title).startsWith("DEMO ERROR")) document.title = "DEMO ERROR " + msg;
    });
    window.addEventListener("unhandledrejection", (ev) => {
      const reason = ev && ev.reason;
      const msg = (reason && reason.message) || String(reason || "unhandled rejection");
      if (reason && reason.name === "AbortError") return;
      if (!String(document.title).startsWith("DEMO ERROR")) document.title = "DEMO ERROR " + msg;
    });
    this.$("#btnRestart").addEventListener("click", () => this.restart());
    document.addEventListener("keydown", (e) => {
      if (e.key === "r" || e.key === "R") {
        if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
        e.preventDefault();
        this.restart();
      }
      if (e.key === "h" || e.key === "H") {
        if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
        this.timerVisible = !this.timerVisible;
        this.$("#timer").classList.toggle("hidden", !this.timerVisible);
      }
    });
  };

  DemoPlayer.titleShell = function (opts) {
    const alt = opts.altHref
      ? '<a class="alt" href="' + opts.altHref + '">' + (opts.altLabel || "Other video") + "</a>"
      : "";
    return (
      '<div class="title-inner">' +
      '<div class="logos"><img class="duck" src="../brand/ducky-mark.svg" alt="" /><img class="icon" src="../brand/ducky-icon.svg" alt="Team Ducky" /></div>' +
      (opts.num ? '<p class="hero-num">' + opts.num + "</p>" : "") +
      (opts.line ? '<p class="hero-line">' + opts.line + "</p>" : "") +
      (opts.sub ? '<p class="sub">' + opts.sub + "</p>" : "") +
      (opts.name ? '<p class="sub name">' + opts.name + "</p>" : "") +
      (opts.url ? '<p class="url">' + opts.url + "</p>" : "") +
      (opts.built ? '<p class="built">Built with Cursor</p>' : "") +
      (opts.tiny ? '<p class="tiny">' + opts.tiny + "</p>" : "") +
      (opts.partners ? '<p class="partners">' + opts.partners + "</p>" : "") +
      alt +
      "</div>"
    );
  };

  window.DemoPlayer = DemoPlayer;
})();
