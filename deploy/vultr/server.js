// Runs the whole app on a Vultr instance: static files plus the same /api/partners handler Vercel uses.
// node deploy/vultr/server.js  (PORT defaults to 8080). Put it behind Caddy or nginx for https.
const http = require("http"), fs = require("fs"), path = require("path");
const handler = require("../../api/partners.js"), ROOT = path.resolve(__dirname, "../.."), PORT = Number(process.env.PORT) || 8080;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".md": "text/markdown; charset=utf-8", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".webm": "video/webm" };
const BLOCK = /^\/(\.|node_modules|connectors|api|deploy|tests)(\/|$)|\.env/;
function make() { return http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/api/partners") {
    let body = ""; req.on("data", (c) => { body += c; if (body.length > 6e6) req.destroy(); });
    req.on("end", () => { req.body = body; res.status = (n) => { res.statusCode = n; return res; }; res.json = (o) => { res.setHeader("content-type", "application/json"); res.end(JSON.stringify(o)); }; handler(req, res); });
    return;
  }
  if (url.pathname === "/healthz") { res.end("ok"); return; }
  let p = decodeURIComponent(url.pathname); if (BLOCK.test(p)) { res.statusCode = 404; res.end("Not found"); return; }
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(ROOT, p); if (!file.startsWith(ROOT)) { res.statusCode = 400; res.end(); return; }
  fs.readFile(file, (err, data) => { if (err) { res.statusCode = 404; res.end("Not found"); return; } res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream"); res.end(data); });
}); }
module.exports = { make };
if (require.main === module) make().listen(PORT, () => console.log("Ducky on :" + PORT));
