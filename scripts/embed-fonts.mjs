import { readFileSync, writeFileSync } from "node:fs";

const targets = [
  ["assets/hero.svg", [400, 500, 600]],
  ["assets/metrics.svg", [500, 600]],
  ["assets/footer.svg", [500, 600]],
  ["assets/tools-languages.svg", [500]],
  ["assets/tools-platform.svg", [500]],
  ["assets/tools-test.svg", [500]],
  ["assets/tools-debug.svg", [500]],
  ["assets/tools-ai.svg", [500]],
];

const fontDir = "scripts/fonts";
const faces = (weights) =>
  weights
    .map((weight) => {
      const base64 = readFileSync(`${fontDir}/rubik-${weight}.woff2`).toString("base64");
      return `@font-face{font-family:'Rubik';font-style:normal;font-weight:${weight};font-display:block;src:url(data:font/woff2;base64,${base64}) format('woff2');}`;
    })
    .join("\n");

for (const [file, weights] of targets) {
  let svg = readFileSync(file, "utf8");
  svg = svg.replace(/\n<style id="rubik">[\s\S]*?<\/style>/, "");
  const style = `<style id="rubik">\n${faces(weights)}\n</style>`;
  svg = svg.replace("</svg>", `${style}\n</svg>`);
  writeFileSync(file, svg, "utf8");
  const kb = Math.round((Buffer.byteLength(svg) / 1024) * 10) / 10;
  console.log(`${file} -> ${kb} KB`);
}
