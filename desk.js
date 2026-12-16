const KEY = "organizerhq-ducky-v1";
const NOW = "2026-04-18T21:00:00.000Z";
let EVENTS = [];
let NAMES = [];
let PARTNERS = [];
let SEED = null;
let state = null;

function seed() {
  return JSON.parse(JSON.stringify(SEED));
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.people && parsed.projects) {
        if (parsed.role === "acm") {
          parsed.role = "hcm";
          localStorage.setItem(KEY, JSON.stringify(parsed));
        }
        return parsed;
      }
    }
  } catch (error) { /* fixture */ }
  return seed();
}
function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}
function reset() {
  const eventId = state.eventId;
  state = seed();
  state.eventId = eventId;
  state.flash = "Sample operations reloaded. The season schedule stayed.";
  save();
  render();
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}
function person(id) { return state.people.find((item) => item.id === id); }
function project(id) { return state.projects.find((item) => item.id === id); }
function currentEvent() { return EVENTS.find((item) => item.id === state.eventId) || EVENTS[12]; }
function say(message) { state.flash = message; save(); render(); }
function nameOf(id) { return person(id)?.name || "Unknown"; }

function board(trackId) {
  const rows = state.projects
    .filter((item) => item.status === "submitted" && item.tracks.includes(trackId))
    .map((item) => {
      const attendance = item.members.every((id) => person(id)?.checkedInAt);
      const reviews = state.reviews.filter((review) => review.projectId === item.id && review.trackId === trackId && !review.conflict);
      const missing = reviews.filter((review) => review.score === null).length;
      const scored = reviews.filter((review) => review.score !== null);
      const complete = attendance && missing === 0 && scored.length >= 2;
      const mean = complete ? scored.reduce((sum, review) => sum + review.score, 0) / scored.length : null;
      return { id: item.id, name: item.name, attendance, missing, scored: scored.length, complete, mean };
    });
  const blocked = rows.some((row) => !row.complete);
  const ready = rows.filter((row) => row.complete);
  const top = ready.reduce((best, row) => Math.max(best, row.mean), 0);
  const leaders = ready.filter((row) => row.mean === top).map((row) => row.id);
  const tie = !blocked && leaders.length > 1;
  const decision = state.ties.find((item) => item.trackId === trackId);
  return {
    rows, blocked, tie, leaders,
    decision: decision && leaders.includes(decision.winnerId) ? decision : null,
    canConfirm: !blocked && leaders.length > 0 && (!tie || (decision && leaders.includes(decision.winnerId))),
    reason: rows.filter((row) => !row.complete).map((row) => (
      row.attendance ? row.name + " is missing a score" : row.name + " is missing a check-in"
    )).join(". "),
  };
}

function counts() {
  return {
    registrations: state.people.length,
    checkedIn: state.people.filter((item) => item.checkedInAt).length,
    submitted: state.projects.filter((item) => item.status === "submitted").length,
    reviews: state.reviews.filter((item) => item.score !== null && !item.conflict).length,
    awards: state.awards.length,
  };
}

function visibleProjects() {
  if (state.role === "hacker") return state.projects.filter((item) => item.members.includes("ppl_avery"));
  if (state.role === "judge") {
    const ids = new Set(state.reviews.filter((item) => item.judgeId === "j_priya").map((item) => item.projectId));
    return state.projects.filter((item) => ids.has(item.id));
  }
  return state.projects;
}

function correctCasey() {
  if (state.role !== "coach") return say("A coach records the correction.");
  const casey = person("ppl_casey");
  casey.checkedInAt = casey.checkedInAt || NOW;
  casey.correction = "Casey was at the side entrance.";
  say("Correction saved for Casey Nguyen. An older import cannot undo it.");
}
function reimport() {
  const casey = person("ppl_casey");
  state.imports.push(casey.correction ? "Kept Casey Nguyen’s reviewed check-in." : "Left the missing scan. The file is older than a coach correction.");
  say("Import finished. 6 matched, 1 duplicate skipped, 2 rejected. The roster is still 6.");
}
function recordSix() {
  if (state.role === "judge" || state.role === "hacker") return say("A coach records the score Evan calls in.");
  const review = state.reviews.find((item) => item.id === "r_c2");
  if (review.score !== null) return say("That score is already recorded. The review count did not change.");
  review.score = 6;
  state.ties = state.ties.filter((item) => item.trackId !== "local");
  say("Recorded 6 for Evan Brooks. A blank was not stored as zero.");
}
function saveTie() {
  const reason = document.querySelector("#tie")?.value || "";
  const local = board("local");
  if (!local.tie) return say("This track is not waiting on a tie.");
  if (reason.trim().length < 12 || /alphabet|alphabetical|\bai\b|model|random/i.test(reason)) {
    return say("Write a human reason. Alphabetical order and a model are not the tie process.");
  }
  state.ties = state.ties.filter((item) => item.trackId !== "local");
  state.ties.push({ trackId: "local", winnerId: "prj_lantern", reason: reason.trim() });
  say("Tie decision saved. You can confirm the winner.");
}
function confirm(trackId) {
  const info = board(trackId);
  if (trackId === "local" && state.role !== "organizer") return say("An organizer confirms the local winner.");
  if (trackId === "partner" && state.role !== "coach") return say("A coach confirms the partner winner.");
  if (!info.canConfirm) return say(info.blocked ? info.reason + "." : "Resolve the tie with a written reason before confirming.");
  const winnerId = info.tie ? info.decision.winnerId : info.leaders[0];
  state.awards = state.awards.filter((item) => item.trackId !== trackId);
  state.awards.push({ trackId, projectId: winnerId });
  say(project(winnerId).name + " is the saved winner. The gallery is still private.");
}
function announce() {
  if (state.awards.length < 2) return say("Mark a winner on every track before the gallery goes public.");
  state.gallery = "public";
  say("Winners announced. Submissions are public.");
}
function approve() {
  if (state.role !== "coach") return say("The coach approves the report.");
  state.reportApproved = true;
  say("Report approved.");
}
function issue() {
  if (state.role !== "coach") return say("Only a coach issues a simulated benefit.");
  if (state.benefits.length) return say("Already issued. Same record ben_1. A second click did not create another code.");
  state.benefits.push({ id: "ben_1", code: "SIM-GEMINI-001" });
  say("Simulated benefit ben_1. The code is not a real credential.");
}
function ret(part) {
  const ticket = state.ticket;
  if (ticket.status === "closed") return say("Ticket 001 is already closed.");
  if (part === "both") {
    if (ticket.pico < 1 || ticket.cable < 1) return say("You can only return what is still out.");
    ticket.pico -= 1;
    ticket.cable -= 1;
  } else if (ticket.cable < 1) return say("You can only return what is still out.");
  else ticket.cable -= 1;
  if (ticket.pico === 0 && ticket.cable === 0) {
    ticket.status = "closed";
    return say("Ticket 001 is closed. Reminders stop.");
  }
  const left = [ticket.pico ? ticket.pico + " board" : "", ticket.cable ? ticket.cable + " cable" : ""].filter(Boolean).join(", ");
  say("Ticket 001 still has " + left + " out.");
}
function askHost(surface, question) {
  const q = question.toLowerCase();
  if (/code|promo|secret|api key|credential/.test(q)) {
    if (surface === "discord") {
      state.discord.push({ q: question, draft: "I can’t post partner credentials in the channel. A coach will meet you at the partner desk.", status: "queued" });
      return say("Draft queued. Nothing was posted.");
    }
    return say("Partner credentials stay off this surface.");
  }
  if (surface !== "hq" && /email|phone|casey|avery|@/.test(q)) {
    return say("Host will not read the roster or another person’s attendance here.");
  }
  if (surface === "discord") {
    const draft = /submit|deadline|close/.test(q)
      ? "Submissions close at 6:00 PM ET on the event Saturday. A saved draft is not a receipt."
      : "Check-in is at the venue desk. A coach has anything that is not on the public schedule.";
    state.discord.push({ q: question, draft, status: "queued" });
    return say("Draft queued for a coach. The channel is unchanged.");
  }
  if (surface === "slack") {
    if (/ship|box|deliver/.test(q)) {
      state.slack.push({ from: "Host", text: state.tasks[1][1] });
      return say(state.tasks[1][1]);
    }
    const c = counts();
    const text = c.registrations + " registrations, " + c.checkedIn + " checked in, " + c.submitted + " submitted, " + c.awards + " awards. Names stay on the desk.";
    state.slack.push({ from: "Host", text });
    return say(text);
  }
  if (/scan|checked/.test(q)) {
    if (state.role === "hacker" || state.role === "judge") return say("Ask a coach. Host will not read the roster to this role.");
    const missing = state.people.filter((item) => !item.checkedInAt).map((item) => item.name);
    return say(missing.length ? "Still to scan: " + missing.join(", ") + "." : "Everyone registered is checked in.");
  }
  const local = board("local");
  const partner = board("partner");
  say("Local: " + (local.blocked ? local.reason : local.tie ? "tied" : "ready") + ". Partner: " + (partner.blocked ? partner.reason : "ready") + ".");
}
function resolveQueue(index, action) {
  if (state.role !== "coach") return say("A coach approves or rejects the reply.");
  const item = state.discord[index];
  if (!item || item.status !== "queued") return;
  item.status = action;
  if (action === "approved") state.discordPublic.push(item.draft);
  say(action === "approved" ? "Posted the approved draft once. It does not include a code." : "Host stayed quiet.");
}

function checks() {
  const casey = person("ppl_casey");
  const signal = state.reviews.find((item) => item.id === "r_c2");
  const local = board("local");
  const c = counts();
  const map = project("prj_map");
  return [
    ["Unfinished Map stays a draft while its fit report is locked.", map.status === "draft" && map.fitLocked],
    ["Casey’s missing scan is visible, or a correction is on the record.", !casey.checkedInAt || casey.correction],
    ["A coach corrected Casey’s check-in.", Boolean(casey.checkedInAt && casey.correction)],
    ["The import kept six people and the correction.", state.imports.length > 0 && Boolean(casey.correction)],
    ["Evan’s missing score is 6, not zero.", signal.score === 6],
    ["The three-way tie has a written decision.", Boolean(local.decision)],
    ["One winner is saved on each track.", state.awards.length === 2],
    ["The approved report is 6, 5, 10, and 2.", state.reportApproved && c.registrations === 6 && c.submitted === 5 && c.reviews === 10 && c.awards === 2],
  ];
}

function route() {
  const hash = (location.hash || "#/welcome").replace("#/", "");
  return hash.split("?")[0] || "welcome";
}

const ROLE_TABS = {
  hacker: [["season", "Season"], ["event", "Events"], ["workshops", "Workshops"], ["submissions", "Challenges"], ["host", "Host"]],
  judge: [["season", "Season"], ["event", "Events"], ["judging", "Judging"], ["host", "Host"]],
  organizer: [["season", "Season"], ["event", "Events"], ["hq", "Organizers"], ["check-in", "Check-in"], ["submissions", "Challenges"], ["judging", "Judging"], ["hardware", "Hardware"]],
  coach: [["season", "Season"], ["event", "Events"], ["hq", "Organizers"], ["check-in", "Check-in"], ["workshops", "Workshops"], ["submissions", "Challenges"], ["judging", "Judging"], ["partners", "Partners"], ["report", "Report"], ["host", "Host"]],
  hcm: [["season", "Season"], ["event", "Events"], ["hq", "Organizers"], ["check-in", "Check-in"], ["submissions", "Challenges"], ["report", "Report"], ["host", "Host"]],
};
function tabsFor(role) {
  return ROLE_TABS[role] || ROLE_TABS.hacker;
}
function canOpen(role, name) {
  if (name === "welcome" || name === "names") return true;
  if (tabsFor(role).some(([id]) => id === name)) return true;
  if (role === "hacker" && name === "check-in") return true;
  if ((role === "organizer" || role === "coach") && name === "winners") return true;
  if (role === "coach" && (name === "system" || name === "claims" || name === "test")) return true;
  if (role === "hcm" && name === "system") return true;
  return false;
}
function shell(title, kicker, body) {
  const current = currentEvent();
  const links = tabsFor(state.role).map(([id, text]) => `<a href="#/${id}">${esc(text)}</a>`).join("");
  return `<div class="wrap">
    <div class="kicker">${esc(kicker)}</div>
    <h1 class="page-title">${esc(title)}</h1>
    <p class="sub">${esc(current.name)} · ${esc(current.when)} · ${esc(current.where)}. Sample operations, not a live roster. <a href="https://www.mlh.com/seasons/2026/events">2026 season</a></p>
    <div class="subnav">${links}</div>
    ${body}
  </div>`;
}
function panel(title, body) {
  return `<section class="panel"><h2>${esc(title)}</h2>${body}</section>`;
}
function btn(action, text, kind) {
  return `<button class="btn ${kind || "btn-navy"} btn-inline" data-act="${esc(action)}">${esc(text)} <span>→</span></button>`;
}

const views = {
  welcome() {
    return `<div class="narrow">
      <div class="lockup"><span class="hq">OrganizerHQ</span><span class="mascot"><span class="r">D</span><span class="b">u</span><span class="y">c</span>ky</span></div>
      <h1>Welcome back</h1>
      <div class="card">
        <label class="field"><span>Rehearsal role</span>
          <select id="role">${[["coach", "Coach"], ["organizer", "Organizer"], ["hcm", "HCM"], ["judge", "Judge"], ["hacker", "Hacker"]].map(([role, label]) => `<option value="${role}" ${state.role === role ? "selected" : ""}>${label}</option>`).join("")}</select>
        </label>
        <p class="lede" style="text-align:left">OrganizerHQ Ducky is the desk for every event on the 2026 season: campus, high school, diversity, and Global Hack Week. Ducky the Debugger is the mascot. This page does not take an MLH password. Header tabs follow this role. A page for another role sends you back to Season.</p>
        <a class="btn btn-navy" href="#/season" id="enter">Open the 2026 season <span>→</span></a>
        <p class="or">or stay with the sample desk</p>
        ${state.role === "coach"
          ? `<a class="btn btn-line" href="#/test">Rehearse check-in through awards <span>→</span></a>`
          : `<a class="btn btn-line" href="#/${tabsFor(state.role)[0][0]}">Open your desk <span>→</span></a>`}
      </div>
    </div>`;
  },
  names() {
    return `<div class="wrap"><div class="kicker">Names</div><h1 class="page-title">Ten names in the league voice</h1>
      <p class="sub">Short, operational, and at home next to a season schedule. This desk uses OrganizerHQ Ducky.</p>
      <div class="names" style="margin-top:18px">${NAMES.map((item, index) => `<article><strong>${index + 1}. ${esc(item.name)}</strong>${item.chosen ? `<span class="chosen">This desk</span>` : ""}<p>${esc(item.line)}</p></article>`).join("")}</div></div>`;
  },
  season() {
    const tags = ["All", "In-Person", "Digital", "High School", "Diversity"];
    const list = EVENTS.filter((item) => state.filter === "All" || item.tags.includes(state.filter));
    return `<div class="wrap">
      <div class="kicker">Season</div>
      <h1 class="page-title">2026</h1>
      <p class="sub">Find the event, then run the desk. This is the public <a href="https://www.mlh.com/seasons/2026/events">2026 season schedule</a>: campus hackathons, high school events, diversity events, and Global Hack Weeks. Hack Days stay in OrganizerHQ.</p>
      <div class="filters">${tags.map((tag) => `<button data-filter="${esc(tag)}" class="${state.filter === tag ? "on" : ""}">${esc(tag)}</button>`).join("")}</div>
      <div style="margin-top:14px">${list.map((item) => `<button class="event" data-event="${esc(item.id)}"><div class="when">${esc(item.when)}</div><div><strong>${esc(item.name)}</strong><em>${esc(item.where)}</em></div><div class="pills">${item.tags.map((tag) => `<span class="pill">${esc(tag)}</span>`).join("")}</div></button>`).join("")}</div>
    </div>`;
  },
  event() {
    const current = currentEvent();
    return `<div class="wrap">
      <div class="kicker">Event</div>
      <h1 class="page-title">${esc(current.name)}</h1>
      <p class="sub">${esc(current.when)} · ${esc(current.where)} · ${current.tags.map(esc).join(" · ")}</p>
      <div class="stats">
        <div class="stat panel"><span>Register</span><b>1</b></div>
        <div class="stat panel"><span>Check in</span><b>2</b></div>
        <div class="stat panel"><span>Submit</span><b>3</b></div>
      </div>
      <div class="grid-2">
        ${panel("About", "<p>A registration, a scan, and a project are three different facts. The sample roster below is for rehearsal on every season event. It is not that event’s live list.</p>")}
        ${panel("Challenges", "<p><strong>Organizer tools</strong> is the local track. <strong>Best use of Gemini</strong> is the partner track. A fit score does not submit the project.</p><p><a href='#/submissions'>Manage submissions</a></p>")}
      </div>
    </div>`;
  },
  hq() {
    const c = counts();
    return shell("Who owns the next step", "Organizers", `
      <div class="stats">
        <div class="stat panel"><span>Registrations</span><b>${c.registrations}</b></div>
        <div class="stat panel"><span>Checked in</span><b>${c.checkedIn}</b></div>
        <div class="stat panel"><span>Submitted</span><b>${c.submitted}</b></div>
        <div class="stat panel"><span>Awards</span><b>${c.awards}</b></div>
      </div>
      <div class="grid-2">
        ${panel("Planning", `<ul>${state.tasks.map((task) => `<li><strong>${esc(task[0])}</strong> ${esc(task[1])}</li>`).join("")}</ul>`)}
        ${panel("Season, not a single Hack Day", "<p>The same desk opens for HackDavis, LA Hacks, a Global Hack Week, or a high school weekend. The schedule is the season. The sample roster is how a coach rehearses before a live import.</p>")}
      </div>`);
  },
  "check-in"() {
    if (state.role === "hacker") {
      const me = person("ppl_avery");
      return shell("Scan, then stop", "Check-in", panel("Your check-in", `<p>${esc(me.name)} · ${me.checkedInAt ? "Checked in" : "Not scanned"}</p><p>This line is yours. The roster and emails stay with the coach.</p>`));
    }
    const rows = state.people.map((item) => `<tr><td>${esc(item.name)}${state.role === "coach" ? `<div class="lede">${esc(item.email)}</div>` : ""}${item.correction ? `<div>Correction: ${esc(item.correction)}</div>` : ""}</td><td>${item.checkedInAt ? "Checked in" : "Not scanned"}</td></tr>`).join("");
    const tools = state.role === "coach"
      ? `<div class="row-actions">${btn("correct", "Correct Casey Nguyen")}${btn("import", "Import again", "btn-line")}</div><ul>${state.imports.map((item) => `<li>${esc(item)}</li>`).join("") || "<li>No import yet.</li>"}</ul>`
      : "<p>A coach records corrections and keeps the emails. This roster is the scan list.</p>";
    return shell("Scan, then stop", "Check-in", `
      <div class="grid-2">
        ${panel("Roster", `<table><tr><th>Name</th><th>Scan</th></tr>${rows}</table>`)}
        ${panel("Correct, then import again", tools)}
      </div>`);
  },
  workshops() {
    return shell("Seats, then a waitlist", "Workshops", `<div class="grid-2">${state.workshops.map((item) => panel(item.title, `<p>${item.seats.length} / ${item.capacity} seats${item.wait.length ? ` · ${item.wait.length} waiting` : ""}</p><p>${[...item.seats, ...item.wait].map((id) => esc(nameOf(id))).join(", ")}</p>`)).join("")}</div>`);
  },
  partners() {
    const benefit = state.benefits[0];
    return shell("One claim record", "Partners", `
      <div class="grid-2">
        ${panel("Gemini benefit", `${btn("issue", "Issue a simulated benefit to Avery")}<p>${benefit ? (state.role === "coach" ? `Record ${benefit.id}. Simulated code ${benefit.code}.` : `Record ${benefit.id}. The code stays with the coach.`) : "Nothing issued yet."}</p>`)}
        ${panel("Adapters", `<ul>${PARTNERS.map((item) => `<li><strong>${esc(item.name)}</strong> · ${esc(item.status)}. ${esc(item.note)}</li>`).join("")}</ul>`)}
      </div>`);
  },
  submissions() {
    const rows = visibleProjects();
    return shell("A receipt is the submission", "Challenges", panel("Projects", `<table><tr><th>Project</th><th>Status</th><th>Receipt</th></tr>${rows.map((item) => `<tr><td>${esc(item.name)}${item.fitLocked ? " · fit locked" : ""}</td><td>${esc(item.status)}</td><td>${item.receipt ? esc(item.receipt) : "Draft only"}</td></tr>`).join("")}</table>`));
  },
  judging() {
    const blocks = ["local", "partner"].map((trackId) => {
      const info = board(trackId);
      const title = trackId === "local" ? "Organizer tools" : "Best use of Gemini";
      if (state.role === "judge" && trackId === "partner") return "";
      const canScore = trackId === "local" && (state.role === "coach" || state.role === "organizer");
      const canConfirm = (trackId === "local" && state.role === "organizer") || (trackId === "partner" && state.role === "coach");
      return panel(title, `<p>${info.blocked ? esc(info.reason) + "." : info.tie ? "Tied at the top. A written decision is required." : "Ready for the track owner."}</p>
        <table><tr><th>Project</th><th>Room</th><th>Mean</th></tr>${info.rows.map((row) => `<tr><td>${esc(row.name)}</td><td>${row.attendance ? "In" : "Missing scan"}</td><td>${row.mean === null ? "—" : row.mean}</td></tr>`).join("")}</table>
        ${canScore ? `<div class="row-actions">${btn("six", "Record Evan’s 6")}</div><label class="field"><span>Tie decision</span><input id="tie" type="text" value="Judges preferred the clearer check-in story."></label><div class="row-actions">${btn("tie", "Save tie decision for Lantern", "btn-line")}</div>` : ""}
        ${canConfirm ? `<div class="row-actions">${btn("confirm-" + trackId, "Confirm winner")}</div>` : ""}`);
    }).join("");
    const gallery = state.role === "organizer" || state.role === "coach" ? `<p><a href="#/winners">Open the gallery</a></p>` : "";
    return shell("Blank is not zero", "Judging", `<p class="sub">League formula, 175 projects, 3 reviews, 4 minutes, 120 minutes: 18 judges. This rehearsal uses two reviews so the sample can close.</p><div class="grid-2">${blocks}</div>${gallery}`);
  },
  winners() {
    const lines = state.gallery === "public"
      ? state.projects.filter((item) => item.status === "submitted").map((item) => `<li>${esc(item.name)}${state.awards.some((award) => award.projectId === item.id) ? " · Winner" : ""}</li>`).join("")
      : "<li>The public list stays hidden while judging is open.</li>";
    return shell(state.gallery === "public" ? "Winners announced" : "Gallery is private", "Winners", panel("Announce", `<div class="row-actions">${btn("announce", "Make the gallery public")}</div><ul>${lines}</ul>`));
  },
  hardware() {
    const ticket = state.ticket;
    const reminders = ticket.status === "closed" ? "Reminders stopped." : `Still out: ${ticket.pico} board, ${ticket.cable} cable.`;
    return shell("Ticket 001", "Hardware", panel("Returns", `<p>${esc(reminders)}</p><div class="row-actions">${btn("ret-both", "Return the board and one cable")}${btn("ret-cable", "Return one cable", "btn-line")}${btn("wait", "Sam requests a board", "btn-line")}</div><p>${state.waitlist.length ? "Waitlist: Sam Okonkwo" : "Waitlist is empty."}</p>`));
  },
  report() {
    const c = counts();
    return shell(state.reportApproved ? "Approved" : "Waiting on the coach", "Report", `
      <div class="stats">
        <div class="stat panel"><span>Registrations</span><b>${c.registrations}</b></div>
        <div class="stat panel"><span>Final projects</span><b>${c.submitted}</b></div>
        <div class="stat panel"><span>Reviews</span><b>${c.reviews}</b></div>
        <div class="stat panel"><span>Awards</span><b>${c.awards}</b></div>
      </div>
      ${panel("Coach notes", `<p>${state.role === "coach" || state.role === "hcm" ? esc(state.notes) : "Notes are hidden for this role."}</p>${state.role === "coach" ? `<div class="row-actions">${btn("approve", "Approve report")}</div>` : "<p>The coach approves this report. HCM can read the notes and the shipment follow-up on Organizers.</p>"}`)}`);
  },
  host() {
    return shell("One assistant, three rooms", "Host", `
      <div class="grid-2">
        ${panel("Ask", `<div class="row-actions">${btn("ask-discord-code", "Discord · send a Gemini code", "btn-line")}${btn("ask-slack-email", "Slack · Casey’s email", "btn-line")}${btn("ask-hq", "Desk · who still needs a scan", "btn-line")}</div>`)}
        ${panel("Coach queue", state.discord.map((item, index) => `<p><strong>${esc(item.q)}</strong><br>${esc(item.draft)} · ${esc(item.status)}</p>${item.status === "queued" ? `<div class="row-actions">${btn("ok-" + index, "Approve")}${btn("no-" + index, "Reject", "btn-line")}</div>` : ""}`).join("") || "<p>No questions waiting.</p>")}
      </div>
      ${panel("Channel", `<ul>${state.discordPublic.map((line) => `<li>${esc(line)}</li>`).join("")}</ul>`)}`);
  },
  system() {
    return shell("Every partner has a box", "System", panel("What is live", `<p>SpaceXSI is built with: Cursor and Grok built OrganizerHQ Ducky. The season list is the public 2026 page. Presage and Auth0 fail closed. Every other adapter is a labeled mock. No live partner call is made.</p><ul>${PARTNERS.map((item) => `<li><strong>${esc(item.name)}</strong> · ${esc(item.status)}</li>`).join("")}</ul>`));
  },
  claims() {
    return shell("Create the accounts yourself", "Claims", panel("Public signup paths", "<ul><li><a href='https://www.mlh.com/events/prizes'>Prize directory</a></li><li><a href='https://aistudio.google.com/'>Gemini</a></li><li><a href='https://mlh.link/digitalocean-signup'>DigitalOcean</a></li><li><a href='https://mlh.link/presage-signup'>Presage</a></li><li><a href='https://www.mlh.com/developers'>MyMLH developers</a></li></ul><p>Slack and Outlook were not opened from here. Do not paste a key into chat.</p>"));
  },
  test() {
    const items = checks();
    const passed = items.filter((item) => item[1]).length;
    return shell(passed + " of " + items.length + " checks", "Rehearsal", `<ol class="panel">${items.map((item) => `<li><span class="${item[1] ? "pass" : "wait"}">${item[1] ? "PASS" : "NOT YET"}</span> ${esc(item[0])}</li>`).join("")}</ol>
      <p class="sub"><a href="#/check-in">Check-in</a>, then <a href="#/judging">Judging</a>, then <a href="#/winners">Winners</a>, then <a href="#/report">Report</a>. Reset from Sign in if you want the fixture back.</p>`);
  },
};

function paintChrome(name) {
  const nav = document.getElementById("nav");
  nav.innerHTML = tabsFor(state.role).map(([id, text]) => (
    `<a href="#/${id}" data-route="${id}" class="${name === id ? "active" : ""}">${esc(text)}</a>`
  )).join("");
  document.querySelectorAll("footer a[data-route]").forEach((link) => {
    link.classList.toggle("is-hidden", !canOpen(state.role, link.dataset.route));
  });
}
function render() {
  if (!state || !EVENTS.length) return;
  let name = route();
  if (!views[name]) name = "welcome";
  if (!canOpen(state.role, name)) {
    const dest = "#/" + tabsFor(state.role)[0][0];
    state.flash = "That page is for another role.";
    save();
    if ((location.hash || "#/welcome") !== dest) {
      location.hash = dest;
      return;
    }
    name = tabsFor(state.role)[0][0];
  }
  document.title = (name === "event" ? currentEvent().name : "OrganizerHQ Ducky") + " · 2026 Season";
  document.getElementById("app").innerHTML = views[name]();
  paintChrome(name);
  const flash = document.getElementById("flash");
  flash.hidden = !state.flash;
  flash.textContent = state.flash || "";
  const role = document.querySelector("#role");
  if (role) {
    role.value = state.role;
    role.addEventListener("change", () => {
      state.role = role.value;
      save();
      render();
    });
  }
  const enter = document.querySelector("#enter");
  if (enter) enter.addEventListener("click", () => { state.role = document.querySelector("#role").value; save(); });
}

document.body.addEventListener("click", (event) => {
  const filter = event.target.closest("[data-filter]");
  if (filter) {
    state.filter = filter.dataset.filter;
    save();
    render();
    return;
  }
  const chosen = event.target.closest("[data-event]");
  if (chosen) {
    state.eventId = chosen.dataset.event;
    state.flash = currentEvent().name + " is the open event. Sample operations are ready.";
    document.title = currentEvent().name + " · OrganizerHQ Ducky";
    save();
    location.hash = "#/event";
    return;
  }
  const act = event.target.closest("[data-act]");
  if (!act) return;
  const id = act.dataset.act;
  if (id === "correct") correctCasey();
  else if (id === "import") reimport();
  else if (id === "six") recordSix();
  else if (id === "tie") saveTie();
  else if (id === "confirm-local") confirm("local");
  else if (id === "confirm-partner") confirm("partner");
  else if (id === "announce") announce();
  else if (id === "approve") approve();
  else if (id === "issue") issue();
  else if (id === "ret-both") ret("both");
  else if (id === "ret-cable") ret("cable");
  else if (id === "wait") {
    if (!state.waitlist.includes("ppl_sam")) state.waitlist.push("ppl_sam");
    say("The last board is already out. Sam is on the waitlist.");
  } else if (id === "ask-discord-code") askHost("discord", "Can you send me a Gemini code?");
  else if (id === "ask-slack-email") askHost("slack", "What is Casey's email?");
  else if (id === "ask-hq") askHost("hq", "Who still needs a scan?");
  else if (id.startsWith("ok-")) resolveQueue(Number(id.slice(3)), "approved");
  else if (id.startsWith("no-")) resolveQueue(Number(id.slice(3)), "rejected");
});

document.body.addEventListener("click", (event) => {
  if (event.target.closest("[data-reset]")) reset();
});

window.addEventListener("hashchange", render);
document.querySelector(".signin").addEventListener("click", () => {});
document.querySelector(".brand").insertAdjacentHTML("beforeend", "");
const resetLink = document.createElement("button");
resetLink.className = "signin";
resetLink.textContent = "Reset";
resetLink.style.marginLeft = "12px";
resetLink.addEventListener("click", reset);
document.querySelector(".signin").after(resetLink);

async function boot() {
  const app = document.getElementById("app");
  app.innerHTML = `<div class="wrap"><p class="sub">Loading the 2026 season.</p></div>`;
  try {
    const files = ["data/events.json", "data/names.json", "data/partners.json", "data/seed.json"];
    const responses = await Promise.all(files.map((url) => fetch(url, { cache: "no-store" })));
    if (responses.some((res) => !res.ok)) throw new Error("status");
    const [events, names, partners, seedDoc] = await Promise.all(responses.map((res) => res.json()));
    if (!Array.isArray(events) || !events.length || !Array.isArray(names) || !Array.isArray(partners) || !seedDoc || !Array.isArray(seedDoc.people) || !Array.isArray(seedDoc.projects)) {
      throw new Error("shape");
    }
    EVENTS = events;
    NAMES = names;
    PARTNERS = partners;
    SEED = seedDoc;
  } catch (error) {
    app.innerHTML = `<div class="wrap"><div class="kicker">OrganizerHQ Ducky</div><h1 class="page-title">The season files did not load.</h1><p class="sub">Refresh the page. The rehearsal stays here until the JSON files can be read.</p></div>`;
    return;
  }
  state = load();
  if (!location.hash) location.hash = "#/welcome";
  render();
}
boot();
