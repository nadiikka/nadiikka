import { PROFILE, STAGES, BUILDS, LAB, SKILLS, SKILLS_NOTE, TIMELINE } from "./config.js";
import { initWorld } from "./world.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const isDraft = (t) => /\[DRAFT/i.test(t || "");
const withDrafts = (t) => esc(t).replace(/\[DRAFT:?\s*([^\]]*)\]/gi, (_, m) => `<mark class="draft">✎ ${m || "to write"}</mark>`);
const filled = (b) => STAGES.filter((s) => (b.process?.[s.key] || "").trim());
const scrollTo = (sel) => document.querySelector(sel)?.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });

/* ================= THEME ================= */
const THEMES = ["paper", "midnight", "ink"];
const themeListeners = [];
function setTheme(name) {
  if (!THEMES.includes(name)) return false;
  document.documentElement.dataset.theme = name;
  try { localStorage.setItem("theme", name); } catch {}
  $$("[data-set-theme]").forEach((b) => b.setAttribute("aria-checked", b.dataset.setTheme === name));
  themeListeners.forEach((fn) => fn());
  return true;
}
function initTheme() {
  $$("[data-set-theme]").forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.setTheme)));
  setTheme(document.documentElement.dataset.theme || "paper");
}

/* ================= MENU ================= */
function initMenu() {
  const btn = $("#menu-btn"), menu = $("#menu");
  const toggle = (open) => {
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", open);
    btn.textContent = open ? "close" : "menu";
    btn.style.zIndex = open ? 70 : "";
    document.body.style.overflow = open ? "hidden" : "";
  };
  btn.addEventListener("click", () => toggle(menu.hidden));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => toggle(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) toggle(false); });
  // keep the menu button above the overlay
  btn.style.position = "relative";
  menu.addEventListener("transitionend", () => {});
  const sync = () => (btn.style.color = menu.hidden ? "" : "var(--term-ink)");
  new MutationObserver(sync).observe(menu, { attributes: true });
}

/* ================= TEXT ================= */
function initText() {
  $("#hero-title").textContent = PROFILE.title;
  $("#hero-tagline").textContent = PROFILE.tagline;
  $("#hero-status").textContent = PROFILE.status;
  $("#contact-status").textContent = PROFILE.status + ". Email is the fastest way to reach me.";
  const mail = $("#contact-email");
  mail.href = `mailto:${PROFILE.email}`;
  mail.textContent = PROFILE.email;
  const L = PROFILE.links;
  $("#contact-links").innerHTML = [["github", L.github], ["linkedin", L.linkedin], ["itch.io", L.itch]]
    .map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${n} ↗</a></li>`).join("");
  $("#year").textContent = new Date().getFullYear();
}

/* ================= TERMINAL ================= */
function initTerminal() {
  const out = $("#term-out"), input = $("#term-input"), form = $("#term-form");
  const L = PROFILE.links;
  const link = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t || u)}</a>`;
  const print = (html, cls = "") => { out.insertAdjacentHTML("beforeend", `<div class="${cls}">${html}</div>`); out.scrollTop = out.scrollHeight; };
  const DIRS = { projects: "#work", work: "#work", lab: "#lab", experience: "#experience", contact: "#contact", "ask-me": "#ask", game: "#ask" };

  const cmds = {
    help: () => `<span class="k">available commands</span>
  whoami            short intro
  ls [dir]          list files · try <span class="k">ls projects</span>
  cd &lt;dir&gt;          jump to a section
  open &lt;project&gt;    read a case study
  cat &lt;file&gt;        about.md · contact.txt
  skills            what I work with
  theme [name]      paper · midnight · ink
  play              start the pixel game
  github · linkedin · itch · email
  clear`,
    whoami: () => `${esc(PROFILE.name)} · ${esc(PROFILE.location)}
<span class="dim">try</span> <span class="k">ls projects</span><span class="dim">,</span> <span class="k">open aerorozum</span> <span class="dim">or</span> <span class="k">help</span>`,
    ls: (a) => {
      if (/^(projects|work)\/?$/.test(a)) return BUILDS.map((b) => `${b.id.padEnd(18)}<span class="dim">${esc(b.kind)}</span>`).join("\n");
      if (/^lab\/?$/.test(a)) return LAB.map((x) => `${x.title.padEnd(32)}<span class="dim">${esc(x.tag)}</span>`).join("\n");
      if (a && a !== "~" && a !== ".") return `<span class="err">ls: ${esc(a)}: no such directory</span>`;
      return `<span class="k">projects/  lab/  experience/</span>  about.md  contact.txt`;
    },
    cd: (a) => {
      const k = (a || "").replace(/^~\/|\/$/g, "");
      if (!k || k === "~") { scrollTo("#top"); return ""; }
      if (!DIRS[k]) return `<span class="err">cd: ${esc(a)}: no such directory</span>`;
      setTimeout(() => scrollTo(DIRS[k]), 120);
      return `<span class="dim">→ ~/${esc(k)}</span>`;
    },
    open: (a) => {
      const b = BUILDS.find((x) => x.id === a);
      if (!b) return `<span class="err">open: "${esc(a || "")}" not found.</span> try <span class="k">ls projects</span>`;
      setTimeout(() => openDrawer(b.id), 150);
      return `<span class="ok">opening ${esc(b.title)}…</span>`;
    },
    cat: (a) => {
      if (a === "about.md") return esc(`${PROFILE.name}\n${PROFILE.title} · ${PROFILE.location}\n\n${PROFILE.tagline}\n${PROFILE.status}.`);
      if (a === "contact.txt") return `email    ${link(`mailto:${PROFILE.email}`, PROFILE.email)}\nlinkedin ${link(L.linkedin)}\ngithub   ${link(L.github)}`;
      return `<span class="err">cat: ${esc(a || "")}: no such file</span>`;
    },
    skills: () => SKILLS.map((g) => `<span class="k">${g.group.toLowerCase().padEnd(18)}</span>${g.items.join(", ")}`).join("\n"),
    theme: (a) => {
      if (!a) return `current: <span class="k">${document.documentElement.dataset.theme}</span> · options: ${THEMES.join(", ")}`;
      return setTheme(a) ? `<span class="ok">theme → ${esc(a)}</span>` : `<span class="err">theme: unknown "${esc(a)}"</span>`;
    },
    play: () => { setTimeout(() => { scrollTo("#ask"); startGame?.(); }, 120); return `<span class="ok">starting game…</span>`; },
    github: () => link(L.github), linkedin: () => link(L.linkedin), itch: () => link(L.itch),
    email: () => link(`mailto:${PROFILE.email}`, PROFILE.email),
    contact: () => cmds.cat("contact.txt"),
    mkdir: () => `<span class="err">mkdir: permission denied</span> <span class="dim">— this portfolio is read-only, but we could build something together: </span><span class="k">email</span>`,
    rm: () => `<span class="err">rm: nice try.</span>`,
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
        const pool = c === "open" ? BUILDS.map((b) => b.id) : c === "cd" || c === "ls" ? Object.keys(DIRS) : c === "theme" ? THEMES : c === "cat" ? ["about.md", "contact.txt"] : [];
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
      else setTimeout(() => {
        line.remove(); run(cmd); setTimeout(typeCmd, 650);
      }, 300);
    };
    setTimeout(step, 400);
  };
  new IntersectionObserver(([en], obs) => { if (en.isIntersecting) { obs.disconnect(); typeCmd(); } }).observe(out);
}

let startGame = null;

/* ================= WORK (bento) ================= */
function renderWork() {
  const spans = ["t-span-6", "t-span-6", "t-span-6", "t-span-6"];
  const tiles = BUILDS.map((b, i) => {
    const steps = filled(b).map((s) => `<i class="${isDraft(b.process[s.key]) ? "" : "on"}" title="${s.label}"></i>`).join("");
    return `
    <button class="tile proj ${spans[i] || "t-span-6"}" type="button" data-open="${esc(b.id)}">
      <span class="proj__path"><span>~/projects/${esc(b.id)}</span><span>${esc(b.year)}</span></span>
      <h3>${esc(b.title)}</h3>
      ${b.badge ? `<span class="badge">${esc(b.badge)}</span>` : ""}
      <p class="proj__pitch">${esc(b.pitch)}</p>
      <div class="proj__meta">${(b.tech || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
      <div class="proj__foot"><span></span><span class="proj__open">case study →</span></div>
    </button>`;
  });
  $("#bento-work").innerHTML = tiles.join("");
  $$("[data-open]").forEach((el) => el.addEventListener("click", () => openDrawer(el.dataset.open, el)));
}

/* ================= DRAWER ================= */
let lastFocus = null;
function openDrawer(id, from) {
  const b = BUILDS.find((x) => x.id === id);
  if (!b) return;
  lastFocus = from || document.activeElement;
  const names = { github: "source code", itch: "play", live: "live site", article: "Metropolia blog post", linkedin: "linkedin post", video: "video" };
  const facts = [["status", b.status], ["year", b.year], ["team", b.team], ["my role", b.role]].filter(([, v]) => v);
  $("#drawer-body").innerHTML = `
    <p class="dl__path">~/projects/${esc(b.id)}/README.md</p>
    <h2 class="dl__title" id="drawer-title">${esc(b.title)}</h2>
    <p class="dl__pitch">${esc(b.pitch)}</p>
    <ul class="dl__facts">${facts.map(([k, v]) => `<li><b>${k}</b>${withDrafts(v)}</li>`).join("")}</ul>
    <div class="dl__links">${Object.entries(b.links || {}).filter(([, u]) => u).map(([k, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${names[k] || k} ↗</a>`).join("")}</div>
    <ol class="dl__stages">
      ${filled(b).map((s, i) => {
        const img = b.images?.[s.key];
        return `<li class="dl__stage"><span class="dl__num">${i + 1}</span><h4>${s.label}</h4><p class="hint">${s.hint}</p>
          <p class="body">${withDrafts(b.process[s.key])}</p>
          ${img ? `<figure><img src="${esc(img.src || img)}" alt="${esc(img.alt || img.caption || s.label)}" loading="lazy" />${img.caption ? `<figcaption>${esc(img.caption)}</figcaption>` : ""}</figure>` : ""}</li>`;
      }).join("")}
    </ol>`;
  $("#drawer").hidden = false;
  document.body.style.overflow = "hidden";
  $(".drawer__close").focus();
  history.replaceState(null, "", `#project/${b.id}`);
}
function closeDrawer() {
  const d = $("#drawer");
  if (d.hidden) return;
  d.hidden = true; document.body.style.overflow = "";
  history.replaceState(null, "", "#work");
  lastFocus?.focus?.();
}
function initDrawer() {
  $$("[data-close]").forEach((el) => el.addEventListener("click", closeDrawer));
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
  const fromHash = () => { const m = location.hash.match(/^#project\/(.+)$/); if (m) openDrawer(decodeURIComponent(m[1])); };
  addEventListener("hashchange", fromHash); fromHash();
}

/* ================= LAB + GITHUB ================= */
function renderLab() {
  $("#lab-tile").innerHTML = `
    <p class="tile__label mono">$ ls ~/lab</p>
    <ul class="lab-list">${LAB.map((x) => `
      <li>
        ${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener"><span class="status-dot ${esc(x.status)}"></span>${esc(x.title)} ↗</a>` : `<strong><span class="status-dot ${esc(x.status)}"></span>${esc(x.title)}</strong>`}
        <span class="tag">${esc(x.tag)}</span>
        <p>${esc(x.note)}</p>
      </li>`).join("")}
    </ul>`;
}
async function loadGitHub() {
  const list = $("#gh-list");
  const ago = (d) => {
    const days = Math.round((Date.now() - new Date(d)) / 864e5);
    return days < 1 ? "today" : days < 30 ? `${days}d ago` : days < 365 ? `${Math.round(days / 30)}mo ago` : `${Math.round(days / 365)}y ago`;
  };
  const LANG = { Python: "#3572A5", TypeScript: "#3178c6", JavaScript: "#f1e05a", "C#": "#178600", HTML: "#e34c26", CSS: "#563d7c", Java: "#b07219" };
  try {
    const res = await fetch(`https://api.github.com/users/${PROFILE.githubUsername}/repos?sort=pushed&per_page=100`, { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) throw new Error(res.status);
    const repos = (await res.json()).filter((r) => !r.fork);
    const byName = new Map(repos.map((r) => [r.name, r]));
    BUILDS.forEach((b) => { const r = b.githubRepo && byName.get(b.githubRepo); if (r) b.links = { github: r.html_url, ...b.links }; });
    LAB.forEach((x) => { const r = x.githubRepo && byName.get(x.githubRepo); if (r) x.url ||= r.html_url; });
    renderLab();
    list.innerHTML = repos.slice(0, 6).map((r) => `
      <li><span class="hash" style="color:${LANG[r.language] || "#8a8a8a"}">●</span>
      <a href="${esc(r.html_url)}" target="_blank" rel="noopener" title="${esc(r.description || r.name)}">${esc(r.name)}</a>
      <span class="when">${ago(r.pushed_at)}</span></li>`).join("") || `<li class="muted">no public repositories yet</li>`;
  } catch {
    list.innerHTML = `<li class="muted">couldn't reach GitHub right now</li>`;
  }
  list.insertAdjacentHTML("afterend", `<a class="gh-more" href="${esc(PROFILE.links.github)}" target="_blank" rel="noopener">github.com/${esc(PROFILE.githubUsername)} ↗</a>`);
}

/* ================= EXPERIENCE + SKILLS ================= */
function renderXp(type = "work") {
  $$("#xp-tabs button").forEach((b) => b.setAttribute("aria-selected", b.dataset.type === type));
  $("#xp-list").innerHTML = TIMELINE.filter((t) => t.type === type).map((q, i) => `
    <li style="animation-delay:${i * 40}ms"><h3>${esc(q.title)}</h3><span class="when">${esc(q.period)}</span><p>${esc(q.org)}</p></li>`).join("");
}
function renderSkills() {
  $("#skills-tile").innerHTML = `<p class="tile__label mono">$ skills --by-category</p><div class="skills">` +
    SKILLS.map((g) => `<h3>${esc(g.group)}</h3><ul>${g.items.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`).join("") +
    `</div><p class="skills__note">${esc(SKILLS_NOTE)}</p>`;
}

/* ================= BOOT ================= */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMenu();
  initText();
  initTerminal();
  startGame = initWorld({ scrollTo, reduced: REDUCED });
  renderWork();
  initDrawer();
  renderLab();
  loadGitHub();
  renderSkills();
  $$("#xp-tabs button").forEach((b) => b.addEventListener("click", () => renderXp(b.dataset.type)));
  renderXp();
});
