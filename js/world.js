/* ============================================================
   nadiia.world — a small top-down pixel meadow.
   One character (me) walks around and visits a few objects.
   Visiting all of them fills the inventory.
   All art is drawn in code (no image files).
   ============================================================ */
import { WORLD } from "./config.js";

const T = 16;           // tile size in pixels
const W = 24, H = 7;    // world size in tiles

/* obj = the tile the object stands on, tag = label position (tiles) */
const OBJECTS = {
  studies: { obj: [3, 2] },   // small Kumpula campus building (tiles 2–4, rows 0–2)
  laptop:  { obj: [11, 2] },
  arcade:  { obj: [20, 2] },
  bag:     { obj: [7, 5] },
  mailbox: { obj: [16, 5] },
};
const ORDER = ["studies", "laptop", "arcade", "bag", "mailbox"];
const CAMPUS = [[2, 0], [3, 0], [4, 0], [2, 1], [3, 1], [4, 1], [2, 2], [4, 2]];

/* ---------------- character (black outfit) ---------------- */
const GIRL = {
  down: [
    "................", ".....hHHHHh.....", "....HHHHHHHH....", "...HHHHHHHHHH...",
    "...HHHSSSSHHH...", "...HHSSSSSSHH...", "...HSSESSESSH...", "...HSSESSESSH...",
    "...HSBSSSSBSH...", "...HHSSSSSSHH...", "...HHHDDDDHHH...", "....HDDDDDDH....",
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
    "...HHHHSSSBSS...", "...HHHHHSSSS....", "...HHHHDDDD.....", "....HHDDDDDS....",
    ".....HDDDDDS....", ".....dddddd.....", "......F..F......", "......K..K......",
  ],
};
const LEGS = {
  front: [["......F..K......", "......K........."], ["......K..F......", ".........K......"]],
  side: [[".....F...F......", ".....K....K....."], ["......FF........", "......KK........"]],
};
const GIRL_COL = { H: "#4a2e26", h: "#6e4536", S: "#f6d0b1", E: "#1c1424", B: "#f2a7a7", F: "#f6d0b1", K: "#111114", D: "#26262c", d: "#17171b" };

/* ---------------- 12×12 icons for the inventory ---------------- */
const ICONS = {
  studies: {
    rows: ["............", "............", ".AAAAAAAAAA.", ".WWWWWWWWWW.", ".WbbWbbWbbW.", ".WWWWWWWWWW.", ".WbbWbbWbbW.", ".WWWWWWWWWW.", ".WWWdddWWWW.", ".WWWdgdWWWW.", ".WWWdgdWWWW.", "............"],
    col: { A: "#a3a9b1", W: "#e8e6e0", b: "#7a5560", d: "#b98a5a", g: "#8a6470" } },
  laptop: {
    rows: ["............", "..GGGGGGGG..", "..GBBBBBBG..", "..GBggBBBG..", "..GBBBggBG..", "..GBgBBBBG..", "..GGGGGGGG..", ".SSSSSSSSSS.", "SSSSSSSSSSSS", ".ssssssssss.", "............", "............"],
    col: { G: "#4b5563", B: "#2a1118", g: "#ffd45a", S: "#c8ccd6", s: "#9aa1b0" } },
  arcade: {
    rows: ["............", "............", "..PPPPPPPP..", ".PPPPPPPPPP.", "PPLPPPPPRPPP", "PLLLPPPRPRPP", "PPLPPPPPRPPP", "PPPPPPPPPPPP", "PPP......PPP", ".P........P.", "............", "............"],
    col: { P: "#5b5f73", L: "#e6d6d2", R: "#e06c75" } },
  bag: {
    rows: ["............", "...WW.WW....", "...WkWWkW...", "..bbbbbbbb..", ".BBBBBBBBBB.", ".BBBBBBBBBB.", ".BBBBGGBBBB.", ".BBBBGGBBBB.", ".BBBBBBBBBB.", ".BBBBBBBBBB.", "..bbbbbbbb..", "............"],
    col: { W: "#f3ead2", k: "#9a8b68", B: "#9a6b45", b: "#6e4a2f", G: "#e0b84f" } },
  mailbox: {
    rows: ["............", "............", ".WWWWWWWWWW.", ".kWWWWWWWWk.", ".WkWWWWWWkW.", ".WWkWWWWkWW.", ".WWWkRRkWWW.", ".WWWWRRWWWW.", ".WWWWWWWWWW.", ".WWWWWWWWWW.", "............", "............"],
    col: { W: "#f3ead2", k: "#b5a88a", R: "#c0504d" } },
};
function drawIcon(ctx, id, x, y) {
  const ic = ICONS[id];
  ic.rows.forEach((r, j) => { for (let i = 0; i < 12; i++) { const c = r[i]; if (c !== ".") { ctx.fillStyle = ic.col[c]; ctx.fillRect(x + i, y + j, 1, 1); } } });
}

/* ---------------- ground = dark "terminal" floor (tinted per theme) ---------------- */
const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function paintGround() {
  const c = document.createElement("canvas");
  c.width = W * T; c.height = H * T;
  const g = c.getContext("2d");
  g.fillStyle = cssVar("--game-floor") || "#2b2b2e"; g.fillRect(0, 0, W * T, H * T);
  g.fillStyle = "rgba(255,255,255,.07)";
  for (let x = 8; x < W * T; x += 16) for (let y = 8; y < H * T; y += 16) g.fillRect(x, y, 1, 1);
  return c;
}

/* ---------------- main ---------------- */
export function initWorld({ scrollTo, reduced }) {
  const $ = (id) => document.getElementById(id);
  const cvs = $("ask-canvas"), ctx = cvs.getContext("2d"), stage = cvs.parentElement;
  const labelsEl = $("ask-labels"), prompt = $("ask-prompt"), dlg = $("ask-dialog");
  const whoEl = $("ask-who"), textEl = $("ask-text"), moreEl = $("ask-more"), startBtn = $("ask-start");
  const invEl = $("inv"), toastEl = $("ask-toast");

  let VW = 0, VH = H, camX = 0, camY = 0;
  const cache = {};
  const isNight = () => document.documentElement.dataset.theme === "night";

  const solid = new Set();
  for (let x = 0; x < W; x++) { solid.add(`${x},-1`); solid.add(`${x},${H}`); }
  ORDER.forEach((id) => solid.add(OBJECTS[id].obj.join(",")));
  CAMPUS.forEach(([x, y]) => solid.add(`${x},${y}`));
  const free = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !solid.has(`${x},${y}`);

  const p = { x: 12, y: 4, rx: 12, ry: 4, face: "down", dir: 1 };
  const seen = new Set();
  let active = false, visible = true, lastStep = 0, path = [], pending = null;
  let talk = null, typeT = 0, finished = false;
  const dust = [], held = new Set();

  /* labels + inventory */
  labelsEl.innerHTML = ORDER.map((id) => `<span data-id="${id}">${WORLD.places[id].title}</span>`).join("");
  const labelEls = Object.fromEntries([...labelsEl.children].map((el) => [el.dataset.id, el]));
  invEl.innerHTML = ORDER.map((id) => `<span class="inv__slot" data-id="${id}" title="${WORLD.places[id].title}"><canvas width="14" height="14"></canvas></span>`).join("") + `<span class="inv__count" id="inv-count">0/${ORDER.length}</span>`;
  invEl.querySelectorAll("canvas").forEach((c) => drawIcon(c.getContext("2d"), c.parentElement.dataset.id, 1, 1));
  const updateInv = () => {
    invEl.querySelectorAll(".inv__slot").forEach((s) => s.classList.toggle("got", seen.has(s.dataset.id)));
    $("inv-count").textContent = `${seen.size}/${ORDER.length}`;
  };
  let toastTimer;
  const toast = (msg) => { toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1500); };

  function resize() {
    const vw = stage.clientWidth < 620 ? 13 : W;
    if (vw !== VW) { VW = vw; cvs.width = VW * T; cvs.height = VH * T; }
  }
  const nearObj = () => ORDER.find((id) => { const [ox, oy] = OBJECTS[id].obj; return Math.abs(ox - p.x) <= 1 && Math.abs(oy - p.y) <= 1; });

  function step(dx, dy) {
    if (dx) { p.face = "side"; p.dir = dx; } else p.face = dy < 0 ? "up" : "down";
    if (!free(p.x + dx, p.y + dy)) return false;
    p.x += dx; p.y += dy;
    if (!reduced) for (let i = 0; i < 2; i++) dust.push({ x: p.x * T + 8 - dx * 6 + (Math.random() * 6 - 3), y: p.y * T + 14, life: 1 });
    return true;
  }
  function findPath(tx, ty) {
    const key = (x, y) => `${x},${y}`;
    const prev = new Map([[key(p.x, p.y), null]]);
    const q = [[p.x, p.y]];
    while (q.length) {
      const [x, y] = q.shift();
      if (x === tx && y === ty) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (!prev.has(k) && free(nx, ny)) { prev.set(k, [x, y]); q.push([nx, ny]); }
      }
    }
    if (!prev.has(key(tx, ty))) return [];
    const out = []; let cur = [tx, ty];
    while (cur && !(cur[0] === p.x && cur[1] === p.y)) { out.unshift(cur); cur = prev.get(key(...cur)); }
    return out;
  }
  function goTo(id) {
    if (nearObj() === id) { openObj(id); return; }
    const [ox, oy] = OBJECTS[id].obj;
    const spots = [[0, 1], [-1, 0], [1, 0], [0, -1], [-1, 1], [1, 1]].map(([dx, dy]) => [ox + dx, oy + dy]).filter(([x, y]) => free(x, y));
    let best = [];
    for (const s of spots) { const pth = findPath(...s); if (pth.length && (!best.length || pth.length < best.length)) best = pth; }
    path = best; pending = id;
  }

  /* dialogue */
  const moreLabel = moreEl.textContent;
  function openDialog(who, lines, link, onEnd, label) {
    talk = { lines, i: 0, shown: 0, onEnd };
    whoEl.textContent = who;
    moreEl.hidden = !link;
    moreEl.textContent = label || moreLabel;
    if (link) { moreEl.href = link; moreEl.target = link.startsWith("#") || link.startsWith("mailto") ? "" : "_blank"; }
    dlg.hidden = false; textEl.textContent = "";
  }
  function openObj(id) {
    const pl = WORLD.places[id];
    const [ox, oy] = OBJECTS[id].obj;
    if (ox !== p.x) { p.face = "side"; p.dir = Math.sign(ox - p.x); } else p.face = oy < p.y ? "up" : "down";
    openDialog(pl.title, pl.lines, pl.link, () => {
      if (seen.has(id)) return;
      seen.add(id); updateInv(); toast(`${pl.title} ✓`);
      if (seen.size === ORDER.length && !finished) { finished = true; setTimeout(() => openDialog("Nadiia", WORLD.outro, WORLD.end?.link || WORLD.places.mailbox.link, null, WORLD.end?.label), 700); }
    });
  }
  function advance() {
    if (!talk) { const id = nearObj(); if (id) openObj(id); return; }
    const full = talk.lines[talk.i];
    if (talk.shown < full.length) { talk.shown = full.length; return; }
    talk.i++; talk.shown = 0;
    if (talk.i >= talk.lines.length) closeDialog(true);
  }
  function closeDialog(done) { const t = talk; talk = null; dlg.hidden = true; if (done && t?.onEnd) t.onEnd(); }
  moreEl.addEventListener("click", (e) => {
    const href = moreEl.getAttribute("href");
    closeDialog(true);
    if (href.startsWith("#")) { e.preventDefault(); scrollTo(href); }
  });
  dlg.addEventListener("pointerdown", (e) => { if (!e.target.closest("a")) { e.stopPropagation(); advance(); } });

  function start() {
    if (active) return;
    active = true; startBtn.hidden = true;
    if (!seen.size && !finished) openDialog("Nadiia", WORLD.intro, null);
  }
  startBtn.addEventListener("click", start);

  /* input — physical keys (e.code), so any keyboard layout works */
  const MOVE = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
  const ACT = new Set(["KeyE", "Enter", "Space", "NumpadEnter"]);
  addEventListener("keydown", (e) => {
    if (!active || !visible || e.target.closest?.("input, textarea") || !$("drawer").hidden) return;
    if (e.code === "Escape") { if (talk) closeDialog(false); else { active = false; startBtn.hidden = false; } return; }
    if (ACT.has(e.code)) { e.preventDefault(); advance(); return; }
    if (!MOVE[e.code]) return;
    e.preventDefault();
    if (talk) closeDialog(false);
    path = []; pending = null;
    if (!e.repeat && !held.has(e.code)) { step(...MOVE[e.code]); lastStep = performance.now() + 70; }
    held.add(e.code);
  });
  addEventListener("keyup", (e) => held.delete(e.code));
  addEventListener("blur", () => held.clear());
  cvs.addEventListener("pointerdown", (e) => {
    if (!active) { start(); return; }
    if (talk) { advance(); return; }
    const rc = cvs.getBoundingClientRect();
    const wx = Math.floor((((e.clientX - rc.left) / rc.width) * VW * T + camX) / T);
    const wy = Math.floor((((e.clientY - rc.top) / rc.height) * VH * T + camY) / T);
    const id = (wx >= 2 && wx <= 4 && wy <= 2) ? "studies" : ORDER.find((k) => { const [ox, oy] = OBJECTS[k].obj; return wx === ox && (wy === oy || wy === oy - 1); });
    if (id) goTo(id);
    else { pending = null; path = findPath(Math.max(0, Math.min(W - 1, wx)), Math.max(0, Math.min(H - 1, wy))); }
  });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (!visible) held.clear(); }).observe(cvs);
  addEventListener("resize", resize);

  /* ---------------- drawing (screen space) ---------------- */
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x - camX), Math.round(y - camY), w, h); };

  function drawObj(id, t, night, P) {
    const [ox, oy] = OBJECTS[id].obj, X = ox * T, Y = oy * T;
    if (id !== "studies") r(X + 2, Y + 13, 12, 3, P.shadow);
    if (id === "studies") {
      // Exactum (Kumpula): whitened concrete block + aluminium grid, warm wood at the entrance
      const B = 2 * T;
      r(B + 1, 44, 46, 3, P.shadow);
      r(B, 12, 48, 2, "#b9bcc2");                                   // roof edge
      r(B + 1, 14, 46, 31, "#e8e6e0");                              // whitened concrete
      for (let y = 18; y < 44; y += 4) r(B + 1, y, 46, 1, "#d9d6cf"); // block courses
      for (let gx = B + 4; gx <= B + 39; gx += 7) for (const gy of [17, 26]) {
        r(gx, gy, 6, 7, "#a3a9b1");                                 // aluminium frame
        r(gx + 1, gy + 1, 4, 5, night ? ((gx + gy) % 3 ? "#ffd98a" : "#3a2a2e") : "#7a5560");
        if (!night) r(gx + 1, gy + 1, 1, 2, "#a8838c");
      }
      r(B + 16, 34, 16, 11, "#a3a9b1");                             // entrance frame
      r(B + 17, 35, 14, 10, "#b98a5a"); r(B + 17, 35, 14, 1, "#d1a575"); // wood
      r(B + 20, 37, 8, 8, night ? "#ffd98a" : "#8a6470"); r(B + 24, 37, 1, 8, "#a3a9b1"); // glass doors
    } else if (id === "laptop") {
      r(X, Y + 9, 16, 6, "#3b3b44"); r(X + 1, Y + 10, 14, 4, "#474752");
      r(X + 3, Y + 1, 10, 8, "#4b5563"); r(X + 4, Y + 2, 8, 6, "#2a1118");
      const f = Math.floor(t / 400) % 3;
      r(X + 5, Y + 3, 4 + f, 1, "#ffd45a"); r(X + 5, Y + 5, 5 - f, 1, "#f29db2"); if (Math.floor(t / 500) % 2) r(X + 5, Y + 7, 1, 1, "#ffffff");
      r(X + 2, Y + 9, 12, 2, "#c8ccd6");
    } else if (id === "arcade") {
      r(X + 2, Y - 6, 12, 20, "#2f2c40"); r(X + 2, Y - 8, 12, 3, "#ff7ab6");
      r(X + 4, Y - 3, 8, 7, "#101018");
      const f = Math.floor(t / 220) % 4;
      r(X + 5 + f, Y - 1, 2, 2, "#ffd45a"); r(X + 10 - f, Y + 2, 1, 1, "#ff7ab6");
      r(X + 3, Y + 6, 10, 2, "#45405a"); r(X + 5, Y + 6, 1, 1, "#e06c75"); r(X + 9, Y + 6, 1, 1, "#ffd45a");
    } else if (id === "bag") {
      r(X + 1, Y + 8, 14, 6, "#3b3b44"); r(X + 1, Y + 10, 14, 1, "#474752");
      r(X + 3, Y + 3, 10, 8, "#9a6b45"); r(X + 3, Y + 3, 10, 3, "#6e4a2f"); r(X + 7, Y + 5, 2, 2, "#e0b84f");
      r(X + 4, Y, 3, 3, "#f3ead2"); r(X + 8, Y - 1, 3, 4, "#f3ead2");
    } else if (id === "mailbox") {
      r(X + 7, Y + 4, 2, 11, "#6b7280"); r(X + 2, Y - 4, 12, 9, "#c95f5f"); r(X + 2, Y - 4, 12, 2, "#e07b7b");
      r(X + 4, Y, 8, 2, "#2e2838");
      const up = seen.has("mailbox") ? 0 : 1;
      r(X + 13, Y - 8 + (up ? 0 : 4), 1, 6, "#e0b84f"); r(X + 13, Y - 8 + (up ? 0 : 4), 3, 2, "#e0b84f");
    }
  }

  function girl(t) {
    const moving = Math.abs(p.x - p.rx) + Math.abs(p.y - p.ry) > 0.06;
    const frame = moving ? (Math.floor(t / 120) % 2) + 1 : 0;
    const rows = GIRL[p.face].slice();
    if (frame) { const lg = (p.face === "side" ? LEGS.side : LEGS.front)[frame - 1]; rows[14] = lg[0]; rows[15] = lg[1]; }
    const flip = p.face === "side" && p.dir < 0;
    const blink = (t % 4200) < 130;
    const bx = Math.round(p.rx * T - camX), by = Math.round(p.ry * T - camY) - 4 - (frame === 1 ? 1 : 0);
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(bx + 4, Math.round(p.ry * T - camY) + 14, 8, 2);
    ctx.fillStyle = "rgba(255,255,255,.2)";
    rows.forEach((row, ry) => {
      for (let rx = 0; rx < 16; rx++) {
        if (row[flip ? 15 - rx : rx] === ".") continue;
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = rx + ox, ny = ry + oy;
          const nb = ny >= 0 && ny < 16 && nx >= 0 && nx < 16 ? rows[ny][flip ? 15 - nx : nx] : ".";
          if (nb === ".") ctx.fillRect(bx + nx, by + ny, 1, 1);
        }
      }
    });
    rows.forEach((row, ry) => {
      for (let rx = 0; rx < 16; rx++) {
        const ch = row[flip ? 15 - rx : rx];
        if (ch === ".") continue;
        ctx.fillStyle = blink && ch === "E" ? GIRL_COL.S : GIRL_COL[ch];
        ctx.fillRect(bx + rx, by + ry, 1, 1);
      }
    });
  }

  function drone(t) {
    const x = 13 * T + Math.sin(t / 3100) * 120, y = 2.6 * T + Math.sin(t / 1550) * 18;
    const sp = Math.floor(t / 45) % 2;
    r(x + 1, y + 26, 10, 2, "rgba(0,0,0,.35)");                    // shadow on the floor
    r(x, y, 12, 3, "#a3a9b1"); r(x + 4, y + 3, 4, 2, "#80868f"); r(x + 5, y + 4, 2, 1, "#ffd45a");
    r(x - 1, y - 1, 1, 2, "#80868f"); r(x + 12, y - 1, 1, 2, "#80868f");
    r(x - 3 + sp, y - 2, 5 - sp * 2, 1, "#c8ccd6"); r(x + 10 + sp, y - 2, 5 - sp * 2, 1, "#c8ccd6");
  }

  function glow(x, y, rad, rgb, a) {
    const gx = x - camX, gy = y - camY;
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, rad);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);
  }

  function draw(t) {
    const night = isNight(), P = { shadow: "rgba(0,0,0,.35)" };
    const key = document.documentElement.dataset.theme || "day";
    cache[key] ||= paintGround();
    const tx = p.rx * T + 8 - (VW * T) / 2;
    camX = Math.round(Math.max(0, Math.min(W * T - VW * T, tx))); camY = 0;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cache[key], -camX, -camY);

    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i]; d.life -= 0.06; d.y -= 0.15;
      if (d.life <= 0) { dust.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(255,255,255,${d.life * 0.3})`; ctx.fillRect(Math.round(d.x - camX), Math.round(d.y - camY), 1, 1);
    }
    // depth-sorted: objects, trees, player
    const things = [
      ...ORDER.map((id) => ({ y: OBJECTS[id].obj[1], d: () => drawObj(id, t, night, P) })),
      { y: p.ry + 0.01, d: () => girl(t) },
    ].sort((a, b) => a.y - b.y);
    things.forEach((o) => o.d());
    drone(t);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    glow(11 * T + 8, 2 * T + 6, 30, "121,192,255", 0.16);
    glow(20 * T + 8, 2 * T - 2, 26, "255,122,182", 0.14);
    if (night) glow(3 * T + 8, 2 * T + 6, 30, "255,214,140", 0.16);
    ctx.restore();

    // overlays follow the camera
    const sx = 100 / (VW * T), sy = 100 / (VH * T);
    ORDER.forEach((id) => {
      const [ox, oy] = OBJECTS[id].obj, el = labelEls[id];
      const top = id === "studies" ? 0.82 : id === "arcade" || id === "mailbox" ? oy - 0.65 : oy - 0.2;
      const left = id === "studies" ? 2.45 * T : ox * T + 8;
      el.style.left = `${(left - camX) * sx}%`; el.style.top = `${(top * T - camY) * sy}%`;
      el.classList.toggle("got", seen.has(id));
      el.hidden = id === "studies";
    });
    const near = active && !talk ? nearObj() : null;
    prompt.hidden = !near;
    if (near) { prompt.style.left = `${(p.rx * T + 8 - camX) * sx}%`; prompt.style.top = `${(p.ry * T - 6 - camY) * sy}%`; }
    if (talk) {
      const full = talk.lines[talk.i];
      if (talk.shown < full.length && t - typeT > 16) { talk.shown = reduced ? full.length : talk.shown + 1; typeT = t; }
      textEl.textContent = full.slice(0, talk.shown);
    }
  }

  function loop(t) {
    if (visible) {
      p.rx += (p.x - p.rx) * 0.28; p.ry += (p.y - p.ry) * 0.28;
      if (Math.abs(p.x - p.rx) < 0.02) p.rx = p.x;
      if (Math.abs(p.y - p.ry) < 0.02) p.ry = p.y;
      if (active && !talk && t - lastStep > 140) {
        const code = [...held].pop();
        if (code) { step(...MOVE[code]); lastStep = t; }
        else if (path.length) {
          const [nx, ny] = path.shift();
          if (!step(nx - p.x, ny - p.y)) path = [];
          lastStep = t;
          if (!path.length && pending) { const id = pending; pending = null; if (nearObj() === id) setTimeout(() => openObj(id), 160); }
        }
      }
      draw(t);
    }
    requestAnimationFrame(loop);
  }

  resize(); updateInv();
  requestAnimationFrame(loop);
  return start;
}
