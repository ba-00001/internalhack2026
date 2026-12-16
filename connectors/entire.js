// Entire (entire.com, "the Git forge for agent-human collaboration"). MLH "Best Use of Entire" asks a project to use
// Entire's Sessions, Graph and/or Brain, and the DEV challenge asks hackers to share the agent sessions behind the project.
// The Entire CLI saves each agent session as a checkpoint on its own git branch (ENTIRE_BRANCH, default
// entire/checkpoints/v1) and pushes it with the repo, so this connector reads them through the GitHub API.
// 1. sessions: the agent sessions behind a project, newest first, for the judge's "How it was built" view.
// 2. story: the same sessions as a short markdown section for the DEV write-up and the Devpost page.
// Both only read. Edge cases: repo given as a URL or owner/name, no checkpoint branch yet, private repo, at most 20 sessions.
const { call, need, ConnectorError } = require("./http");
const repoOf = (v) => {
  const m = String(v || "").trim().replace(/\.git$/, "").match(/(?:github\.com[/:])?([\w.-]+)\/([\w.-]+)\/?$/);
  if (!m) throw new ConnectorError("bad_input", "Give the repo as owner/name or a GitHub link");
  return m[1] + "/" + m[2];
};
async function sessions(input, { env, fetch }) {
  need(env, ["GITHUB_TOKEN"]);
  const repo = repoOf(input.repo), branch = env.ENTIRE_BRANCH || "entire/checkpoints/v1";
  let r;
  try { r = await call(fetch, "https://api.github.com/repos/" + repo + "/commits?per_page=20&sha=" + encodeURIComponent(branch), { headers: { authorization: "Bearer " + env.GITHUB_TOKEN, accept: "application/vnd.github+json" } }); }
  catch (e) { if (e.code === "http_404" || e.code === "http_409" || e.code === "http_422") return { repo, branch, sessions: [], note: "No Entire checkpoints in this repo yet. Run `entire enable` and push." }; throw e; }
  const list = (await r.json()).map((c) => ({ id: c.sha.slice(0, 7), at: c.commit.author && c.commit.author.date, title: String(c.commit.message || "").split("\n")[0].slice(0, 120) }));
  return { repo, branch, sessions: list };
}
module.exports = {
  id: "entire", env: ["GITHUB_TOKEN"],
  ops: {
    sessions,
    async story(input, ctx) {
      const s = await sessions(input, ctx);
      if (!s.sessions.length) return Object.assign(s, { markdown: "" });
      return Object.assign(s, { markdown: "## How we built it with agents\n\nThe agent sessions behind this project, saved with Entire:\n\n" + s.sessions.slice(0, 8).map((x) => "- " + x.title + " (`" + x.id + "`)").join("\n") + "\n\nFull checkpoints: https://github.com/" + s.repo + "/tree/" + s.branch + "\n" });
    },
  },
};
