import * as C from "./config.js";
import { esc, makeRender } from "./render.js";
import { initWorld } from "./world.js";

const { PROFILE, CASES, BUILDS, LAB, SKILLS, NOTES } = C;
const R = makeRender(C);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const scrollTo = (sel) => document.querySelector(sel)?.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });

/* ================= THEME ================= */
const THEMES = ["day", "night"];
function setTheme(name) {
  if (!THEMES.includes(name)) return false;
  document.documentElement.dataset.theme = name;
  try { localStorage.setItem("theme", name); } catch {}
  $$("[data-set-theme]").forEach((b) => b.setAttribute("aria-checked", b.dataset.setTheme === name));
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", name === "night" ? "#1d1215" : "#f7eeea");
  return true;
}
function initTheme() {
  $$("[data-set-theme]").forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.setTheme)));
  if (!setTheme(document.documentElement.dataset.theme)) setTheme("day");
}

/* ================= MENU ================= */
function initMenu() {
  const btn = $("#menu-btn"), menu = $("#menu");
  const toggle = (open) => {
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", open);
    btn.textContent = open ? "Close" : "Menu";
    btn.style.zIndex = open ? 70 : "";
    btn.style.color = open ? "var(--term-ink)" : "";
    document.body.style.overflow = open ? "hidden" : "";
  };
  btn.style.position = "relative";
  btn.addEventListener("click", () => toggle(menu.hidden));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => toggle(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) toggle(false); });
}

/* ================= TEXT ================= */
function initText() {
  $("#hero-title").textContent = PROFILE.title;
  $("#hero-tagline").textContent = PROFILE.tagline;
  $("#hero-status").textContent = PROFILE.status;
  const mail = $("#contact-email");
  mail.href = `mailto:${PROFILE.email}`;
  mail.textContent = PROFILE.email;
  $("#contact-links").innerHTML = R.contactLinks();
  $("#year").textContent = new Date().getFullYear();
}

/* ================= TERMINAL ================= */
function initTerminal() {
  const out = $("#term-out"), input = $("#term-input"), form = $("#term-form");
  const L = PROFILE.links;
  const link = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t || u)}</a>`;
  const print = (html, cls = "") => { out.insertAdjacentHTML("beforeend", `<div class="${cls}">${html}</div>`); out.scrollTop = out.scrollHeight; };
  const DIRS = { cases: "#cases", projects: "#cases", work: "#cases", experience: "#experience", builds: "#also", games: "#also", lab: "#also", contact: "#contact", game: "#play" };
  const ALL = [...CASES, ...BUILDS];

  const cmds = {
    help: () => `<span class="k">available commands</span>
  whoami            short intro
  ls [dir]          try <span class="k">ls cases</span> · ls builds · ls lab
  open &lt;id&gt;         read a case study
  cv                open my CV (PDF)
  cd &lt;dir&gt;          jump to a section
  cat &lt;file&gt;        about.md · contact.txt
  skills            what I work with
  theme [name]      day or night
  play              start the pixel game
  github · linkedin · itch · email
  clear`,
    whoami: () => `${esc(PROFILE.name)}
<span class="dim">${esc(PROFILE.title)}</span>
<span class="dim">try</span> <span class="k">ls cases</span><span class="dim">,</span> <span class="k">open precedent</span> <span class="dim">or</span> <span class="k">cv</span>`,
    ls: (a) => {
      if (/^(cases|projects|work)\/?$/.test(a)) return CASES.map((b) => `${b.id.padEnd(12)}<span class="dim">${esc(b.title)}</span>`).join("\n");
      if (/^(builds|games)\/?$/.test(a)) return BUILDS.map((b) => `${b.id.padEnd(16)}<span class="dim">${esc(b.kind)}</span>`).join("\n");
      if (/^lab\/?$/.test(a)) return LAB.map((x) => `${x.title.padEnd(32)}<span class="dim">${esc(x.tag)}</span>`).join("\n");
      if (a && a !== "~" && a !== ".") return `<span class="err">ls: ${esc(a)}: no such directory</span>`;
      return `<span class="k">cases/  builds/  lab/</span>  about.md  contact.txt  cv.pdf`;
    },
    cd: (a) => {
      const k = (a || "").replace(/^~\/|\/$/g, "");
      if (!k || k === "~") { scrollTo("#top"); return ""; }
      if (!DIRS[k]) return `<span class="err">cd: ${esc(a)}: no such directory</span>`;
      setTimeout(() => (k === "game" ? openPlay() : scrollTo(DIRS[k])), 120);
      return `<span class="dim">→ ~/${esc(k)}</span>`;
    },
    open: (a) => {
      if (/^cv(\.pdf)?$/.test(a)) return cmds.cv();
      const b = ALL.find((x) => x.id === a);
      if (!b) return `<span class="err">open: "${esc(a || "")}" not found.</span> try <span class="k">ls cases</span>`;
      setTimeout(() => openDrawer(b.id), 150);
      return `<span class="ok">opening ${esc(b.title)}…</span>`;
    },
    cv: () => { window.open(PROFILE.cv, "_blank", "noopener"); return `<span class="ok">opening cv.pdf…</span> ${link(PROFILE.cv, "or download it here")}`; },
    cat: (a) => {
      if (a === "about.md") return esc(`${PROFILE.name}\n${PROFILE.title}\n\n${PROFILE.tagline}\n${PROFILE.status}.`);
      if (a === "contact.txt") return `email    ${link(`mailto:${PROFILE.email}`, PROFILE.email)}\nlinkedin ${link(L.linkedin)}\ngithub   ${link(L.github)}`;
      if (/^cv(\.pdf)?$/.test(a)) return `<span class="dim">it's a PDF —</span> <span class="k">cv</span> <span class="dim">opens it</span>`;
      return `<span class="err">cat: ${esc(a || "")}: no such file</span>`;
    },
    skills: () => SKILLS.map((g) => `<span class="k">${g.group.toLowerCase().padEnd(16)}</span>${g.items.join(", ")}`).join("\n"),
    theme: (a) => {
      if (!a) return `current: <span class="k">${document.documentElement.dataset.theme}</span> · options: ${THEMES.join(", ")}`;
      return setTheme(a) ? `<span class="ok">theme → ${esc(a)}</span>` : `<span class="err">theme: unknown "${esc(a)}"</span>`;
    },
    play: () => { setTimeout(openPlay, 120); return `<span class="ok">starting nadiia.world…</span>`; },
    github: () => link(L.github), linkedin: () => link(L.linkedin), itch: () => link(L.itch),
    email: () => link(`mailto:${PROFILE.email}`, PROFILE.email),
    contact: () => cmds.cat("contact.txt"),
    mkdir: () => `<span class="err">mkdir: permission denied</span> <span class="dim">— this portfolio is read-only, but you can</span> <span class="k">email</span> <span class="dim">me</span>`,
    rm: () => `<span class="err">rm: this portfolio is read-only.</span>`,
    sudo: () => `<span class="dim">you don't need sudo to</span> <span class="k">email</span> <span class="dim">me.</span>`,
    date: () => new Date().toString(),
    echo: (a) => esc(a),
    clear: () => { out.innerHTML = ""; return null; },
  };
  const names = Object.keys(cmds);
  const history = []; let hi = 0;

  const run = (raw) => {
    print(esc(raw), "cmd");
    const [c, ...rest] = raw.trim().split(/\s+/);
    const fn = cmds[c.toLowerCase()];
    const res = fn ? fn(rest.join(" ")) : `<span class="err">command not found: ${esc(c)}</span> — type <span class="k">help</span>`;
    if (res) print(res);
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = input.value.trim(); input.value = "";
    if (!raw) return;
    history.push(raw); hi = history.length;
    run(raw);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && history.length) { e.preventDefault(); hi = Math.max(0, hi - 1); input.value = history[hi]; }
    else if (e.key === "ArrowDown" && history.length) { e.preventDefault(); hi = Math.min(history.length, hi + 1); input.value = history[hi] || ""; }
    else if (e.key === "Tab") {
      e.preventDefault();
      const [c, arg] = input.value.split(/\s+/);
      if (arg === undefined) { const m = names.filter((n) => n.startsWith(c)); if (m.length === 1) input.value = m[0] + " "; }
      else {
        const pool = c === "open" ? ALL.map((b) => b.id) : c === "cd" || c === "ls" ? Object.keys(DIRS) : c === "theme" ? THEMES : c === "cat" ? ["about.md", "contact.txt"] : [];
        const m = pool.filter((n) => n.startsWith(arg)); if (m.length === 1) input.value = `${c} ${m[0]}`;
      }
    }
  });
  $("#term").addEventListener("click", (e) => { if (!e.target.closest("a") && !getSelection().toString()) input.focus({ preventScroll: true }); });

  // auto-typed intro
  const intro = ["whoami"];
  if (REDUCED) { intro.forEach(run); return; }
  let i = 0;
  const typeCmd = () => {
    if (i >= intro.length) return;
    const cmd = intro[i++]; let j = 0;
    const line = document.createElement("div"); line.className = "cmd"; out.appendChild(line);
    const step = () => {
      line.textContent = cmd.slice(0, ++j);
      if (j < cmd.length) setTimeout(step, 55 + Math.random() * 50);
      else setTimeout(() => { line.remove(); run(cmd); setTimeout(typeCmd, 650); }, 300);
    };
    setTimeout(step, 400);
  };
  new IntersectionObserver(([en], obs) => { if (en.isIntersecting) { obs.disconnect(); typeCmd(); } }).observe(out);
}

let startGame = null;

/* ================= GAME DIALOG ================= */
let playFrom = null;
function openPlay(from) {
  const box = $("#play");
  if (!box.hidden) return;
  playFrom = from || document.activeElement;
  box.hidden = false;
  document.body.style.overflow = "hidden";
  dispatchEvent(new Event("resize")); // the canvas sizes itself to the dialog
  $(".play__close").focus();
  startGame?.();
}
function closePlay() {
  const box = $("#play");
  if (box.hidden) return;
  box.hidden = true;
  document.body.style.overflow = "";
  playFrom?.focus?.();
}
function initPlay() {
  $$("[data-play]").forEach((b) => { b.hidden = false; b.addEventListener("click", () => openPlay(b)); });
  $$("[data-close-play]").forEach((b) => b.addEventListener("click", closePlay));
  /* capture phase: runs before the game, so Esc first closes a speech bubble, then the dialog */
  addEventListener("keydown", (e) => { if (e.key !== "Escape" || $("#play").hidden || !$("#ask-dialog").hidden) return; closePlay(); }, true);
}
/* links inside the game close it first, then go to the section */
const goFromGame = (sel) => { closePlay(); setTimeout(() => scrollTo(sel), 60); };

/* ================= CASES, BUILDS, NOTES ================= */
function renderCards() {
  $("#findings").innerHTML = R.findings();
  $("#ledger").innerHTML = R.cases();
  $("#builds").innerHTML = R.builds();
  $("#notes").hidden = !NOTES.length;
  $("#notes-list").innerHTML = R.notes();
}
function bindOpeners() {
  $$("[data-open]").forEach((el) => el.addEventListener("click", (e) => { e.preventDefault(); openDrawer(el.dataset.open, el); }));
}

/* ================= DRAWER ================= */
let lastFocus = null;
function openDrawer(id, from) {
  const p = R.find(id);
  if (!p) return;
  lastFocus = from || document.activeElement;
  $("#drawer-body").innerHTML = R.page(p);
  $("#drawer-body .dl__title").id = "drawer-title";
  $("#drawer").hidden = false;
  document.body.style.overflow = "hidden";
  $(".drawer__close").focus();
  history.replaceState(null, "", `#case/${p.id}`);
}
function closeDrawer() {
  const d = $("#drawer");
  if (d.hidden) return;
  d.hidden = true; document.body.style.overflow = "";
  history.replaceState(null, "", location.pathname + location.search);
  lastFocus?.focus?.();
}
/* ================= FULL-SIZE SCREENSHOTS =================
   A screenshot opens over the page, not in a new tab, so it always
   has a way back: the Close button, Esc, or a click anywhere. */
function initLightbox() {
  const box = document.createElement("div");
  box.className = "lightbox";
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Screenshot");
  box.innerHTML = `<button class="lightbox__close" type="button">Close</button><figure><img alt="" /><figcaption></figcaption></figure>`;
  document.body.append(box);
  const img = $("img", box), cap = $("figcaption", box), btn = $(".lightbox__close", box);
  let from = null;
  const open = (a) => {
    const src = $("img", a);
    from = a;
    img.src = a.getAttribute("href");
    img.alt = src?.alt || "";
    cap.textContent = a.closest("figure")?.querySelector("figcaption")?.textContent || "";
    box.hidden = false;
    btn.focus();
  };
  const close = () => { if (box.hidden) return; box.hidden = true; img.removeAttribute("src"); from?.focus?.(); };
  document.addEventListener("click", (e) => {
    const a = e.target.closest(".shot a");
    if (!a) return;
    e.preventDefault();
    open(a);
  });
  box.addEventListener("click", close);
  /* capture phase: Esc closes the screenshot first, the study stays open */
  addEventListener("keydown", (e) => {
    if (box.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    if (e.key === "Tab") { e.preventDefault(); btn.focus(); }
  }, true);
}

function initDrawer() {
  $$("[data-close]").forEach((el) => el.addEventListener("click", closeDrawer));
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
  const fromHash = () => { const m = location.hash.match(/^#(?:case|project)[/-](.+)$/); if (m) openDrawer(decodeURIComponent(m[1])); };
  addEventListener("hashchange", fromHash); fromHash();
}

/* ================= LAB + GITHUB ================= */
const renderLab = () => { $("#lab").innerHTML = R.lab(); };
async function loadGitHub() {
  const list = $("#gh-list");
  const ago = (d) => {
    const days = Math.round((Date.now() - new Date(d)) / 864e5);
    return days < 1 ? "today" : days < 30 ? `${days}d ago` : days < 365 ? `${Math.round(days / 30)}mo ago` : `${Math.round(days / 365)}y ago`;
  };
  try {
    const res = await fetch(`https://api.github.com/users/${PROFILE.githubUsername}/repos?sort=pushed&per_page=100`, { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) throw new Error(res.status);
    const repos = (await res.json()).filter((r) => !r.fork);
    const byName = new Map(repos.map((r) => [r.name, r]));
    [...CASES, ...BUILDS].forEach((b) => { const r = b.githubRepo && byName.get(b.githubRepo); if (r) b.links = { github: r.html_url, ...b.links }; });
    LAB.forEach((x) => { const r = x.githubRepo && byName.get(x.githubRepo); if (r) x.url ||= r.html_url; });
    renderLab();
    list.innerHTML = repos.slice(0, 6).map((r) => `
      <li><a href="${esc(r.html_url)}" target="_blank" rel="noopener" title="${esc(r.description || r.name)}">${esc(r.name)}</a>
      <span>${esc(r.language || "")}</span><time>${ago(r.pushed_at)}</time></li>`).join("") || `<li class="muted">No public repositories yet.</li>`;
  } catch {
    list.innerHTML = `<li class="muted">GitHub didn't answer. <a href="${esc(PROFILE.links.github)}" target="_blank" rel="noopener">See all repositories</a></li>`;
  }
}


/* ================= BOOT ================= */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMenu();
  initText();
  initTerminal();
  renderCards();
  bindOpeners();
  initDrawer();
  startGame = initWorld({ scrollTo: goFromGame, reduced: REDUCED });
  initPlay();
  initLightbox();
  renderLab();
  loadGitHub();
  $("#skills").innerHTML = R.skills();
  $("#xp").innerHTML = R.xp();
  $$("#xp-tabs button").forEach((b) => b.addEventListener("click", () => {
    $$("#xp-tabs button").forEach((x) => x.setAttribute("aria-selected", x === b));
    $$("#xp .xp__group").forEach((g) => g.classList.toggle("is-active", g.dataset.type === b.dataset.type));
  }));
});
