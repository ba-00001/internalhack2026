/* Browser test: plays a whole hackathon through the real page, as every person.
   Run: node tests/e2e.js   (needs Playwright with Chromium; no other setup)
   It serves the repo itself, so nothing else has to be running. */
const path = require("path");
const { chromium } = require("playwright");

// The same server the Vultr image runs: static files plus the real /api/partners handler, with no partner keys set,
// so every partner feature has to fall back cleanly.
["GEMINI_API_KEY", "ELEVENLABS_API_KEY", "MONGODB_URI", "TIGER_DATABASE_URL", "VULTR_API_KEY", "WEBHOOK_SECRET", "SOLANA_DEVNET_SECRET", "DEV_API_KEY", "GITHUB_TOKEN", "DEVRELAY_REPO", "PARTNER_API_TOKEN"].forEach((k) => delete process.env[k]);
const server = require("../deploy/vultr/server.js").make();

const STAGES = [0, 2, 4, 6, 8, 10, 12, 13, 14, 16]; // walkthrough moments, from the first draft to the approved report
const BAD_TEXT = /\b(undefined|NaN|null)\b|\[object Object\]/;
const fails = [];
const fail = (where, msg) => { fails.push(where + ": " + msg); console.log("  FAIL " + where + ": " + msg); };

async function newPage(browser, base, opt) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 1280, height: 900 } }, opt || {}));
  const page = await ctx.newPage(); page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") page.errors.push(m.text()); });
  page.on("dialog", (d) => d.accept()); // native confirm/alert, if any
  await page.goto(base); await page.evaluate(() => localStorage.clear());
  return page;
}
const errorsOf = (page, where) => { page.errors.splice(0).forEach((e) => fail(where, "browser error: " + e)); };
const roles = (page) => page.$$eval("#simbar [data-role]", (b) => b.map((x) => x.dataset.role));
const tabs = (page) => page.$$eval("#top .tabs a", (a) => a.map((x) => x.getAttribute("href")));
async function checkPage(page, where) {
  const main = await page.$eval("#main", (m) => m.innerText);
  if (main.trim().length < 20) fail(where, "page is empty");
  const m = main.match(BAD_TEXT); if (m) fail(where, `shows "${m[0]}" near: ${main.slice(Math.max(0, m.index - 60), m.index + 30).replace(/\s+/g, " ")}`);
  if (!(await page.title()).includes("|")) fail(where, "no page title");
  errorsOf(page, where);
}

async function fullEvent(browser, base) {
  console.log("1. A whole event through the walkthrough, one real click at a time");
  const page = await newPage(browser, base + "/");
  await page.reload();
  for (let i = 0; i < 40; i++) {
    const label = await page.$eval("#guide .n", (x) => x.textContent).catch(() => "");
    if (/All done/.test(label)) break;
    const go = await page.$("#guide [data-act=stepGo]"); if (go) { await go.click(); await page.waitForTimeout(60); }
    await checkPage(page, "walkthrough " + label);
    await page.click("#guide [data-act=stepDo]"); await page.waitForTimeout(80);
    if (await page.$(".toast.bad")) fail("walkthrough " + label, await page.$eval(".toast.bad", (t) => t.textContent));
    const after = await page.$eval("#guide .n", (x) => x.textContent);
    if (after === label) { fail("walkthrough " + label, "did not move to the next step"); break; }
  }
  const end = await page.$eval("#guide .n", (x) => x.textContent);
  if (!/All done/.test(end)) fail("walkthrough", "ended at " + end); else console.log("  reached: All done");
  await page.reload(); await page.waitForTimeout(100);
  if (!/All done/.test(await page.$eval("#guide .n", (x) => x.textContent).catch(async () => (await page.$eval("#guide", (g) => g.textContent))))) fail("reload", "lost the finished event after a reload");
  errorsOf(page, "walkthrough");
  await page.context().close();
}

async function everyPage(browser, base) {
  console.log("2. Every page, for every person, at every stage of the event");
  const page = await newPage(browser, base + "/"); let n = 0;
  for (const at of STAGES) {
    await page.goto(base + "/?at=" + at); await page.waitForTimeout(80);
    for (const r of await roles(page)) {
      await page.click(`#simbar [data-role=${r}]`); await page.waitForTimeout(40);
      for (const h of await tabs(page)) { await page.goto(base + "/" + h); await page.waitForTimeout(30); await checkPage(page, `at ${at} ${h}`); n++; }
    }
  }
  console.log("  checked " + n + " page views");
  await page.context().close();
}

async function everyButton(browser, base) {
  console.log("3. Press every button on every page (the event should never break)");
  const page = await newPage(browser, base + "/"); let n = 0;
  for (const at of [0, 4, 7, 10, 12, 14]) {
    await page.goto(base + "/?at=" + at); await page.waitForTimeout(60);
    const pages = [];
    for (const r of await roles(page)) { await page.click(`#simbar [data-role=${r}]`); await page.waitForTimeout(30); pages.push(...(await tabs(page))); }
    for (const h of pages) {
      await page.goto(base + "/?at=" + at + h); await page.waitForTimeout(40);
      for (let i = 0; i < 40; i++) {
        const btns = await page.$$("#main button:not([disabled])"); if (i >= btns.length) break;
        const b = btns[i], what = (await b.textContent()).trim().slice(0, 40);
        if (!(await b.isVisible())) continue;
        await b.click({ timeout: 2000 }).catch(() => {}); n++; await page.waitForTimeout(25);
        if (await page.$("#dlg[open]")) { // fill a dialog with something sensible, submit, then make sure it closes
          for (const f of await page.$$("#dlg input[type=text], #dlg input:not([type]), #dlg textarea")) await f.fill("Test note").catch(() => {});
          const sub = await page.$("#dlg form button.btn:not(.text), #dlg form button[type=submit]");
          if (sub) await sub.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(25);
          if (await page.$("#dlg[open]")) await page.keyboard.press("Escape");
        }
        errorsOf(page, `at ${at} ${h} pressing "${what}"`);
        if (!(await page.url()).includes(h.slice(1))) await page.goto(base + "/" + h);
      }
      await checkPage(page, `at ${at} ${h} after pressing everything`);
    }
  }
  console.log("  pressed " + n + " buttons");
  await page.context().close();
}

async function edgeCases(browser, base) {
  console.log("4. Edge cases");
  const page = await newPage(browser, base + "/?at=8");
  await page.goto(base + "/#/nobody/nothing"); await page.waitForTimeout(60);
  if (!/#\/|^[^#]*$/.test(page.url()) || (await page.$eval("#main", (m) => m.innerText)).length < 20) fail("unknown link", "no page shown");
  await page.goto(base + "/#/judge/application"); await page.waitForTimeout(60);
  if (/Event application|Send to MLH/i.test(await page.$eval("#main", (m) => m.innerText))) fail("permissions", "a judge link opened the organizer's application");
  // two tabs stay in step: check Maya in on one, see it on the other
  await page.goto(base + "/?at=6#/organizer/checkin"); await page.waitForTimeout(80);
  const other = await page.context().newPage(); await other.goto(base + "/#/hacker/myhack"); await other.waitForTimeout(80);
  await page.fill("#find", "maya"); await page.waitForTimeout(40);
  const ci = await page.$("#main tr:visible button:has-text('Check in')"); if (ci) await ci.click(); await page.waitForTimeout(150);
  if (!/Checked in/.test(await other.$eval("#main", (m) => m.innerText))) fail("two tabs", "the hacker's tab did not show the check-in");
  // checking in twice must not count twice
  const before = await page.$eval("#main", (m) => m.innerText);
  const again = await page.$("#main tr:visible button:has-text('Check in')"); if (again) await again.click();
  if ((await page.$eval("#main", (m) => m.innerText)).length > before.length + 200) fail("double check-in", "the page grew as if counted twice");
  // Ducky: opens from the walking button, answers, closes with Esc, and keeps chats apart by person
  await page.click("#duckfab"); await page.click("#ducky .chip"); await page.waitForTimeout(40);
  if ((await page.$$("#ducky .q")).length !== 1 || (await page.$$("#ducky .a")).length !== 1) fail("Ducky", "a question did not get exactly one answer");
  await page.keyboard.press("Escape"); if (!(await page.$eval("#ducky", (d) => d.hidden))) fail("Ducky", "Esc did not close it");
  await page.goto(base + "/#/visitor/event"); await page.click("#duckfab");
  if ((await page.$$("#ducky .q")).length) fail("Ducky", "the visitor sees the organizer's chat");
  await page.keyboard.press("Escape");
  // empty and silly input
  await page.goto(base + "/#/organizer/checkin"); await page.waitForTimeout(60);
  await page.fill("#find", "zzzz-no-such-person"); await page.waitForTimeout(40);
  errorsOf(page, "edge cases"); await page.context().close();
  // DevRelay: drafts only after submit, approve once, survives reload, never claims to post
  const dr = await newPage(browser, base + "/?at=8");
  await dr.goto(base + "/?at=8#/hacker/project"); await dr.waitForTimeout(80);
  if (await dr.locator(".devrelay").count()) fail("devrelay", "drafts shown before the project was submitted");
  await dr.goto(base + "/?at=12#/hacker/project"); await dr.waitForTimeout(80);
  if ((await dr.locator(".devrelay details").count()) !== 4) fail("devrelay", "expected 4 drafts after submit");
  await dr.locator(".devrelay button[data-act=approveDraft]").first().click(); await dr.waitForTimeout(80);
  if (!/Nothing was posted/.test(await dr.$eval("#toast", (t) => t.innerText))) fail("devrelay", "approve toast does not say nothing was posted");
  await dr.reload(); await dr.waitForTimeout(120);
  if (!/1 of 4 approved/.test(await dr.$eval(".devrelay", (c) => c.innerText))) fail("devrelay", "approval lost on reload");
  errorsOf(dr, "devrelay"); await dr.context().close();
  // Ducky button: feet point the way it walks (forward, same side as the beak), and it quacks
  const dk = await newPage(browser, base + "/"); await dk.waitForTimeout(2800);
  const feet = await dk.$$eval("#duckfab .leg", (ls) => ls.map((l) => l.getAttribute("d")));
  if (feet.some((d) => /h-\d/.test(d))) fail("ducky", "feet point backwards");
  if (!(await dk.$eval("#duckfab", (f) => f.classList.contains("quack")))) fail("ducky", "never says quack quack");
  errorsOf(dk, "ducky"); await dk.context().close();
  // Partner tech: every feature runs through the real /api/partners handler with no keys, and falls back with a label
  const pt = await newPage(browser, base + "/?at=14");
  await pt.goto(base + "/?at=14#/coach/tech"); await pt.waitForTimeout(200);
  const tries = await pt.$$eval("[data-act=tryPartner]", (b) => b.length);
  if (tries < 26) fail("partner tech", "expected at least 2 features per partner, found " + tries + " buttons");
  for (let i = 0; i < tries; i++) { await pt.locator("[data-act=tryPartner]").nth(i).click(); await pt.waitForTimeout(60); }
  const boxes = await pt.$$eval(".presult", (b) => b.map((x) => x.innerText));
  if (boxes.length !== 13) fail("partner tech", "expected a result for all 13 partners, got " + boxes.length);
  if (boxes.some((t) => !/Simulated/.test(t))) fail("partner tech", "a result without keys was not labeled Simulated");
  await pt.goto(base + "/?at=12#/hacker/project"); await pt.waitForTimeout(150);
  await pt.click("[data-act=fitCheck]"); await pt.waitForTimeout(200);
  if (!/Gemini API/.test(await pt.$eval("#fitOut", (o) => o.innerText))) fail("challenge fit", "Gemini challenge not ranked");
  await pt.goto(base + "/?at=8#/judge/visits"); await pt.waitForTimeout(100);
  if (await pt.$("a[href='#/judge/tech']")) fail("partner tech", "a judge can open Partner tech");
  errorsOf(pt, "partner tech"); await pt.context().close();
  // phone: nothing wider than the screen, on every person's first page
  const phone = await newPage(browser, base + "/?at=12", { viewport: { width: 375, height: 760 }, isMobile: true, hasTouch: true });
  await phone.goto(base + "/?at=12");
  for (const r of await roles(phone)) {
    await phone.click(`#simbar [data-role=${r}]`); await phone.waitForTimeout(60);
    const over = await phone.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 2) fail("phone " + r, "page is " + over + "px wider than the screen");
  }
  errorsOf(phone, "phone"); await phone.context().close();
}

(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const base = "http://localhost:" + server.address().port, browser = await chromium.launch();
  const only = process.argv[2];
  try { if (!only || only === "event") await fullEvent(browser, base); if (!only || only === "pages") await everyPage(browser, base); if (!only || only === "buttons") await everyButton(browser, base); if (!only || only === "edges") await edgeCases(browser, base); }
  catch (e) { fail("test run", e.stack || e.message); }
  await browser.close(); server.close();
  console.log(fails.length ? `\n${fails.length} problem(s) found` : "\nAll browser checks passed");
  process.exit(fails.length ? 1 : 0);
})();
