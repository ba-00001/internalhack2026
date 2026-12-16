/* Run: node --test tests/store.test.js */
const test = require("node:test"), assert = require("node:assert"), D = require("../js/store.js");
const at = (n) => D.runTo(n), idx = (t) => D.STEPS.findIndex((x) => x.title === t), after = (t) => at(idx(t) + 1);

test("the walkthrough runs start to finish and every step is needed", () => {
  const s = D.seed();
  D.STEPS.forEach((x) => { assert.equal(x.done(s), false, x.title + " was already done"); x.run(s); assert.equal(x.done(s), true, x.title); });
  assert.deepEqual(D.blockers(s), []);
});
test("only an organizer checks people in, once", () => {
  const s = after("Maya registers");
  for (const r of ["hacker", "coach", "hcm", "judge"]) assert.equal(D.checkIn(s, r, "h01").ok, false);
  assert.equal(D.checkIn(s, "organizer", "h01").ok, true);
  const n = D.counts(s).checkedIn; assert.equal(D.checkIn(s, "organizer", "h01").ok, false); assert.equal(D.counts(s).checkedIn, n);
});
test("drafts never reach judging", () => {
  const s = after("Seat teams and send judges out");
  assert.equal(D.project(s, "p13").table, null); assert.ok(s.sets.every((x) => !x.tables.includes("p13")));
});
test("rooms stay within limits and needs are met", () => {
  const s = after("Seat teams and send judges out");
  s.rooms.forEach((r) => { const p = s.projects.filter((x) => x.room === r.id); assert.ok(p.length <= r.tables); assert.ok(p.reduce((a, x) => a + x.team.length, 0) <= r.people); p.forEach((x) => { if (x.power) assert.ok(r.power); if (x.access) assert.ok(r.access); }); });
  const t = s.projects.filter((p) => p.table).map((p) => p.table); assert.equal(new Set(t).size, t.length);
});
test("teams that do not fit are reported, not squeezed in", () => {
  const s = after("Clear the two problems"); s.rooms = [{ id: "r1", name: "Closet", tables: 2, people: 5, power: true, access: true }];
  assert.equal(D.publishTables(s).ok, false); assert.ok(s.unplaced.length >= 10); assert.equal(s.tablesPublished, false);
});
test("judges never repeat a table or see a conflict, and everyone gets three visits", () => {
  const s = after("Judge a set of tables");
  s.judges.forEach((j) => { const all = s.sets.filter((x) => x.judgeId === j.id).flatMap((x) => x.tables); assert.equal(new Set(all).size, all.length); assert.ok(!all.some((p) => j.conflicts.includes(p))); });
  D.accepted(s).forEach((p) => assert.ok(D.visits(s, p.id) >= 3));
});
test("3, 2, 1 points divided by visits", () => {
  const s = after("Judge a set of tables");
  D.results(s, "c_overall").rows.forEach((r) => {
    const sets = s.sets.filter((x) => x.tables.includes(r.id)), pts = sets.reduce((a, x) => a + (x.top.includes(r.id) ? 3 - x.top.indexOf(r.id) : 0), 0);
    assert.equal(r.norm, pts / sets.length);
  });
});
test("an absent team is not a zero", () => {
  const s = after("Seat teams and send judges out"), x = s.sets[0], pid = x.tables[0];
  assert.equal(D.dropTable(s, x.id, pid, "absent").ok, true); assert.equal(D.visits(s, pid), 0); D.simJudges(s); assert.ok(D.visits(s, pid) >= 1);
});
test("a tie needs a written reason, and coaches own MLH prizes", () => {
  const s = after("The coach picks MLH prizes"), r = D.results(s, "c_overall"); assert.equal(r.tie, true);
  assert.equal(D.pick(s, "organizer", "c_overall", r.leaders[0], { checks: 4 }).ok, false);
  assert.equal(D.pick(s, "organizer", "c_overall", r.leaders[0], { checks: 4, reason: "The live demo was clearer." }).ok, true);
  assert.equal(D.pick(after("Judge a set of tables"), "organizer", "c_gemini", "p09", { checks: 4, reason: "Uses the API very well." }).ok, false);
});
test("nothing private reaches the public API", () => {
  const before = D.api(after("The coach picks MLH prizes")); assert.ok(before.winners.error && before.projects.error);
  const s = at(D.STEPS.length), text = JSON.stringify(D.api(s)); s.people.forEach((p) => { assert.ok(!text.includes(p.name)); assert.ok(!text.includes(p.email)); });
  assert.ok(D.api(D.seed()).event.error);
});
test("hardware never goes below zero", () => {
  const s = after("Check hackers in at the venue"); const g = "g_jbl"; D.requestGear(s, "h01", g, 2); D.requestGear(s, "h02", g, 1); const [a, b] = s.loans;
  assert.equal(D.handOut(s, "coach", a.id).ok, true); assert.equal(D.handOut(s, "coach", b.id).ok, false); assert.equal(D.gearLeft(s, g), 0); assert.equal(D.giveBack(s, "coach", a.id, 3).ok, false);
});
test("one partner code per person", () => {
  const s = after("Check hackers in at the venue"); D.sendCode(s, "h01", "c_gemini"); D.sendCode(s, "h01", "c_gemini"); assert.equal(s.codes.length, 1);
});
test("judges needed follows MLH's formula", () => { assert.equal(D.judgesNeeded(175, 3, 4, 120), 18); assert.equal(D.judgesNeeded(12, 3, 4, 240), 3); });

const seated = () => after("Seat teams and send judges out"), judged = () => after("Judge a set of tables");
const fits = (s) => s.rooms.forEach((r) => { const p = s.projects.filter((x) => x.room === r.id); assert.ok(p.length <= r.tables, r.name); assert.ok(p.reduce((a, x) => a + x.team.length, 0) <= r.people, r.name); });
test("changing rooms after seating keeps the map right, and locks once a judge turns in a set", () => {
  const s = seated(), big = s.rooms.slice().sort((a, b) => b.tables - a.tables)[0];
  assert.equal(D.saveRoom(s, { name: "Gym", tables: 10, people: 60, power: true, access: true }).ok, true); fits(s);
  D.accepted(s).forEach((p) => assert.ok(D.room(s, p.room) && p.table));
  const before = JSON.stringify(s.rooms); assert.equal(D.saveRoom(s, Object.assign({}, big, { tables: 1, people: 2 })).ok && D.accepted(s).some((p) => !p.table), false); fits(s);
  const j = judged(), rooms = JSON.stringify(j.rooms); assert.equal(D.saveRoom(j, Object.assign({}, j.rooms[0], { tables: 1 })).ok, false); assert.equal(JSON.stringify(j.rooms), rooms); assert.ok(before);
});
test("a project accepted after seating gets its own table or is refused", () => {
  const s = after("Submit the project"), c = s.people.find((p) => p.name === "Casey Lin"); D.checkIn(s, "organizer", c.id); D.askFix(s, "p05", "Please add a demo link."); D.acceptReady(s); assert.equal(D.publishTables(s).ok, true);
  D.simFix(s, "p05"); const r = D.accept(s, "p05"), p = D.project(s, "p05"); assert.equal(Boolean(p.table), r.ok); if (!r.ok) assert.notEqual(p.status, "accepted");
  const t = D.accepted(s).map((x) => x.table); assert.ok(t.every(Boolean)); assert.equal(new Set(t).size, t.length); fits(s);
});
test("winners wait for judges who are out, and scores freeze after that", () => {
  const s = judged(), j = s.judges.find((x) => x.on); s.sets.push({ id: "late", judgeId: j.id, tables: D.accepted(s).slice(0, 3).map((p) => p.id), status: "out", top: [], scores: {}, notes: {} });
  assert.equal(D.results(s, "c_overall").ready, false);
  const a = at(D.STEPS.length - 1); assert.equal(a.event.announced, true); const x = { id: "late", judgeId: j.id, tables: D.accepted(a).slice(0, 3).map((p) => p.id), status: "out", top: [], scores: {}, notes: {} }; a.sets.push(x);
  const was = JSON.stringify(D.results(a, "c_overall").rows.map((r) => r.norm)); assert.equal(D.turnIn(a, "late", x.tables.slice(0, 2)).ok, false); assert.equal(JSON.stringify(D.results(a, "c_overall").rows.map((r) => r.norm)), was);
});
test("a judge who knows a team cannot rank its category", () => {
  const s = seated(), cat = s.challenges.find((c) => c.by === "local" && c.id !== "c_overall"), entry = D.accepted(s).find((p) => p.tracks.includes(cat.id)), j = D.judge(s, cat.judgeId);
  j.conflicts.push(entry.id); assert.equal(D.canJudgeCat(s, cat.id, j), false); assert.equal(D.catPick(s, cat.id, j.id, [entry.id]).ok, false); assert.equal(D.setCatJudge(s, cat.id, j.id).ok, false);
});
test("a judge taken off the list no longer ranks a category", () => {
  const s = seated(), cat = s.challenges.find((c) => c.by === "local" && c.id !== "c_overall"), id = cat.judgeId; D.toggleJudge(s, id); assert.notEqual(cat.judgeId, id); D.simJudges(s);
  if (s.catPicks[cat.id]) assert.notEqual(s.catPicks[cat.id].judgeId, id);
});
test("a set of one team never scores, and last place in a set earns nothing", () => {
  const s = seated(), x = s.sets[0], id = x.id; for (const pid of x.tables.slice(0, 4)) if (s.sets.some((y) => y.id === id)) D.dropTable(s, id, pid, "absent");
  s.sets.forEach((y) => { assert.ok(y.tables.length >= 2); assert.ok(D.wantTop(s, y) < y.tables.length); });
});
test("teams move to another room when that makes everyone fit", () => {
  const s = after("Clear the two problems"), power = s.projects.filter((p) => p.status === "accepted" && p.power).length;
  s.rooms = [{ id: "a", name: "Power", tables: power, people: 60, power: true, access: true }, { id: "b", name: "Plain", tables: 20, people: 80, power: false, access: true }];
  assert.equal(D.publishTables(s).ok, true); fits(s); D.accepted(s).forEach((p) => { if (p.power) assert.equal(p.room, "a"); });
});
test("a schedule added before the rooms gets its rooms later", () => {
  const s = after("Approve the event"); D.useSchedule(s); assert.ok(s.sessions.every((x) => !x.roomId)); D.useRooms(s); assert.ok(s.sessions.filter((x) => x.want).every((x) => x.roomId));
});
test("fewer seats moves people to the waitlist", () => {
  const s = after("Check hackers in at the venue"), x = s.sessions.find((y) => y.capacity); x.signups = s.people.slice(0, 10).map((p) => p.id); x.wait = []; x.capacity = 10;
  assert.equal(D.saveSession(s, Object.assign({}, x, { start: D.hhmm ? x.start : x.start, capacity: 0 })).ok, false);
  const r = D.saveSession(s, Object.assign({}, x, { capacity: 5 })); if (r.ok) { const y = s.sessions.find((z) => z.id === x.id); assert.equal(y.signups.length, 5); assert.equal(y.wait.length, 5); } else assert.fail(r.msg);
});
test("hardware needs a checked-in hacker, and attendance is final after the report", () => {
  const s = after("Borrow hardware and ask for help"); D.undoCheckIn(s, "organizer", "h01"); assert.equal(D.handOut(s, "coach", s.loans.find((l) => l.personId === "h01").id).ok, false);
  const e = at(D.STEPS.length), n = D.counts(e).checkedIn; assert.equal(D.undoCheckIn(e, "organizer", "h01").ok, false); assert.equal(D.counts(e).checkedIn, n);
});
test("the application catches a bad email and an end before the start", () => {
  const s = D.seed(); D.copyLast(s); s.app.data.email = "notanemail"; assert.equal(D.sendApp(s).ok, false); const z = D.seed(); D.copyLast(z); z.app.data.end = z.app.data.start; assert.equal(D.sendApp(z).ok, false);
});
test("only the HCM changes partner prizes, before the page is public", () => {
  const s = after("Approve the event"); assert.equal(D.setPartner(s, "organizer", "c_mongo", true).ok, false); assert.equal(D.setPartner(s, "hcm", "c_mongo", true).ok, true); assert.ok(D.challenge(s, "c_mongo"));
  D.useRooms(s); D.useSchedule(s); assert.equal(D.publish(s).ok, true); assert.equal(D.setPartner(s, "hcm", "c_vultr", true).ok, false);
});
test("a prize nobody entered does not block the winners", () => {
  const s = after("Approve the event"); D.setPartner(s, "hcm", "c_vultr", true); for (let i = 4; i < D.STEPS.length; i += 1) D.STEPS[i].run(s); assert.equal(s.event.announced, true);
});

test("access matrix: every row covers every role with e, r or -", () => {
  for (const row of D.ACCESS) { assert.equal(row.length, D.ACCESS_ROLES.length + 2, row[0]); row.slice(1, -1).forEach((v) => assert.ok(["e", "r", "-"].includes(v), row[0])); }
  assert.equal(D.access("Season and all events", "staff"), "e");
  assert.equal(D.access("Season and all events", "organizer"), "-");
  assert.equal(D.access("Event application", "hacker"), "-");
  assert.equal(D.access("Judging visits and scores", "judge"), "e");
  assert.equal(D.access("Nope", "judge"), "-");
});

test("Ducky has questions for every role, and every one gets a real answer", () => {
  for (const at of [0, 8, 16]) {
    const s = D.runTo(at);
    for (const role of D.ACCESS_ROLES) {
      assert.ok(D.QUESTIONS[role].length >= 3, role);
      for (const q of D.QUESTIONS[role]) { const a = D.ask(s, role, q); assert.ok(a && !/^Try:|^I can tell you about/.test(a), role + ": " + q + " => " + a); assert.ok(!/null|undefined/.test(a), a); }
    }
  }
});

test("Ducky never shares codes or contact details with a visitor", () => {
  const s = D.runTo(8);
  assert.match(D.ask(s, "visitor", "what is the organizer's email?"), /don't share/);
});

test("DevRelay drafts appear only after submit, and approving posts nothing", () => {
  assert.strictEqual(D.devrelayDrafts(D.seed(), D.HERO_PROJECT).length, 0);
  const s = D.runTo(D.STEPS.length), ds = D.devrelayDrafts(s, D.HERO_PROJECT);
  assert.deepStrictEqual(ds.map((d) => d.kind), ["x", "linkedin", "changelog", "readme"]);
  ds.forEach((d) => assert.doesNotMatch(d.text, /undefined|null|NaN/));
  assert.match(D.approveDraft(s, D.HERO_PROJECT, "x").msg, /Nothing was posted/);
  assert.strictEqual(D.approveDraft(s, D.HERO_PROJECT, "x").ok, false);
  assert.strictEqual(D.approveDraft(D.seed(), D.HERO_PROJECT, "x").ok, false);
});

test("the record exports to the MLH mock contract without contact details", () => {
  const STATUS = ["applied", "registered", "checked_in", "rejected", "canceled"];
  [D.seed(), after("Maya registers"), at(D.STEPS.length)].forEach((s) => {
    const x = D.mlhTables(s), ev = x.events[0];
    assert.ok(["in_person", "digital", "hybrid"].includes(ev.delivery_mode));
    assert.match(ev.starts_at, /^\d{4}-\d\d-\d\dT\d\d:\d\d:00-05:00$/); assert.strictEqual(ev.time_zone, "America/New_York");
    x.registrations.forEach((r) => {
      assert.ok(STATUS.includes(r.status));
      assert.strictEqual(r.status === "checked_in", r.checked_in_at !== null);
      if (r.checked_in_at) assert.ok(r.registered_at && r.registered_at <= r.checked_in_at);
    });
    const att = new Set(x.registrations.map((r) => r.attendee_id)), pr = new Set(x.projects.map((p) => p.id)), pc = new Set(x.prize_categories.map((c) => c.id));
    x.project_members.forEach((m) => { assert.ok(pr.has(m.project_id)); assert.ok(att.has(m.attendee_id)); });
    x.prize_entries.forEach((e) => { assert.ok(pr.has(e.project_id)); assert.ok(pc.has(e.prize_category_id)); });
    x.survey_answers.forEach((a) => { const q = x.survey_questions.find((k) => k.id === a.question_id); assert.ok(a.value >= q.min_score && a.value <= q.max_score); });
    const json = JSON.stringify(x); assert.doesNotMatch(json, /@|email|school/);
    s.people.forEach((p) => assert.ok(!json.includes(p.name), p.name + " leaked"));
  });
  const fx = require("../v1/events/palmetto-hacks/mlh-mock.json");
  assert.deepStrictEqual(Object.keys(D.mlhTables(D.seed())).every((k) => k in fx), true);
});
