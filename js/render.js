/* Pure HTML builders shared by main.js (in the browser) and
   tools/prerender.mjs (writes the same markup into index.html).
   No DOM access and no imports here, so both can load it. */

export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function makeRender(C) {
  const stagesOf = (p) => C.STAGES.filter((s) => (p.process?.[s.key] || "").trim());
  const all = () => [...C.CASES, ...C.BUILDS];
  const find = (id) => all().find((p) => p.id === id);
  const STATUS = { "in-progress": "In progress", "re-evaluating": "Re-evaluating the model", hackathon: "Hackathon project", released: "Released", done: "Done", paused: "Paused" };
  const LINKS = { github: "Code on GitHub", live: "Live site", dashboard: "Dashboard", notebook: "Notebook", article: "Metropolia blog post", linkedin: "LinkedIn post", itch: "Play it", video: "Video" };
  const ext = (u) => (/^https?:/.test(u) ? ` target="_blank" rel="noopener"` : "");

  /* results under the hero: short sentences, each opens its study */
  const findings = () => {
    const marked = (f) => {
      const i = f.mark ? f.text.indexOf(f.mark) : -1;
      return i < 0 ? esc(f.text) : `${esc(f.text.slice(0, i))}<mark>${esc(f.mark)}</mark>${esc(f.text.slice(i + f.mark.length))}`;
    };
    const parts = C.FINDINGS.map((f) => `<a href="#case-${esc(f.open)}" data-open="${esc(f.open)}">${marked(f)}</a>`);
    const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts.join("");
    return `${esc(C.FINDINGS_LEAD)} ${list}.`;
  };

  /* case studies as a table: every study has the same fields */
  const cases = () => `
    <div class="ledger__head" aria-hidden="true"><span>Study</span><span>Question</span><span>What came out</span></div>
    ${C.CASES.map((p) => `
    <a class="ledger__row${p.status === "in-progress" ? " is-open" : ""}" href="#case-${esc(p.id)}" data-open="${esc(p.id)}">
      <span class="ledger__study"><b>${esc(p.title)}</b><small>${esc(p.kind)}, ${esc(p.year)}</small></span>
      <span class="ledger__ask">${esc(p.ask)}</span>
      <span class="ledger__result">${esc(p.result)}</span>
    </a>`).join("")}`;

  /* screenshots: media without a stage go under the pitch, the rest inside their stage */
  const shot = (m) => `
      <figure class="shot"><a href="${esc(m.src)}" target="_blank" rel="noopener" title="Open full size"><img src="${esc(m.src)}" alt="${esc(m.alt)}" width="${m.w}" height="${m.h}" loading="lazy" decoding="async" /></a>${m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ""}</figure>`;
  const shots = (list) => (!list.length ? "" : list.length === 1 ? shot(list[0]) : `<div class="shots">${list.map(shot).join("")}</div>`);
  const mediaFor = (p, stage) => (p.media || []).filter((m) => (m.stage || null) === stage);

  const builds = () => C.BUILDS.map((p) => `
    <li><a href="#case-${esc(p.id)}" data-open="${esc(p.id)}"${p.media?.length ? ` class="has-thumb"` : ""}>
      <span class="builds__text"><b>${esc(p.title)}</b>${p.badge ? `<em class="mark">${esc(p.badge)}</em>` : ""}
      <span>${esc(p.pitch)}</span>
      <small>${esc(p.kind)}, ${esc(p.year)}</small></span>${p.media?.length ? `
      <img class="builds__thumb" src="${esc(p.media[0].src)}" alt="" width="${p.media[0].w}" height="${p.media[0].h}" loading="lazy" decoding="async" />` : ""}
    </a></li>`).join("");

  /* full study: used in the drawer and, prerendered, as plain articles without JS */
  const page = (p, h = "h2") => {
    const facts = [["Role", p.role], ["Team", p.team], ["Status", STATUS[p.status] || p.status], ["When", p.year], ["Tools", (p.stack || []).join(", ")], ["Result", p.result]].filter(([, v]) => v);
    const links = Object.entries(p.links || {}).filter(([, u]) => u);
    return `
    <${h} class="dl__title" id="title-${esc(p.id)}">${esc(p.title)}</${h}>
    <p class="dl__pitch">${esc(p.pitch)}</p>${shots(mediaFor(p, null))}
    <dl class="dl__facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    ${links.length ? `<p class="dl__links">${links.map(([k, u]) => `<a href="${esc(u)}"${ext(u)}>${LINKS[k] || k}</a>`).join("")}</p>` : ""}
    <ol class="dl__stages">${stagesOf(p).map((s, i) => `
      <li class="dl__stage"><span class="dl__num" aria-hidden="true">${i + 1}</span><h3>${esc(p.labels?.[s.key] || s.label)}</h3>
        <p>${esc(p.process[s.key])}</p>${shots(mediaFor(p, s.key))}</li>`).join("")}
    </ol>`;
  };
  const pages = () => all().map((p) => `<article class="case-page" id="case-${esc(p.id)}">${page(p)}</article>`).join("");

  const notes = () => C.NOTES.map((n) => `
    <li><a href="${esc(n.url)}"${ext(n.url)}><time>${esc(n.date)}</time><b>${esc(n.title)}</b></a>${n.blurb ? `<p>${esc(n.blurb)}</p>` : ""}</li>`).join("");

  const lab = () => C.LAB.map((x) => `
    <li>${x.url ? `<a href="${esc(x.url)}"${ext(x.url)}>${esc(x.title)}</a>` : `<b>${esc(x.title)}</b>`}
      <span>${esc(x.note)}</span></li>`).join("");

  const skills = () => `<dl class="skills">` +
    C.SKILLS.map((g) => `<div><dt>${esc(g.group)}</dt><dd>${g.items.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</dd></div>`).join("") +
    `</dl>`;

  const XP = { work: "Work", education: "Education", volunteer: "Volunteering" };
  /* all groups are in the markup; with JS, tabs show one at a time */
  const xp = () => Object.entries(XP).map(([type, label], i) => `
    <div class="xp__group${i ? "" : " is-active"}" id="xp-${type}" data-type="${type}" role="tabpanel"><h3>${label}</h3><ol>${C.TIMELINE.filter((t) => t.type === type).map((q) => `
      <li><span class="xp__what"><b>${esc(q.title)}</b>${q.url ? `<a href="${esc(q.url)}"${ext(q.url)}>${esc(q.org)}</a>` : esc(q.org)}</span><time>${esc(q.period)}</time></li>`).join("")}</ol></div>`).join("");

  const contactLinks = () => {
    const L = C.PROFILE.links;
    return [["Download CV (PDF)", C.PROFILE.cv], ["GitHub", L.github], ["LinkedIn", L.linkedin], ["itch.io", L.itch]]
      .map(([n, u]) => `<li><a href="${esc(u)}"${ext(u)}>${n}</a></li>`).join("");
  };

  return { stagesOf, find, findings, cases, builds, page, pages, notes, lab, skills, xp, contactLinks };
}
