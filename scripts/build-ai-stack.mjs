import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const iconDir = process.argv[2] ?? "icons";
const outFile = process.argv[3] ?? "assets/ai-stack.svg";

const tools = [
  ["openai", "OpenAI Codex"],
  ["claude", "Claude Code"],
  ["kiro", "Kiro"],
  ["kilocode", "Kilo Code"],
  ["opencode", "OpenCode"],
  ["ollama", "Ollama"],
  ["mcp", "Model Context Protocol"],
];

const chip = 56;
const gap = 12;
const pad = 14;
const scale = 1.3;
const width = tools.length * chip + (tools.length - 1) * gap + pad * 2;
const height = chip + pad * 2;

const chips = tools
  .map(([file, label], i) => {
    const raw = readFileSync(join(iconDir, `${file}.svg`), "utf8");
    const inner = raw
      .replace(/^<svg[^>]*>/, "")
      .replace(/<\/svg>\s*$/, "")
      .replace(/<title>.*?<\/title>/, "");
    const x = pad + i * (chip + gap);
    const y = pad;
    const offset = (chip - 24 * scale) / 2;
    return `  <g>
    <title>${label}</title>
    <rect x="${x}" y="${y}" width="${chip}" height="${chip}" rx="16" fill="url(#chip)" stroke="#1E2C48"/>
    <g transform="translate(${x + offset} ${y + offset}) scale(${scale})" fill="#AFCBFB">${inner}</g>
  </g>`;
  })
  .join("\n");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="AI engineering tools: ${tools.map(([_, l]) => l).join(", ")}">
  <title>AI engineering tools: ${tools.map(([_, l]) => l).join(", ")}</title>
  <defs>
    <linearGradient id="chip" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0E1830"/>
      <stop offset="1" stop-color="#0A1122"/>
    </linearGradient>
  </defs>
${chips}
</svg>
`;

writeFileSync(outFile, svg, "utf8");
console.log(`wrote ${outFile} (${width}x${height}) from ${tools.length} icons`);
