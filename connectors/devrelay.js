// DevRelay (devrelay.so): an AI DevRel that watches a GitHub repo and drafts launch posts when a release ships.
// You approve each draft in DevRelay, then it publishes. DevRelay has no public write API we could confirm, so the
// connector does the part DevRelay listens for: it creates the GitHub release from the project's CHANGELOG entry.
// 1. release: create the release (a draft unless DEVRELAY_PUBLISH=1), which DevRelay picks up.
// 2. The drafts in the app (X, LinkedIn, CHANGELOG, README) are the fallback and the preview.
// Edge cases: tag must look like v1.2.3, an existing tag is reported instead of duplicated, repo must be owner/name.
const { call, need, text, ConnectorError } = require("./http");
module.exports = {
  id: "devrelay", env: ["GITHUB_TOKEN", "DEVRELAY_REPO"],
  ops: {
    async release(input, { env, fetch }) {
      need(env, ["GITHUB_TOKEN", "DEVRELAY_REPO"]);
      if (!/^[\w.-]+\/[\w.-]+$/.test(env.DEVRELAY_REPO)) throw new ConnectorError("bad_input", "DEVRELAY_REPO must be owner/name");
      const tag = text(input.tag, 40, "tag"); if (!/^v\d+\.\d+\.\d+$/.test(tag)) throw new ConnectorError("bad_input", "Tag must look like v1.0.0");
      const base = "https://api.github.com/repos/" + env.DEVRELAY_REPO + "/releases", h = { authorization: "Bearer " + env.GITHUB_TOKEN, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", "user-agent": "ducky" };
      try { const old = await call(fetch, base + "/tags/" + tag, { headers: h }); const j = await old.json(); return { created: false, url: j.html_url, note: "That release already exists. DevRelay already saw it." }; }
      catch (e) { if (e.code !== "http_404") throw e; }
      const r = await call(fetch, base, { method: "POST", headers: Object.assign({ "content-type": "application/json" }, h), body: JSON.stringify({ tag_name: tag, name: text(input.name, 120, "name"), body: text(input.body, 20000, "body"), draft: env.DEVRELAY_PUBLISH !== "1" }) });
      const j = await r.json();
      return { created: true, url: j.html_url, draft: j.draft };
    },
  },
};
