import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const DEVICON = (name) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${name}/${name}-original.svg`;
const SIMPLE = (name) => `https://cdn.simpleicons.org/${name}`;
const LOBE = (name) =>
  `https://unpkg.com/@lobehub/icons-static-svg@latest/icons/${name}.svg`;

const groups = {
  test: [
    ["Playwright", DEVICON("playwright")],
    ["pytest", DEVICON("pytest")],
    ["Vitest", DEVICON("vitest")],
    ["Appium", SIMPLE("appium")],
    ["k6", SIMPLE("k6")],
    ["OWASP ZAP", SIMPLE("owasp")],
    ["Stryker", SIMPLE("stryker")],
    ["Postman", SIMPLE("postman")],
    ["JUnit", DEVICON("junit")],
  ],
  debug: [
    ["JetBrains dotMemory and dotTrace", SIMPLE("jetbrains")],
    ["Wireshark", SIMPLE("wireshark")],
    ["Chrome DevTools", SIMPLE("googlechrome")],
    ["Sentry", SIMPLE("sentry")],
  ],
  ai: [
    ["Claude Code", SIMPLE("claude")],
    ["OpenAI Codex", LOBE("openai")],
    ["Kiro", LOBE("kiro")],
    ["Kilo Code", LOBE("kilocode")],
    ["OpenCode", SIMPLE("opencode")],
    ["Ollama", SIMPLE("ollama")],
    ["Model Context Protocol", SIMPLE("modelcontextprotocol")],
  ],
};

const cacheDir = "scripts/icon-cache";
mkdirSync(cacheDir, { recursive: true });

const loadIcon = async (url) => {
  const file = `${cacheDir}/${url.replace(/[^a-z0-9]+/gi, "_")}`;
  if (existsSync(file)) return readFileSync(file, "utf8");
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      const text = await res.text();
      writeFileSync(file, text, "utf8");
      return text;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
    }
  }
  throw lastError;
};

const tile = 46;
const gap = 8;
const pad = 6;
const iconSize = 26;

const stripTag = (raw) =>
  raw
    .replace(/<\?xml[^>]*\?>/g, "")
    .replace(/<!DOCTYPE[^>]*>/gi, "")
    .replace(/<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "");

const attr = (raw, name) => {
  const match = raw.match(new RegExp(`<svg[^>]*\\s${name}="([^"]+)"`));
  return match ? match[1] : null;
};

const rows = {};

for (const [group, tools] of Object.entries(groups)) {
  const icons = [];
  for (const [label, url] of tools) {
    const raw = await loadIcon(url);
    const viewBox = attr(raw, "viewBox") ?? "0 0 24 24";
    const base = attr(raw, "fill") ?? "#0B1220";
    const fill = base === "currentColor" ? "#0B1220" : base;
    icons.push({ label, viewBox, fill, inner: stripTag(raw) });
  }

  const width = icons.length * tile + (icons.length - 1) * gap + pad * 2;
  const height = tile + pad * 2;

  const body = icons
    .map((icon, index) => {
      const [vx, vy, vw] = icon.viewBox.split(/\s+/).map(Number);
      const scale = iconSize / vw;
      const x = pad + index * (tile + gap);
      const y = pad;
      const offset = (tile - vw * scale) / 2;
      return `  <g>
    <title>${icon.label}</title>
    <rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="12" fill="#EFF3F9"/>
    <g transform="translate(${x + offset} ${y + offset}) scale(${scale}) translate(${-vx} ${-vy})" fill="${icon.fill}">${icon.inner}</g>
  </g>`;
    })
    .join("\n");

  rows[group] = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${tools.map(([label]) => label).join(", ")}">
  <title>${tools.map(([label]) => label).join(", ")}</title>
${body}
</svg>
`;
}

writeFileSync("assets/tools-test.svg", rows.test, "utf8");
writeFileSync("assets/tools-debug.svg", rows.debug, "utf8");
writeFileSync("assets/tools-ai.svg", rows.ai, "utf8");
console.log("wrote assets/tools-test.svg, tools-debug.svg, tools-ai.svg");
