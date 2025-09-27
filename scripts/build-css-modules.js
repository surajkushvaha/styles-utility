import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { addFallbackToCss } from "./oklch-fallback.js";

const require = createRequire(import.meta.url);

// Import the compiled color data and tsconfig
const allColorScales = require("../dist/index.js");
const tsconfig = require("../tsconfig.json");
const outputDir = path.join(tsconfig.compilerOptions.outDir, "css");

// Ensure CSS output directory exists
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

Object.keys(allColorScales)
  .filter((key) => !key.includes("P3"))
  .forEach((key) => {
    let selector = ":root, .light, .light-theme";

    if (key === "blackA" || key === "whiteA") {
      selector = ":root";
    }

    if (key.includes("Dark")) {
      selector = ".dark, .dark-theme";
    }

    const colorValues = Object.entries(allColorScales).find(
      ([name]) => name === key
    )[1];

    const cssProperties = Object.entries(colorValues)
      .map(([name, value]) => [toCssCasing(name), value])
      .map(([name, value]) => `  --${name}: ${value};`)
      .join("\n");

    const cssRule = `${selector} {\n${cssProperties}\n}`;

    const finalCss = cssRule;
    const cssWithFallbacks = addFallbackToCss(finalCss);
    
    fs.writeFileSync(
      path.join(outputDir, toFileName(key) + ".css"),
      cssWithFallbacks
    );
  });

function toCssCasing(str) {
  return str
    .replace(/([a-z])(\d)/, "$1-$2")
    .replace(/([A-Z])/g, "-$1")
    .toLowerCase();
}

function toFileName(str) {
  return toCssCasing(str).replace(/-a$/, "-alpha");
}
