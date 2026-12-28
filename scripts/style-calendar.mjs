/**
 * Redraws the language chart inside the generated 3D calendars.
 *
 *   node scripts/style-calendar.mjs
 *
 * github-profile-3d-contrib has no setting for its pie, so this runs after it:
 * it reads the counts the pie was drawn from and puts a slim ring with a
 * legend of shares in its place, and sets the file in Mona Sans. Slivers under
 * 1% join "Other". It stops with an error if the generated file no longer has
 * the shape it expects, and leaves a file it already styled alone.
 */
import { readFileSync, writeFileSync } from "node:fs";

process.chdir(new URL("..", import.meta.url).pathname);

/* Checked against both canvases for contrast and colour-blind separation.
   A language keeps its colour when the order changes. */
const colours = {
  TypeScript: "#1f6feb", HTML: "#e34c26", Go: "#0598bc", JavaScript: "#b08800",
  Python: "#8957e5", "C#": "#2da44e", CSS: "#bf3989",
};
const grey = "#848d97";

const font = (w) =>
  `@font-face{font-family:"Mona Sans";font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(`scripts/fonts/mona-${w}.woff2`).toString("base64")}) format("woff2")}`;

/* The outermost group around the pie: walk the tags and keep the stack. */
const pieGroup = (svg) => {
  const open = [];
  let found;
  for (const tag of svg.matchAll(/<g[\s>]|<\/g>|<path [^>]*><title>[^<]+ \d+<\/title>/g)) {
    if (tag[0] === "</g>") {
      const start = open.pop();
      if (found && start === found.start) return { ...found, end: tag.index + 4 };
    } else if (tag[0].startsWith("<g")) open.push(tag.index);
    else found ??= { start: open.at(-2) };
  }
  throw new Error("the language pie was not found");
};

const ring = (languages, ink, muted) => {
  const total = languages.reduce((sum, l) => sum + l.count, 0);
  const named = languages.filter((l) => l.name !== "other" && l.count / total >= 0.01);
  const rest = total - named.reduce((sum, l) => sum + l.count, 0);
  const parts = rest ? [...named, { name: "Other", count: rest }] : named;

  const [cx, cy, r, gap] = [130, 130, 98, 4];
  const around = 2 * Math.PI * r;
  const share = (count) => `${((count / total) * 100).toFixed(1)}%`;
  const paint = (name) => colours[name] ?? grey;
  let at = 0;
  const arcs = parts.map(({ name, count }) => {
    const length = (count / total) * around;
    const seen = Math.max(length - gap, 2.5);
    const arc = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${paint(name)}" stroke-width="20" stroke-dasharray="${seen.toFixed(2)} ${(around - seen).toFixed(2)}" stroke-dashoffset="${(-at).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"><title>${name} ${share(count)}</title></circle>`;
    at += length;
    return arc;
  });

  const row = 32;
  const top = cy - ((parts.length - 1) * row) / 2;
  const legend = parts.map(({ name, count }, i) => {
    const y = top + i * row;
    return `<rect x="272" y="${y - 6}" width="12" height="12" rx="3" fill="${paint(name)}"/><text x="296" y="${y + 6.5}" font-size="19" font-weight="500" fill="${ink}">${name}</text><text x="470" y="${y + 6.5}" text-anchor="end" font-size="19" fill="${muted}" style="font-variant-numeric:tabular-nums">${share(count)}</text>`;
  });
  return `${arcs.join("")}<text x="${cx}" y="${cy}" text-anchor="middle" font-size="23" font-weight="600" fill="${ink}">Languages</text><text x="${cx}" y="${cy + 25}" text-anchor="middle" font-size="16" fill="${muted}">by commits</text>${legend.join("")}`;
};

for (const { fileName, foregroundColor, weakColor } of JSON.parse(readFileSync("scripts/3d-contrib.json", "utf8"))) {
  const file = `profile-3d-contrib/${fileName}`;
  let svg = readFileSync(file, "utf8");
  if (svg.includes('id="languages"')) {
    console.log(`${file}  already styled`);
    continue;
  }
  const { start, end } = pieGroup(svg);
  const old = svg.slice(start, end);
  const place = old.match(/^<g transform="([^"]+)"/)?.[1];
  const languages = [...old.matchAll(/<title>([^<]+) (\d+)<\/title>/g)].map(([, name, count]) => ({ name, count: Number(count) }));
  if (!place || !languages.length) throw new Error(`${file}: the language pie has an unexpected shape`);
  svg = `${svg.slice(0, start)}<g id="languages" transform="${place}">${ring(languages, foregroundColor, weakColor)}</g>${svg.slice(end)}`;
  const styled = svg.replace(/<style>\* \{[^}]*\}<\/style>/, `<style>*{font-family:"Mona Sans",-apple-system,"Segoe UI",sans-serif}\n${[400, 500, 600, 700].map(font).join("\n")}</style>`);
  if (styled === svg) throw new Error(`${file}: the font rule was not found`);
  writeFileSync(file, styled);
  console.log(`${file}  ${languages.length} languages`);
}
