import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const ASSETS_DIR = path.join(ROOT_DIR, "assets");
const README_PATH = path.join(ROOT_DIR, "README.md");
const PREVIEW_PATH = path.join(ROOT_DIR, "preview.html");
const CONFIG_PATH = path.join(ROOT_DIR, "profile.config.json");

function assert(cond, msg) {
  if (!cond) {
    throw new Error(msg);
  }
}

function main() {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  const readme = fs.readFileSync(README_PATH, "utf8");
  const preview = fs.readFileSync(PREVIEW_PATH, "utf8");

  // 1. Verify every ./assets/*.svg referenced in README.md exists
  const assetRefs = [...readme.matchAll(/\.\/assets\/([a-zA-Z0-9._-]+\.svg)/g)].map((m) => m[1]);
  assert(assetRefs.length > 0, "README.md references no SVG assets.");

  const uniqueRefs = [...new Set(assetRefs)];
  for (const file of uniqueRefs) {
    const full = path.join(ASSETS_DIR, file);
    assert(fs.existsSync(full), `Missing asset referenced by README.md: assets/${file}`);
  }

  // 2. Verify expected counts match config
  const expectedBaseNames = [
    "hero",
    "stack",
    "builds-header",
    "stats",
    ...(config.production ? ["production"] : []),
    "footer",
    ...(config.socials || []).map((s) => `social-${s.id}`),
    ...(config.projects || []).map((_, idx) => `project-${idx + 1}`)
  ];

  for (const base of expectedBaseNames) {
    for (const mode of ["light", "dark"]) {
      const name = `${base}-${mode}.svg`;
      const full = path.join(ASSETS_DIR, name);
      assert(fs.existsSync(full), `Expected SVG missing: assets/${name}`);
      const content = fs.readFileSync(full, "utf8");

      assert(content.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), `Missing XML header in ${name}`);
      assert(/<svg[^>]+width="\d+"[^>]+height="\d+"[^>]+viewBox="0 0 \d+ \d+"/.test(content), `Missing explicit dimensions/viewBox in ${name}`);
      assert(!/https?:\/\/(?!www\.w3\.org)/.test(content), `Unexpected external URL inside self-contained SVG ${name}`);
      assert(!/&(?!(amp|lt|gt|quot|apos);)/.test(content), `Unescaped ampersand found in ${name}`);
    }
  }

  // 3. Verify preview.html includes all assets
  for (const base of expectedBaseNames) {
    assert(
      preview.includes(`data-asset="${base}"`),
      `preview.html missing data-asset="${base}"`
    );
  }

  // 4. Verify all configured stack items rendered inside stack-light.svg without clipping
  const stackSvg = fs.readFileSync(path.join(ASSETS_DIR, "stack-light.svg"), "utf8");
  for (const group of config.stack || []) {
    for (const item of group.items || []) {
      const escaped = item
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
      assert(stackSvg.includes(`>${escaped}</text>`), `Stack item omitted or overflowed in stack-light.svg: ${item}`);
    }
  }

  console.log(`[verify] Checked ${expectedBaseNames.length * 2} SVGs, ${uniqueRefs.length} README asset references, and preview.html — all passed.`);
}

main();
