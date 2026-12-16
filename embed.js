/* OrganizerHQ Ducky embed. Add <div data-ducky="agenda" data-event="slug"></div> and this script to any site.
   Views: agenda, challenges, projects, winners. Style it with --ducky-accent and --ducky-ink on the div. */
(function () {
  "use strict";
  var me = document.currentScript, base = me && me.src ? me.src.replace(/embed\.js.*$/, "") : "/", PUB = "ducky-public-v1";
  function esc(v) { return String(v === null || v === undefined ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function clock(iso) { var m = /T(\d\d):(\d\d)/.exec(iso || ""); if (!m) return ""; var h = Number(m[1]); return ((h + 11) % 12 + 1) + ":" + m[2] + (h < 12 ? " AM" : " PM"); }
  /* demo only: the simulation in this browser supplies live answers. Otherwise read the saved example. */
  function local(view) { try { var v = JSON.parse(localStorage.getItem(PUB)); return v && v[view] ? v[view] : null; } catch (e) { return null; } }
  function get(view, slug) { var v = local(view); if (v) return Promise.resolve(v); return fetch(base + "v1/events/" + encodeURIComponent(slug) + "/" + view + ".json").then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); }); }
  var draw = {
    agenda: function (d) { return d.sessions.length ? "<ol>" + d.sessions.map(function (x) { var off = x.status === "canceled"; return "<li class='" + x.status + "'><time>" + clock(x.starts_at) + "</time><div><strong>" + esc(x.title) + "</strong><span>" + [x.room, x.speaker].filter(Boolean).map(esc).join(", ") + (x.seats_left !== null && !off ? (x.room || x.speaker ? ", " : "") + (x.seats_left ? x.seats_left + " seats left" : "full, waitlist open") : "") + "</span></div>" + (x.status === "scheduled" ? "" : "<em>" + (off ? "Canceled" : "Moved") + "</em>") + "</li>"; }).join("") + "</ol>" : "<p>The agenda is coming soon.</p>"; },
    challenges: function (d) { return "<ul>" + d.challenges.map(function (c) { return "<li><div><strong>" + esc(c.name) + "</strong><span>" + esc(c.about) + "</span></div></li>"; }).join("") + "</ul>"; },
    projects: function (d) { return "<ul>" + d.projects.map(function (p) { return "<li><div><strong>" + esc(p.name) + "</strong><span>" + esc(p.pitch) + "</span></div></li>"; }).join("") + "</ul>"; },
    winners: function (d) { return "<ul>" + d.winners.map(function (w) { return "<li><div><strong>" + esc(w.project || "No winner") + "</strong><span>" + esc(w.challenge) + "</span></div></li>"; }).join("") + "</ul>"; },
  };
  var css = ":host{display:block;font:inherit;color:var(--ducky-ink,inherit)}ol,ul{list-style:none;margin:0;padding:0}li{display:flex;gap:16px;padding:12px 0;border-bottom:1px solid color-mix(in srgb,currentColor 18%,transparent);align-items:baseline}li:last-child{border:0}time{min-width:5.2em;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ducky-accent,inherit)}li div{flex:1;min-width:0}strong,span{display:block}span{opacity:.78;font-size:.92em}em{font-style:normal;font-weight:700;font-size:.85em}.canceled strong{text-decoration:line-through;opacity:.6}p{margin:0;opacity:.8}";
  function paint(el) {
    var view = el.getAttribute("data-ducky"), slug = el.getAttribute("data-event"); if (!draw[view]) return;
    var root = el.shadowRoot || el.attachShadow({ mode: "open" });
    get(view, slug).then(function (d) { root.innerHTML = "<style>" + css + "</style>" + (d.error ? "<p>" + (d.error === "not_published" ? "Details are coming soon." : "Coming at the closing ceremony.") + "</p>" : draw[view](d)); }, function () { root.innerHTML = "<style>" + css + "</style><p>The schedule could not load. Please refresh.</p>"; });
  }
  function all() { Array.prototype.forEach.call(document.querySelectorAll("[data-ducky]"), paint); }
  window.addEventListener("storage", function (e) { if (e.key === PUB) all(); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", all); else all();
})();
