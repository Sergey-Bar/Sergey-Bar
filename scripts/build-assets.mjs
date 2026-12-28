/**
 * Draws every SVG in assets/ in GitHub's own colours, dark and light.
 *
 *   node scripts/build-assets.mjs
 *
 * The values are GitHub's Primer tokens, read from the live profile page, and
 * the typeface is Mona Sans, GitHub's own. Each panel comes in two themes, and
 * the large ones in two widths: the README picks `-narrow` on a phone, where the
 * wide one would shrink its text below reading size.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

process.chdir(new URL("..", import.meta.url).pathname);

const themes = {
  dark: {
    canvas: "#0d1117", raised: "#151b23", line: "#3d444d", ink: "#f0f6fc", muted: "#9198a1",
    accent: "#4493f8", roleFrom: "#4493f8", roleTo: "#a5d6ff", glow: "#1f6feb", glowAt: 0.34, glow2: "#8957e5", glow2At: 0.2,
  },
  light: {
    canvas: "#ffffff", raised: "#f6f8fa", line: "#d1d9e0", ink: "#1f2328", muted: "#59636e",
    accent: "#0969da", roleFrom: "#0969da", roleTo: "#0550ae", glow: "#54aeff", glowAt: 0.26, glow2: "#c297ff", glow2At: 0.16,
  },
};
let theme;
let c;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const faces = (weights) =>
  weights
    .map((w) => {
      const data = readFileSync(`scripts/fonts/mona-${w}.woff2`).toString("base64");
      return `@font-face{font-family:"Mona Sans";font-weight:${w};src:url(data:font/woff2;base64,${data}) format("woff2")}`;
    })
    .join("\n");

const write = (file, { w, h, title, weights, css = "", defs = "", body }) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="panel-title">
<title id="panel-title">${esc(title)}</title>
<defs>
<style>
text{font-family:"Mona Sans",-apple-system,"Segoe UI",system-ui,sans-serif}
${css}
${faces(weights)}
</style>
${defs}
</defs>
${body}
</svg>
`;
  writeFileSync(`assets/${file}-${theme}.svg`, svg);
  console.log(`assets/${file}-${theme}.svg  ${w}x${h}  ${Math.round(svg.length / 1024)} KB`);
};

/* The canvas, a fine dot grid, and two soft lights that drift. */
const ground = (w, h) => {
  const r = Math.max(w, h) * 0.62;
  return {
    css: `.orb{animation:26s ease-in-out infinite alternate}
.o1{animation-name:d1}.o2{animation-name:d2;animation-duration:32s}
@keyframes d1{to{transform:translate(-${Math.round(w * 0.07)}px,-14px)}}
@keyframes d2{to{transform:translate(${Math.round(w * 0.05)}px,16px)}}
@media (prefers-reduced-motion:reduce){.orb{animation:none}}`,
    defs: `<clipPath id="panel"><rect width="${w}" height="${h}" rx="12"/></clipPath>
<radialGradient id="g1"><stop stop-color="${c.glow}" stop-opacity="${c.glowAt}"/><stop offset=".5" stop-color="${c.glow}" stop-opacity="${c.glowAt * 0.3}"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient>
<radialGradient id="g2"><stop stop-color="${c.glow2}" stop-opacity="${c.glow2At}"/><stop offset="1" stop-color="${c.glow2}" stop-opacity="0"/></radialGradient>
<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1" fill="${c.muted}"/></pattern>
<linearGradient id="fade"><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient>
<mask id="right"><rect width="${w}" height="${h}" fill="url(#fade)"/></mask>`,
    body: `<g clip-path="url(#panel)">
<rect width="${w}" height="${h}" fill="${c.canvas}"/>
<circle class="orb o1" cx="${w}" cy="0" r="${r}" fill="url(#g1)"/>
<circle class="orb o2" cx="${w * 0.72}" cy="${h * 1.15}" r="${r * 0.75}" fill="url(#g2)"/>
<rect width="${w}" height="${h}" fill="url(#dots)" mask="url(#right)"/>
</g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="11.5" fill="none" stroke="${c.line}"/>`,
  };
};

const box = (x, y, w, h, fill) =>
  `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="11.5" fill="${fill}" stroke="${c.line}"/>`;

/* ---- Hero ------------------------------------------------------------------ */

const inner = (svg) => svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const dataUri = (file, type) => `data:${type};base64,${readFileSync(file).toString("base64")}`;
const tint = (svg) => svg.replace(/fill="#fff"/g, `fill="${c.ink}"`);
const unit = (hex, at) => (parseInt(hex.slice(at, at + 2), 16) / 255).toFixed(3);

/* Heights are set by eye so the four read at one weight. */
const employers = [
  { w: 519, h: 546, show: 58, draw: (w, h) => `<image width="${w}" height="${h}" ${theme === "light" ? 'filter="url(#emblem)" ' : ""}href="${dataUri("scripts/logos/iaf-emblem.svg", "image/svg+xml")}"/>` },
  { w: 136.1, h: 31, show: 24, draw: (w, h) => `<g transform="scale(${h / 31})">${tint(inner(readFileSync("scripts/logos/nova-on-dark.svg", "utf8")))}</g>` },
  { w: 247.3, h: 43.81, show: 30, draw: (w, h) => `<g transform="scale(${h / 43.81})">${tint(inner(readFileSync("scripts/logos/flir-on-dark.svg", "utf8")))}</g>` },
  { w: 890, h: 297, show: 28, draw: (w, h) => `<image width="${w}" height="${h}" filter="url(#invert)" href="${dataUri("scripts/logos/enabley-on-dark.png", "image/png")}"/>` },
];

const strip = (x, width, cy, scale) => {
  const sized = employers.map((e) => ({ ...e, sh: e.show * scale, sw: (e.w / e.h) * e.show * scale }));
  const gap = (width - sized.reduce((sum, e) => sum + e.sw, 0)) / (sized.length - 1);
  let at = x;
  return sized
    .map((e) => {
      const g = `<g transform="translate(${at.toFixed(1)} ${(cy - e.sh / 2).toFixed(1)})">${e.draw(e.sw, e.sh)}</g>`;
      at += e.sw + gap;
      return g;
    })
    .join("\n");
};

const heroTitle =
  "Sergey Bar. Senior QA Engineer, Test Automation and AI. Most teams test software. I make sure it deserves to ship. Experience at the Israeli Air Force, Nova, Teledyne FLIR and Enabley.";
const heroDefs = (x, w) => `<linearGradient id="role" gradientUnits="userSpaceOnUse" x1="${x}" y1="0" x2="${x + w}" y2="0"><stop stop-color="${c.roleFrom}"/><stop offset="1" stop-color="${c.roleTo}"/></linearGradient>
<filter id="invert" color-interpolation-filters="sRGB"><feColorMatrix values="${[1, 3, 5].map((at) => `0 0 0 0 ${unit(c.ink, at)}`).join(" ")} 0 0 0 1 0"/></filter>
<filter id="emblem"><feDropShadow dx="0" dy="0" stdDeviation=".6" flood-color="#17386f"/></filter>`;

const hero = () => {
{
  const [w, h, x] = [880, 484, 48];
  const g = ground(w, h);
  const steps = ["Strategy", "Automation", "Release"];
  write("hero", {
    w, h, title: heroTitle, weights: [400, 500, 600, 700], css: g.css, defs: g.defs + heroDefs(x, 430),
    body: `${g.body}
<text x="${x - 4}" y="112" font-size="82" font-weight="700" letter-spacing="-4" fill="${c.ink}">Sergey Bar</text>
<text x="${x}" y="154" font-size="22" font-weight="600" letter-spacing="-.3" fill="url(#role)">Senior QA Engineer · Test Automation &amp; AI</text>
<text x="${x}" y="184" font-size="15.5" fill="${c.muted}">Playwright · TypeScript · Python · CI/CD | Defense &amp; Security</text>
<text font-size="42" font-weight="500" letter-spacing="-1.4" fill="${c.ink}"><tspan x="${x - 1}" y="256">Most teams test software.</tspan><tspan x="${x - 1}" y="305">I make sure it deserves to ship.</tspan></text>
<rect x="670" y="83" width="3" height="20" rx="1.5" fill="${c.accent}"/>
${steps.map((s, i) => `<text x="688" y="${98 + i * 34}" font-size="13" font-weight="600" fill="${i ? c.muted : c.accent}">0${i + 1}</text><text x="722" y="${98 + i * 34}" font-size="15" font-weight="${i ? 400 : 500}" fill="${i ? c.muted : c.ink}">${s}</text>`).join("\n")}
<path d="M${x} 348.5H${w - x}" stroke="${c.line}"/>
<text x="${x}" y="382" font-size="14" font-weight="500" fill="${c.muted}">Experience across teams at</text>
${strip(x, w - 2 * x, 428, 1)}`,
  });
}
{
  const [w, h, x] = [440, 420, 26];
  const g = ground(w, h);
  write("hero-narrow", {
    w, h, title: heroTitle, weights: [400, 500, 600, 700], css: g.css, defs: g.defs + heroDefs(x, 380),
    body: `${g.body}
<text x="${x - 3}" y="84" font-size="66" font-weight="700" letter-spacing="-3.2" fill="${c.ink}">Sergey Bar</text>
<text x="${x}" y="120" font-size="18.5" font-weight="600" letter-spacing="-.3" fill="url(#role)">Senior QA Engineer · Test Automation &amp; AI</text>
<text font-size="15" fill="${c.muted}"><tspan x="${x}" y="148">Playwright · TypeScript · Python · CI/CD</tspan><tspan x="${x}" y="169">Defense &amp; Security</tspan></text>
<text font-size="31" font-weight="500" letter-spacing="-1" fill="${c.ink}"><tspan x="${x}" y="222">Most teams test software.</tspan><tspan x="${x}" y="259">I make sure it deserves</tspan><tspan x="${x}" y="296">to ship.</tspan></text>
<path d="M${x} 322.5H${w - x}" stroke="${c.line}"/>
<text x="${x}" y="349" font-size="14" font-weight="500" fill="${c.muted}">Experience across teams at</text>
${strip(x, w - 2 * x, 382, 0.72)}`,
  });
}
};

/* ---- By the numbers -------------------------------------------------------- */

const numbers = [
  ["5", "years in software QA"],
  ["4", "major releases shipped with", "zero critical production defects"],
  ["4", "QA engineers led"],
  ["40%", "stability improvement from one", "root-caused memory leak"],
  ["20%", "faster issue resolution"],
  ["15", "LinkedIn recommendations"],
];
const numbersTitle = `By the numbers: ${numbers.map(([v, ...l]) => `${v} ${l.join(" ")}`).join("; ")}.`;
const metrics = (file, w, cols, pad, tileH, big, small) => {
  const gap = 12;
  const tileW = (w - (cols - 1) * gap) / cols;
  const cells = numbers.map(([value, ...label], i) => {
    const left = (i % cols) * (tileW + gap);
    const top = Math.floor(i / cols) * (tileH + gap);
    const x = left + pad;
    return `${box(left, top, tileW, tileH, c.raised)}
<text x="${x - 1}" y="${top + big + 14}" font-size="${big}" font-weight="700" letter-spacing="${-big * 0.03}" fill="${c.ink}">${value}</text>
<text font-size="${small}" fill="${c.muted}">${label.map((l, n) => `<tspan x="${x}" y="${top + big + 42 + n * small * 1.4}">${l}</tspan>`).join("")}</text>`;
  });
  const rows = numbers.length / cols;
  write(file, { w, h: rows * tileH + (rows - 1) * gap, title: numbersTitle, weights: [400, 700], body: cells.join("\n") });
};

/* ---- Foot ------------------------------------------------------------------ */

const foot = (file, w, h, size) => {
  const g = ground(w, h);
  write(file, {
    w, h, title: "Quality is a decision. Make it with evidence.", weights: [500, 600], css: g.css, defs: g.defs,
    body: `${g.body}
<text x="${w / 2}" y="${h / 2 - size * 0.62}" text-anchor="middle" font-size="${size * 0.5}" font-weight="500" fill="${c.accent}">Quality is a decision.</text>
<text x="${w / 2}" y="${h / 2 + size * 0.62}" text-anchor="middle" font-size="${size}" font-weight="600" letter-spacing="${-size * 0.035}" fill="${c.ink}">Make it with evidence.</text>`,
  });
};

/* ---- Pills ----------------------------------------------------------------- */

const widths = JSON.parse(readFileSync("scripts/fonts/mona-500-widths.json", "utf8"));
const measure = (text, size) => [...text].reduce((sum, ch) => sum + (widths[ch] ?? 0.6), 0) * size;

const DEVICON = (name, file = `${name}-original`) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${name}/${file}.svg`;
const SIMPLE = (name) => `https://cdn.simpleicons.org/${name}`;
const LOBE = (name) => `https://unpkg.com/@lobehub/icons-static-svg@latest/icons/${name}.svg`;

const cacheDir = "scripts/icon-cache";
mkdirSync(cacheDir, { recursive: true });
const load = async (url) => {
  const file = `${cacheDir}/${url.replace(/[^a-z0-9]+/gi, "_")}`;
  if (existsSync(file)) return readFileSync(file, "utf8");
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      const text = await res.text();
      writeFileSync(file, text);
      return text;
    } catch (error) {
      if (attempt === 4) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
    }
  }
};

/* One icon, scaled into a square. Ids and class names are prefixed, because
   brand marks reuse the same short ones and would paint each other. */
let serial = 0;
const darkMarks = new Set(["JetBrains", "Sentry", "OWASP ZAP", "OpenCode", "Kilo Code", "Ollama", "Hermes", "Codex", "Kiro", "AWS"]);
const isDark = (hex) => {
  const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, "$&$&") : hex;
  return [1, 3, 5].every((at) => parseInt(full.slice(at, at + 2), 16) < 0x68);
};
const icon = (label, raw, x, y, size) => {
  const id = `i${serial++}-`;
  const root = raw.match(/<svg[^>]*>/)[0];
  const attr = (name) => root.match(new RegExp(`\\s${name}="([^"]+)"`))?.[1];
  const [vx, vy, vw, vh] = (attr("viewBox") ?? "0 0 24 24").split(/[\s,]+/).map(Number);
  const scale = size / Math.max(vw, vh);
  const fill = attr("fill") ?? c.ink;
  const art = inner(raw)
    .replace(/<title>[\s\S]*?<\/title>/g, "")
    .replace(/\bid="([^"]+)"/g, `id="${id}$1"`)
    .replace(/url\((['"]?)#([^)'"]+)\1\)/g, `url(#${id}$2)`)
    .replace(/href="#([^"]+)"/g, `href="#${id}$1"`)
    .replace(/currentColor/g, c.ink);
  const lift = (svg) => (theme === "dark" && darkMarks.has(label) ? svg.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, (hex) => (isDark(hex) ? c.ink : hex)) : svg);
  if (/<style/.test(art)) throw new Error("icon carries a stylesheet; prefix its classes first");
  return `<g transform="translate(${(x + (size - vw * scale) / 2).toFixed(2)} ${(y + (size - vh * scale) / 2).toFixed(2)}) scale(${scale.toFixed(5)}) translate(${-vx} ${-vy})" fill="${lift(fill === "currentColor" ? c.ink : fill)}">${lift(art)}</g>`;
};

const PILL = { h: 36, icon: 18, size: 15, padL: 13, gap: 8, padR: 15 };
const pillWidth = (label) => Math.ceil(PILL.padL + PILL.icon + PILL.gap + measure(label, PILL.size) + PILL.padR);
const pill = (label, raw, x, y, rx = (PILL.h - 1) / 2) => `<g>
<rect x="${x + 0.5}" y="${y + 0.5}" width="${pillWidth(label) - 1}" height="${PILL.h - 1}" rx="${rx}" fill="${c.raised}" stroke="${c.line}"/>
${icon(label, raw, x + PILL.padL, y + (PILL.h - PILL.icon) / 2, PILL.icon)}
<text x="${x + PILL.padL + PILL.icon + PILL.gap}" y="${y + 23.2}" font-size="${PILL.size}" font-weight="500" fill="${c.ink}">${esc(label)}</text>
</g>`;

const toolbox = [
  ["Languages and runtime", [
    ["TypeScript", DEVICON("typescript")], ["JavaScript", DEVICON("javascript")], ["Python", DEVICON("python")],
    ["C#", DEVICON("csharp")], ["Java", DEVICON("java")], ["Node.js", DEVICON("nodejs")], ["Bash", SIMPLE("gnubash")],
    ["PowerShell", DEVICON("powershell")], ["HTML", DEVICON("html5")], ["CSS", DEVICON("css3")],
  ]],
  ["Platform and delivery", [
    ["PostgreSQL", DEVICON("postgresql")], ["RabbitMQ", DEVICON("rabbitmq")], ["GraphQL", DEVICON("graphql", "graphql-plain")],
    ["Docker", DEVICON("docker")], ["Kubernetes", DEVICON("kubernetes")], ["Jenkins", DEVICON("jenkins")],
    ["GitHub Actions", SIMPLE("githubactions")], ["Git", DEVICON("git")], ["Linux", DEVICON("linux")],
    ["Windows", DEVICON("windows8")], ["Azure", DEVICON("azure")], ["Azure DevOps", DEVICON("azuredevops")],
    ["AWS", DEVICON("amazonwebservices")], ["GCP", DEVICON("googlecloud")], ["VS Code", DEVICON("vscode")],
  ]],
  ["Test and quality", [
    ["Playwright", DEVICON("playwright")], ["pytest", DEVICON("pytest")], ["Vitest", DEVICON("vitest")],
    ["Appium", SIMPLE("appium")], ["k6", SIMPLE("k6")], ["OWASP ZAP", SIMPLE("owasp")], ["Stryker", SIMPLE("stryker")],
    ["Postman", SIMPLE("postman")], ["JUnit", DEVICON("junit")],
  ]],
  ["Debugging and performance", [
    ["JetBrains", SIMPLE("jetbrains")], ["Wireshark", SIMPLE("wireshark")],
    ["Chrome DevTools", SIMPLE("googlechrome")], ["Sentry", SIMPLE("sentry")],
  ]],
  ["AI engineering", [
    ["Claude Code", SIMPLE("claude")], ["Codex", LOBE("openai")], ["Kiro", LOBE("kiro")], ["Kilo Code", LOBE("kilocode")],
    ["OpenCode", SIMPLE("opencode")], ["Ollama", SIMPLE("ollama")], ["Hermes", LOBE("hermesagent")],
  ]],
];
for (const [, list] of toolbox) for (const tool of list) tool.push(await load(tool[1]));

const tools = (file, w, pad) => {
  let y = 0;
  const out = [];
  toolbox.forEach(([group, list], n) => {
    if (n) out.push(`<path d="M${pad} ${y + 0.5}H${w - pad}" stroke="${c.line}"/>`);
    y += 38;
    out.push(`<text x="${pad}" y="${y}" font-size="16" font-weight="600" fill="${c.ink}">${group}</text>`);
    y += 18;
    let x = pad;
    for (const [label, , raw] of list) {
      const width = pillWidth(label);
      if (x + width > w - pad) [x, y] = [pad, y + PILL.h + 8];
      out.push(pill(label, raw, x, y));
      x += width + 8;
    }
    y += PILL.h + 26;
  });
  write(file, {
    w, h: y, weights: [500, 600], body: [box(0, 0, w, y, c.canvas), ...out].join("\n"),
    title: toolbox.map(([group, list]) => `${group}: ${list.map(([label]) => label).join(", ")}`).join(". "),
  });
};

/* Contact links, shaped like GitHub's own buttons. */
const npmMark = await load(SIMPLE("npm"));
const links = () => {
const mail = `<svg viewBox="0 0 24 24" fill="none"><path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm-.5 1.5L12 13l8.5-6.5" stroke="${c.ink}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const globe = `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" stroke="${c.ink}" stroke-width="2"/></svg>`;
const linkedin = `<svg viewBox="0 0 24 24" fill="${c.ink}"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>`;
const npm = npmMark.replace(/fill="[^"]*"/, `fill="${c.ink}"`);
  const list = [["LinkedIn", linkedin], ["Portfolio", globe], ["Email", mail], ["npm", npm]];
for (const [label, raw] of list) {
  write(`link-${label.toLowerCase()}`, { w: pillWidth(label), h: PILL.h, title: label, weights: [500], body: pill(label, raw, 0, 0, 6) });
}
};

for (theme of Object.keys(themes)) {
  c = themes[theme];
  hero();
  metrics("metrics", 880, 3, 22, 126, 42, 14.5);
  metrics("metrics-narrow", 440, 2, 16, 118, 36, 12.5);
  tools("toolbox", 880, 32);
  tools("toolbox-narrow", 440, 20);
  foot("footer", 880, 150, 38);
  foot("footer-narrow", 440, 120, 31);
  links();
}
