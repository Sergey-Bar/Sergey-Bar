import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const DEVICON = (name, file = `${name}-original`) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${name}/${file}.svg`;
const SIMPLE = (name) => `https://cdn.simpleicons.org/${name}`;
const LOBE = (name) =>
  `https://unpkg.com/@lobehub/icons-static-svg@latest/icons/${name}.svg`;

const groups = {
  languages: [
    ["TypeScript", DEVICON("typescript")],
    ["JavaScript", DEVICON("javascript")],
    ["Python", DEVICON("python")],
    ["C#", DEVICON("csharp")],
    ["Java", DEVICON("java")],
    ["Node.js", DEVICON("nodejs")],
    ["Bash", DEVICON("bash")],
    ["PowerShell", DEVICON("powershell")],
    ["HTML", DEVICON("html5")],
    ["CSS", DEVICON("css3")],
  ],
  platform: [
    ["PostgreSQL", DEVICON("postgresql")],
    ["RabbitMQ", DEVICON("rabbitmq")],
    ["GraphQL", DEVICON("graphql", "graphql-plain")],
    ["Docker", DEVICON("docker")],
    ["Kubernetes", DEVICON("kubernetes")],
    ["Jenkins", DEVICON("jenkins")],
    ["GitHub Actions", SIMPLE("githubactions")],
    ["Git", DEVICON("git")],
    ["Linux", DEVICON("linux")],
    ["Windows", DEVICON("windows8")],
    ["Azure", DEVICON("azure")],
    ["Azure DevOps", DEVICON("azuredevops")],
    ["AWS", DEVICON("amazonwebservices")],
    ["GCP", DEVICON("googlecloud")],
    ["VS Code", DEVICON("vscode", "vscode-original")],
  ],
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
    ["JetBrains", SIMPLE("jetbrains")],
    ["Wireshark", SIMPLE("wireshark")],
    ["Chrome DevTools", SIMPLE("googlechrome")],
    ["Sentry", SIMPLE("sentry")],
  ],
  ai: [
    ["Claude Code", SIMPLE("claude")],
    ["Codex", LOBE("openai")],
    ["Kiro", LOBE("kiro")],
    ["Kilo Code", LOBE("kilocode")],
    ["OpenCode", SIMPLE("opencode")],
    ["Ollama", SIMPLE("ollama")],
    ["Hermes", LOBE("hermesagent")],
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

const columns = 4;
const cellW = 104;
const cellH = 70;
const tile = 46;
const iconSize = 26;
const gapX = 10;
const gapY = 14;
const pad = 4;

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

const fontStack = `"Inter", "Segoe UI", ui-sans-serif, -apple-system, Helvetica, Arial, sans-serif`;

for (const [group, tools] of Object.entries(groups)) {
  const icons = [];
  for (const [label, url] of tools) {
    const raw = await loadIcon(url);
    const viewBox = attr(raw, "viewBox") ?? "0 0 24 24";
    const base = attr(raw, "fill") ?? "#0B1220";
    const fill = base === "currentColor" ? "#0B1220" : base;
    icons.push({ label, viewBox, fill, inner: stripTag(raw) });
  }

  const rows = Math.ceil(icons.length / columns);
  const width = columns * cellW + (columns - 1) * gapX + pad * 2;
  const height = rows * cellH + (rows - 1) * gapY + pad * 2;

  const body = icons
    .map((icon, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);
      const cx = pad + col * (cellW + gapX);
      const cy = pad + row * (cellH + gapY);
      const [vx, vy, vw] = icon.viewBox.split(/\s+/).map(Number);
      const scale = iconSize / vw;
      const tileX = cx + (cellW - tile) / 2;
      const iconOffset = (tile - vw * scale) / 2;
      return `  <g>
    <title>${icon.label}</title>
    <rect x="${tileX}" y="${cy}" width="${tile}" height="${tile}" rx="12" fill="#FFFFFF"/>
    <g transform="translate(${tileX + iconOffset} ${cy + iconOffset}) scale(${scale}) translate(${-vx} ${-vy})" fill="${icon.fill}">${icon.inner}</g>
    <text x="${cx + cellW / 2}" y="${cy + tile + 17}" text-anchor="middle" font-family='${fontStack}' font-size="11" fill="#A9B8CC">${icon.label}</text>
  </g>`;
    })
    .join("\n");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${tools.map(([label]) => label).join(", ")}">
  <title>${tools.map(([label]) => label).join(", ")}</title>
${body}
</svg>
`;
  writeFileSync(`assets/tools-${group}.svg`, svg, "utf8");
  console.log(`assets/tools-${group}.svg (${width}x${height}, ${icons.length} icons)`);
}



