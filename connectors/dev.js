// DEV (dev.to, the DEV Writing Challenge). Docs: https://developers.forem.com/api/v1
// 1. draft: save the project post to the hacker's DEV account as an unpublished draft. They publish it themselves.
// 2. The browser fallback is the markdown draft the app already makes (Copy).
// Edge cases: always published:false, at most 4 tags, title cut to 128 characters, 422 explains which field is wrong.
const { call, need, text, ConnectorError } = require("./http");
module.exports = {
  id: "dev", env: ["DEV_API_KEY"],
  ops: {
    async draft(input, { env, fetch }) {
      need(env, ["DEV_API_KEY"]);
      const tags = (input.tags || ["hackathon", "mlh"]).map((t) => String(t).toLowerCase().replace(/[^a-z0-9]/g, "")).filter(Boolean).slice(0, 4);
      const article = { title: text(input.title, 128, "title"), body_markdown: text(input.body, 60000, "body"), published: false, tags };
      let r; try { r = await call(fetch, "https://dev.to/api/articles", { method: "POST", headers: { "content-type": "application/json", "api-key": env.DEV_API_KEY, accept: "application/vnd.forem.api-v1+json" }, body: JSON.stringify({ article }) }); }
      catch (e) { if (e.code === "http_422") throw new ConnectorError("bad_input", "DEV refused the post: check the title and tags"); throw e; }
      const j = await r.json();
      return { id: j.id, url: j.url, published: false };
    },
  },
};
