import { PROFILE, ASK, STAGES, BUILDS, LAB, SKILLS, TIMELINE } from "./config.js";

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
    document.body.style.overflow = open ? "hidden" : "";
  };
  btn.addEventListener("click", () => toggle(menu.hidden));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => toggle(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) toggle(false); });
  // keep the menu button above the overlay
  btn.style.position = "relative"; btn.style.zIndex = 70;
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
    whoami: () => `${esc(PROFILE.name)} — ${esc(PROFILE.title)}, ${esc(PROFILE.location)}
<span class="dim">${esc(PROFILE.tagline)}</span>`,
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
    skills: () => SKILLS.map((g) => `<span class="k">${g.group.toLowerCase().padEnd(11)}</span>${g.items.join(", ")}`).join("\n"),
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
  const intro = ["whoami", "ls projects"];
  if (REDUCED) { intro.forEach(run); print(`<span class="dim">type</span> <span class="k">help</span> <span class="dim">to see all commands</span>`); return; }
  let i = 0;
  const typeCmd = () => {
    if (i >= intro.length) { print(`<span class="dim">type</span> <span class="k">help</span> <span class="dim">to see all commands</span>`); return; }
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

/* ================= PIXEL "ASK ME" GAME ================= */
let startGame = null;
const SPR = {
  down: [
    "................", ".....hHHHHh.....", "....HHHHHHHH....", "...HHHHHHHHHH...",
    "...HHHSSSSHHH...", "...HHSSSSSSHH...", "...HSSESSESSH...", "...HSSESSESSH...",
    "...HSBSSSSBSH...", "...HHSSSSSSHH...", "...HHHCDDCHHH...", "....HDDDDDDH....",
    "....SDDDDDDS....", ".....dddddd.....", "......F..F......", "......K..K......",
  ],
  up: [
    "................", ".....hHHHHh.....", "....HHHHHHHH....", "...HHHHHHHHHH...",
    "...HHHHHHHHHH...", "...HHhHHHHhHH...", "...HHHHHHHHHH...", "...HHHHHHHHHH...",
    "...HHHHHHHHHH...", "...HHHHHHHHHH...", "...HHHDDDDHHH...", "....HDDDDDDH....",
    "....SDDDDDDS....", ".....dddddd.....", "......F..F......", "......K..K......",
  ],
  side: [
    "................", ".....hHHHHh.....", "....HHHHHHHH....", "...HHHHHHHHHH...",
    "...HHHHHHSSSH...", "...HHHHHSSSSS...", "...HHHHSSSSES...", "...HHHHSSSSES...",
    "...HHHHSSSBSS...", "...HHHHHSSSS....", "...HHHHCDDD.....", "....HHDDDDDS....",
    ".....HDDDDDS....", ".....dddddd.....", "......F..F......", "......K..K......",
  ],
};
const LEGS = {
  front: [["......F..K......", "......K........."], ["......K..F......", ".........K......"]],
  side: [[".....F...F......", ".....K....K....."], ["......FF........", "......KK........"]],
};
const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * f));
  return `rgb(${c.join(",")})`;
};

function initAsk() {
  const cvs = $("#ask-canvas"), ctx = cvs.getContext("2d");
  const labelsEl = $("#ask-labels"), prompt = $("#ask-prompt"), dlg = $("#ask-dialog");
  const whoEl = $("#ask-who"), textEl = $("#ask-text"), moreEl = $("#ask-more"), startBtn = $("#ask-start");
  const T = 16;
  let W, H, npcs, props, solid, p, layoutKey;
  let active = false, visible = true, target = null, talkTo = null, lastStep = 0, frameT = 0;
  let talk = null; // { npc, line, shown, full }
  const held = new Set();
  let termBg = "#2a2a2c";
  const readColors = () => { termBg = getComputedStyle(document.documentElement).getPropertyValue("--game-floor").trim() || "#2a2a2c"; };
  themeListeners.push(readColors); readColors();

  function layout() {
    const narrow = cvs.parentElement.clientWidth < 620;
    const key = narrow ? "n" : "w";
    if (key === layoutKey) return;
    layoutKey = key;
    if (narrow) {
      W = 14; H = 12;
      const pos = [[3, 3], [10, 3], [3, 9], [10, 9]];
      npcs = ASK.map((a, i) => ({ ...a, x: pos[i][0], y: pos[i][1], face: "down", blink: 0 }));
      props = [{ k: "shelf", x: 1, y: 2 }, { k: "desk", x: 11, y: 4 }, { k: "drone", x: 1, y: 7 }, { k: "mail", x: 12, y: 9 }, { k: "plant", x: 7, y: 1 }];
      p = { x: 7, y: 6 };
    } else {
      W = 24; H = 7;
      const pos = [[5, 3], [11, 5], [16, 3], [21, 5]];
      npcs = ASK.map((a, i) => ({ ...a, x: pos[i][0], y: pos[i][1], face: "down", blink: 0 }));
      props = [{ k: "shelf", x: 2, y: 2 }, { k: "desk", x: 12, y: 5 }, { k: "drone", x: 17, y: 2 }, { k: "mail", x: 22, y: 5 }, { k: "plant", x: 9, y: 1 }, { k: "plant", x: 19, y: 6 }];
      p = { x: 1, y: 5 };
    }
    Object.assign(p, { rx: p.x, ry: p.y, face: "down", dir: 1, walk: 0 });
    solid = new Set([...npcs.map((n) => `${n.x},${n.y}`), ...props.filter((q) => q.k !== "drone").map((q) => `${q.x},${q.y}`)]);
    props.filter((q) => q.k === "shelf" || q.k === "desk").forEach((q) => solid.add(`${q.x + 1},${q.y}`));
    cvs.width = W * T; cvs.height = H * T;
    labelsEl.innerHTML = npcs.map((n) => `<span style="left:${((n.x + 0.5) / W) * 100}%;top:${((n.y - 0.15) / H) * 100}%">${esc(n.label)}</span>`).join("");
    closeTalk();
  }

  const free = (x, y) => x >= 0 && y >= 1 && x < W && y < H && !solid.has(`${x},${y}`);
  const near = () => npcs.find((n) => Math.abs(n.x - p.x) + Math.abs(n.y - p.y) === 1);
  function move(dx, dy) {
    if (talk) closeTalk();
    if (dx) { p.face = "side"; p.dir = dx; } else p.face = dy < 0 ? "up" : "down";
    if (!free(p.x + dx, p.y + dy)) return false;
    p.x += dx; p.y += dy; p.walk++;
    return true;
  }

  function openTalk(n) {
    talk = { npc: n, line: 0, shown: 0 };
    n.face = n.x > p.x ? "sideL" : n.x < p.x ? "side" : n.y > p.y ? "up" : "down";
    whoEl.textContent = `me @ ${n.label}`;
    moreEl.href = n.link || "#";
    dlg.hidden = false;
    textEl.textContent = "";
  }
  function advance() {
    if (!talk) { const n = near(); if (n) openTalk(n); return; }
    const full = talk.npc.lines[talk.line];
    if (talk.shown < full.length) { talk.shown = full.length; return; }
    talk.line++; talk.shown = 0;
    if (talk.line >= talk.npc.lines.length) closeTalk();
  }
  function closeTalk() { if (talk) talk.npc.face = "down"; talk = null; dlg.hidden = true; }
  moreEl.addEventListener("click", (e) => { e.preventDefault(); const l = talk?.npc.link; closeTalk(); if (l) scrollTo(l); });

  startGame = () => { active = true; startBtn.hidden = true; };
  startBtn.addEventListener("click", startGame);

  const KEYS = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  addEventListener("keydown", (e) => {
    if (!active || !visible || e.target.closest("input, textarea") || !$("#drawer").hidden) return;
    const k = e.key.toLowerCase();
    if (k === "escape") { if (talk) closeTalk(); else { active = false; startBtn.hidden = false; } return; }
    if (k === "e" || k === "enter" || k === " ") { e.preventDefault(); advance(); return; }
    if (!KEYS[k]) return;
    e.preventDefault(); target = null; talkTo = null;
    if (!e.repeat && !held.has(k)) { move(...KEYS[k]); lastStep = performance.now() + 60; }
    held.add(k);
  });
  addEventListener("keyup", (e) => held.delete(e.key.toLowerCase()));
  cvs.addEventListener("pointerdown", (e) => {
    if (!active) startGame();
    const r = cvs.getBoundingClientRect();
    const tx = Math.floor(((e.clientX - r.left) / r.width) * W), ty = Math.floor(((e.clientY - r.top) / r.height) * H);
    const n = npcs.find((q) => (q.x === tx && (q.y === ty || q.y === ty + 1)));
    if (n) {
      if (Math.abs(n.x - p.x) + Math.abs(n.y - p.y) === 1) { if (!talk) openTalk(n); else advance(); return; }
      talkTo = n;
      const spots = [[0, 1], [-1, 0], [1, 0], [0, -1]].map(([dx, dy]) => ({ x: n.x + dx, y: n.y + dy })).filter((s) => free(s.x, s.y));
      spots.sort((a, b) => Math.abs(a.x - p.x) + Math.abs(a.y - p.y) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)));
      target = spots[0] || null;
    } else { talkTo = null; target = { x: tx, y: ty }; }
  });
  dlg.addEventListener("pointerdown", (e) => { if (!e.target.closest("a")) { e.stopPropagation(); advance(); } });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (!visible) held.clear(); }).observe(cvs);
  addEventListener("resize", () => layout());

  /* ---- drawing ---- */
  function sprite(x, y, face, outfit, walking, blink) {
    const rows = (face === "up" ? SPR.up : face === "side" || face === "sideL" ? SPR.side : SPR.down).slice();
    const flip = face === "sideL";
    if (walking) {
      const lg = (face === "side" || face === "sideL" ? LEGS.side : LEGS.front)[walking - 1];
      rows[14] = lg[0]; rows[15] = lg[1];
    }
    const col = { H: "#3b2520", h: "#5e3a2f", S: "#f6d0b1", E: "#1c1424", B: "#f2a7a7", C: "#f4f2ff", F: "#f6d0b1", K: "#2e2838", D: outfit, d: shade(outfit, 0.72) };
    if (blink) col.E = col.S;
    const bob = walking ? 0 : 0;
    rows.forEach((row, ry) => {
      for (let rx = 0; rx < 16; rx++) {
        const ch = row[flip ? 15 - rx : rx];
        if (ch === ".") continue;
        ctx.fillStyle = col[ch]; ctx.fillRect(x + rx, y + ry - 4 + bob, 1, 1);
      }
    });
  }
  const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  function drawProp(q, t) {
    const X = q.x * T, Y = q.y * T;
    if (q.k === "shelf") {
      px(X + 1, Y - 6, 30, 22, "#5a3e2b"); px(X + 2, Y - 5, 28, 20, "#3b281c");
      const books = ["#c95f5f", "#5f86c9", "#e0b84f", "#6fae7c", "#a77fc9", "#e08a4a"];
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) px(X + 3 + i * 4.5, Y - 4 + r * 10, 3, 8 - (i % 3), books[(i + r * 2) % 6]);
      px(X + 2, Y + 4, 28, 1, "#5a3e2b");
    } else if (q.k === "desk") {
      px(X + 1, Y + 6, 30, 3, "#8a6a4a"); px(X + 3, Y + 9, 2, 7, "#5a442f"); px(X + 27, Y + 9, 2, 7, "#5a442f");
      px(X + 8, Y - 4, 16, 10, "#cfd6e6"); px(X + 9, Y - 3, 14, 8, "#1e2a4a");
      const blinkOn = Math.floor(t / 500) % 2;
      px(X + 10, Y - 2, 6, 1, "#7ee787"); px(X + 10, Y, 9, 1, "#79c0ff"); if (blinkOn) px(X + 10, Y + 2, 2, 1, "#ffffff");
      px(X + 14, Y + 6, 4, 1, "#9aa3b8");
    } else if (q.k === "drone") {
      const hov = Math.round(Math.sin(t / 250) * 1.5);
      const spin = Math.floor(t / 60) % 2;
      px(X + 4, Y + 6 + hov, 8, 3, "#3a3f4a"); px(X + 7, Y + 9 + hov, 2, 1, "#7ee787");
      px(X + 2, Y + 5 + hov, 1, 2, "#6b7280"); px(X + 13, Y + 5 + hov, 1, 2, "#6b7280");
      px(spin ? X : X + 1, Y + 4 + hov, spin ? 5 : 3, 1, "#c8ccd6"); px(spin ? X + 11 : X + 12, Y + 4 + hov, spin ? 5 : 3, 1, "#c8ccd6");
      px(X + 5, Y + 14, 6, 1, "rgba(0,0,0,.35)");
    } else if (q.k === "mail") {
      px(X + 7, Y + 6, 2, 10, "#6b7280"); px(X + 2, Y - 1, 12, 8, "#c95f5f"); px(X + 2, Y - 1, 12, 2, "#e07b7b");
      px(X + 4, Y + 2, 8, 2, "#2e2838"); px(X + 13, Y - 4, 1, 5, "#e0b84f"); px(X + 13, Y - 4, 3, 2, "#e0b84f");
    } else if (q.k === "plant") {
      px(X + 5, Y + 9, 6, 6, "#b5673f"); px(X + 4, Y + 8, 8, 2, "#c97a50");
      px(X + 7, Y + 1, 2, 8, "#4f8f5a"); px(X + 3, Y + 2, 4, 3, "#6fae7c"); px(X + 9, Y, 4, 3, "#6fae7c"); px(X + 4, Y + 5, 3, 2, "#4f8f5a"); px(X + 9, Y + 4, 3, 2, "#4f8f5a");
    }
  }

  function draw(t) {
    px(0, 0, W * T, H * T, termBg);
    ctx.fillStyle = "rgba(255,255,255,.07)";
    for (let x = 0; x < W; x++) for (let y = 1; y < H; y++) ctx.fillRect(x * T + 8, y * T + 8, 1, 1);
    // draw everything sorted by y for depth
    const things = [
      ...props.map((q) => ({ y: q.k === "drone" ? q.y - 1 : q.y, d: () => drawProp(q, t) })),
      ...npcs.map((n) => ({ y: n.y, d: () => {
        if (t > n.blink) n.blinkUntil = 0;
        if (!n.blinkUntil && Math.random() < 0.004) { n.blinkUntil = t + 140; n.blink = t + 140; }
        const nearMe = talk?.npc === n || near() === n;
        let face = n.face;
        if (nearMe && !talk) face = n.x > p.x ? "sideL" : n.x < p.x ? "side" : n.y > p.y ? "up" : "down";
        sprite(n.x * T, n.y * T, face, n.outfit, 0, n.blinkUntil > t);
      } })),
      { y: p.ry, d: () => {
        const moving = Math.abs(p.x - p.rx) + Math.abs(p.y - p.ry) > 0.05;
        const frame = moving ? (Math.floor(t / 110) % 2) + 1 : 0;
        sprite(Math.round(p.rx * T), Math.round(p.ry * T), p.face === "side" && p.dir < 0 ? "sideL" : p.face, "#b8b2ee", frame, false);
      } },
    ].sort((a, b) => a.y - b.y);
    things.forEach((o) => o.d());

    // prompt bubble
    const n = !talk && active ? near() : null;
    prompt.hidden = !n;
    if (n) { prompt.style.left = `${((n.x + 0.5) / W) * 100}%`; prompt.style.top = `${((n.y - 0.9) / H) * 100}%`; }

    // typewriter
    if (talk) {
      const full = talk.npc.lines[talk.line];
      if (talk.shown < full.length && t - frameT > 18) { talk.shown += 1; frameT = t; }
      textEl.textContent = full.slice(0, talk.shown);
    }
  }

  function loop(t) {
    if (visible) {
      layout();
      const dt = 1 - Math.pow(0.001, 1 / 60 * 6);
      p.rx += (p.x - p.rx) * dt * 1.6; p.ry += (p.y - p.ry) * dt * 1.6;
      if (Math.abs(p.x - p.rx) < 0.02) p.rx = p.x; if (Math.abs(p.y - p.ry) < 0.02) p.ry = p.y;
      if (active && t - lastStep > 150) {
        const k = [...held].pop();
        if (k) { move(...KEYS[k]); lastStep = t; }
        else if (target) {
          const dx = Math.sign(target.x - p.x), dy = Math.sign(target.y - p.y);
          if (!dx && !dy) { target = null; if (talkTo && near() === talkTo) openTalk(talkTo); talkTo = null; }
          else if (!(dx && move(dx, 0)) && !(dy && move(0, dy))) { target = null; if (talkTo && near() === talkTo) openTalk(talkTo); talkTo = null; }
          lastStep = t;
        }
      }
      draw(t);
    }
    requestAnimationFrame(loop);
  }
  layout();
  requestAnimationFrame(loop);
}

/* ================= WORK (bento) ================= */
function renderWork() {
  const spans = ["t-span-7 t-tall", "t-span-5", "t-span-5", "t-span-7"];
  const tiles = BUILDS.map((b, i) => {
    const steps = filled(b).map((s) => `<i class="${isDraft(b.process[s.key]) ? "" : "on"}" title="${s.label}"></i>`).join("");
    return `
    <button class="tile proj ${spans[i] || "t-span-6"}" type="button" data-open="${esc(b.id)}">
      <span class="proj__path"><span>~/projects/${esc(b.id)}</span><span>${esc(b.year)}</span></span>
      <h3>${esc(b.title)}</h3>
      ${b.badge ? `<span class="badge">★ ${esc(b.badge)}</span>` : ""}
      <p class="proj__pitch">${esc(b.pitch)}</p>
      <div class="proj__meta">${(b.tech || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
      ${i === 0 ? `<ol class="proj__preview">${filled(b).map((s, k) => `<li><span>0${k + 1}</span><b>${s.label}</b><em>${esc(b.process[s.key].replace(/\[DRAFT:?[^\]]*\]/gi, "").trim() || s.hint)}</em></li>`).join("")}</ol>` : ""}
      <div class="proj__foot"><span class="proj__steps" aria-label="process write-up">${steps}</span><span class="proj__open">read the process →</span></div>
    </button>`;
  });
  tiles.push(`
    <article class="tile tile--dark t-span-5">
      <p class="tile__label mono">$ cat how-i-work.md</p>
      <ol class="mono" style="margin:0;padding-left:20px;font-size:14px;line-height:2">
        ${STAGES.map((s) => `<li><b>${s.label}</b> <span style="color:var(--term-muted)">— ${s.hint.toLowerCase()}</span></li>`).join("")}
      </ol>
      <p style="margin:14px 0 0;font-size:14px;color:var(--term-muted)">Every case study follows these steps, so you can see decisions and trade-offs, not just the final result.</p>
    </article>`);
  $("#bento-work").innerHTML = tiles.join("");
  $$("[data-open]").forEach((el) => el.addEventListener("click", () => openDrawer(el.dataset.open, el)));
}

/* ================= DRAWER ================= */
let lastFocus = null;
function openDrawer(id, from) {
  const b = BUILDS.find((x) => x.id === id);
  if (!b) return;
  lastFocus = from || document.activeElement;
  const names = { github: "source code", itch: "play", live: "live site", article: "article", linkedin: "linkedin post", video: "video" };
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
  $("#skills-tile").innerHTML = `<p class="tile__label mono">$ skills --list</p><div class="skills">` +
    SKILLS.map((g, i) => `<h3>${esc(g.group)}</h3><ul class="${i === 0 ? "core" : ""}">${g.items.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`).join("") + `</div>`;
}

/* ================= BOOT ================= */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMenu();
  initText();
  initTerminal();
  initAsk();
  renderWork();
  initDrawer();
  renderLab();
  loadGitHub();
  renderSkills();
  $$("#xp-tabs button").forEach((b) => b.addEventListener("click", () => renderXp(b.dataset.type)));
  renderXp();
});
