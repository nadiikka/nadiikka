// Writes the content of js/config.js into index.html, so the page
// shows everything without JavaScript and link previews see real text.
//
//   node tools/prerender.mjs
//
// It replaces whatever sits between <!-- render:NAME --> and
// <!-- /render:NAME --> markers. In the browser, main.js renders
// the same markup again from config.js.

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const asModule = async (file) =>
  import("data:text/javascript;charset=utf-8," + encodeURIComponent(await readFile(join(root, file), "utf8")));

const C = await asModule("js/config.js");
const { esc, makeRender } = await asModule("js/render.js");
const R = makeRender(C);
const P = C.PROFILE;

const blocks = {
  "hero-title": esc(P.title),
  "hero-tagline": esc(P.tagline),
  "hero-status": esc(P.status),
  findings: R.findings(),
  cases: R.cases(),
  "case-pages": R.pages(),
  notes: R.notes(),
  builds: R.builds(),
  lab: R.lab(),
  xp: R.xp(),
  skills: R.skills(),
  "contact-links": R.contactLinks(),
  year: String(new Date().getFullYear()),
};

const file = join(root, "index.html");
let html = await readFile(file, "utf8");
const missing = [];
for (const [name, content] of Object.entries(blocks)) {
  const re = new RegExp(`(<!-- render:${name} -->)[\\s\\S]*?(<!-- /render:${name} -->)`);
  if (!re.test(html)) { missing.push(name); continue; }
  html = html.replace(re, (_, open, close) => `${open}${content}${close}`);
}
html = html.replace(/(<section class="wrap" id="notes")( hidden)?>/, (_, s) => `${s}${C.NOTES.length ? "" : " hidden"}>`);
await writeFile(file, html);
console.log(`index.html updated${missing.length ? ` (no marker for: ${missing.join(", ")})` : ""}`);
