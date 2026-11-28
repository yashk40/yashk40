import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  renderBento,
  renderFooter,
  renderHero,
  renderProjectCard,
  renderSocialButton,
  renderStack,
  renderStats
} from "./components.mjs";
import { syncWithGitHub } from "./github-sync.mjs";
import { THEMES, esc } from "./theme.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const CONFIG_PATH = path.join(ROOT_DIR, "profile.config.json");
const ASSETS_DIR = path.join(ROOT_DIR, "assets");
const README_PATH = path.join(ROOT_DIR, "README.md");
const PREVIEW_PATH = path.join(ROOT_DIR, "preview.html");

async function main() {
  const shouldFetch = process.argv.includes("--fetch");
  const rawConfig = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  const config = shouldFetch ? await syncWithGitHub(rawConfig) : rawConfig;

  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  for (const existing of fs.readdirSync(ASSETS_DIR)) {
    if (existing.endsWith(".svg")) {
      fs.unlinkSync(path.join(ASSETS_DIR, existing));
    }
  }

  const generatedFiles = [];

  for (const mode of ["light", "dark"]) {
    const theme = THEMES[mode];
    writeSvg(`hero-${mode}.svg`, renderHero(config, theme), generatedFiles);
    writeSvg(`bento-${mode}.svg`, renderBento(config, theme), generatedFiles);
    writeSvg(`stack-${mode}.svg`, renderStack(config, theme), generatedFiles);
    writeSvg(`stats-${mode}.svg`, renderStats(config, theme), generatedFiles);
    writeSvg(`footer-${mode}.svg`, renderFooter(config, theme), generatedFiles);

    for (const social of config.socials || []) {
      writeSvg(`social-${social.id}-${mode}.svg`, renderSocialButton(social, theme), generatedFiles);
    }

    (config.projects || []).forEach((project, idx) => {
      writeSvg(`project-${idx + 1}-${mode}.svg`, renderProjectCard(project, idx, theme), generatedFiles);
    });
  }

  fs.writeFileSync(README_PATH, buildReadme(config), "utf8");
  fs.writeFileSync(PREVIEW_PATH, buildPreviewHtml(config), "utf8");

  console.log(`[generate] Wrote ${generatedFiles.length} SVGs to assets/, README.md, and preview.html.`);
}

function writeSvg(filename, content, tracker) {
  const filePath = path.join(ASSETS_DIR, filename);
  fs.writeFileSync(filePath, content, "utf8");
  tracker.push(filename);
}

/**
 * Generates GitHub-safe <picture> block switching cleanly between Light and Dark SVG variants.
 */
function pictureTag(name, alt, width) {
  return [
    `<picture>`,
    `  <source media="(prefers-color-scheme: dark)" srcset="./assets/${name}-dark.svg" />`,
    `  <source media="(prefers-color-scheme: light)" srcset="./assets/${name}-light.svg" />`,
    `  <img alt="${esc(alt)}" src="./assets/${name}-light.svg" width="${width}" />`,
    `</picture>`
  ].join("\n");
}

function linkedPicture(href, name, alt, width) {
  return `<a href="${esc(href)}"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/${name}-dark.svg" /><source media="(prefers-color-scheme: light)" srcset="./assets/${name}-light.svg" /><img alt="${esc(alt)}" src="./assets/${name}-light.svg" width="${width}" /></picture></a>`;
}

/**
 * Builds the final GitHub Profile README.md using GitHub-safe HTML layout + <picture> SVG blocks.
 */
function buildReadme(config) {
  const socials = (config.socials || [])
    .map((s) => linkedPicture(s.url, `social-${s.id}`, s.label, 185))
    .join("&nbsp;");

  const projects = config.projects || [];
  const projectRows = [];
  for (let i = 0; i < projects.length; i += 2) {
    const pair = projects.slice(i, i + 2);
    const pairHtml = pair
      .map((p, offset) => linkedPicture(p.url, `project-${i + offset + 1}`, p.name, 376))
      .join("&nbsp;");
    const linksHtml = pair
      .map((p) => {
        const hasSeparateRepo = p.repoUrl && p.repoUrl !== p.url;
        return hasSeparateRepo
          ? `<b>${esc(p.name)}</b>: <a href="${esc(p.url)}">Live</a> · <a href="${esc(p.repoUrl)}">Repo</a>`
          : `<b>${esc(p.name)}</b>: <a href="${esc(p.url)}">Repo</a>`;
      })
      .join(" &nbsp;|&nbsp; ");
    projectRows.push(`<p align="center">\n  ${pairHtml}\n  <br/>\n  <sub>${linksHtml}</sub>\n</p>`);
  }

  const footerHref = config.footer?.ctaUrl || `https://github.com/${config.username || "your-username"}`;

  const featuredSection = projectRows.length > 0
    ? `\n<br/>\n\n<h3 align="center">⚡ FEATURED BUILDS</h3>\n\n${projectRows.join("\n\n")}\n`
    : "";

  return `<!-- Auto-generated from profile.config.json via \`npm run generate\`. Edit profile.config.json to customize! -->

<div align="center">

${pictureTag("hero", `${config.displayName || "Developer"} — Neo-Brutalist GitHub Profile`, 760)}

<p align="center">
  ${socials}
</p>

${pictureTag("bento", "What I Do & Currently", 760)}

<br/>

${pictureTag("stack", "Tech Stack & Weapons", 760)}

</div>
${featuredSection}
<div align="center">

<br/>

${pictureTag("stats", "GitHub Telemetry & Top Languages", 760)}

<br/>

${linkedPicture(footerHref, "footer", "Get in Touch", 760)}

</div>
`;
}

/**
 * Generates a standalone browser preview mimicking GitHub's profile page with Light/Dark and Mobile/Desktop toggles.
 */
function buildPreviewHtml(config) {
  const socialsHtml = (config.socials || [])
    .map(
      (s) =>
        `<a class="social-link" href="${esc(s.url)}" target="_blank" rel="noreferrer"><img data-asset="social-${esc(s.id)}" src="./assets/social-${esc(s.id)}-light.svg" alt="${esc(s.label)}" width="194" /></a>`
    )
    .join("\n          ");

  const projects = config.projects || [];
  const projectRowsHtml = [];
  for (let i = 0; i < projects.length; i += 2) {
    const pair = projects.slice(i, i + 2);
    const cardsHtml = pair
      .map(
        (p, offset) =>
          `<a class="project-link" href="${esc(p.url)}" target="_blank" rel="noreferrer"><img data-asset="project-${i + offset + 1}" src="./assets/project-${i + offset + 1}-light.svg" alt="${esc(p.name)}" width="396" /></a>`
      )
      .join("\n          ");
    const linksHtml = pair
      .map((p) => {
        const hasSeparateRepo = p.repoUrl && p.repoUrl !== p.url;
        return hasSeparateRepo
          ? `<strong>${esc(p.name)}</strong>: <a href="${esc(p.url)}" target="_blank" rel="noreferrer">Live</a> · <a href="${esc(p.repoUrl)}" target="_blank" rel="noreferrer">Repo</a>`
          : `<strong>${esc(p.name)}</strong>: <a href="${esc(p.url)}" target="_blank" rel="noreferrer">Repo</a>`;
      })
      .join(" &nbsp;|&nbsp; ");
    projectRowsHtml.push(`
        <div class="row-wrap project-row">
          ${cardsHtml}
        </div>
        <div class="sub-links">${linksHtml}</div>`);
  }

  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(config.displayName || "Profile")} — GitHub Neo-Brutalism Preview</title>
  <style>
    :root {
      --gh-bg: #ffffff;
      --gh-border: #d0d7de;
      --gh-text: #1f2328;
      --gh-muted: #656d76;
      --gh-panel: #f6f8fa;
      --gh-btn: #ffffff;
    }
    html[data-theme="dark"] {
      --gh-bg: #0d1117;
      --gh-border: #30363d;
      --gh-text: #e6edf3;
      --gh-muted: #8b949e;
      --gh-panel: #161b22;
      --gh-btn: #21262d;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      background: var(--gh-bg);
      color: var(--gh-text);
      transition: background 0.18s ease, color 0.18s ease;
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 24px;
      background: var(--gh-panel);
      border-bottom: 2px solid var(--gh-border);
    }
    .toolbar-title {
      font-weight: 800;
      font-size: 14px;
      letter-spacing: 0.02em;
    }
    .controls {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    button {
      cursor: pointer;
      padding: 7px 14px;
      border-radius: 6px;
      border: 1px solid var(--gh-border);
      background: var(--gh-btn);
      color: var(--gh-text);
      font-weight: 700;
      font-size: 13px;
    }
    button.active {
      background: #FFE600;
      color: #111111;
      border-color: #111111;
    }
    .gh-shell {
      max-width: 1280px;
      margin: 28px auto 64px;
      padding: 0 24px;
      display: grid;
      grid-template-columns: 280px 1fr;
      gap: 28px;
      align-items: start;
    }
    .gh-shell.mobile {
      max-width: 440px;
      grid-template-columns: 1fr;
    }
    .gh-sidebar {
      border: 1px solid var(--gh-border);
      border-radius: 10px;
      padding: 20px;
      background: var(--gh-panel);
    }
    .avatar {
      width: 100%;
      aspect-ratio: 1;
      border-radius: 50%;
      border: 3px solid #111111;
      background: linear-gradient(135deg, #FFE600 0%, #FF5E5B 55%, #72DDF7 100%);
      display: grid;
      place-items: center;
      font-size: 64px;
      font-weight: 900;
      color: #111111;
      box-shadow: 5px 5px 0 #111111;
      margin-bottom: 16px;
    }
    .sidebar-name { font-size: 22px; font-weight: 800; margin: 0; }
    .sidebar-handle { font-size: 16px; color: var(--gh-muted); margin: 2px 0 14px; }
    .sidebar-bio { font-size: 14px; line-height: 1.5; margin: 0 0 14px; }
    .sidebar-tip {
      font-size: 12px;
      color: var(--gh-muted);
      border-top: 1px solid var(--gh-border);
      padding-top: 12px;
      line-height: 1.5;
    }
    .readme-card {
      border: 1px solid var(--gh-border);
      border-radius: 8px;
      padding: 24px;
      background: var(--gh-bg);
    }
    .readme-header {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12px;
      color: var(--gh-muted);
      margin-bottom: 18px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--gh-border);
    }
    .readme-flow {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }
    .readme-flow img {
      max-width: 100%;
      height: auto;
      display: block;
    }
    .row-wrap {
      display: flex;
      flex-wrap: nowrap;
      justify-content: center;
      gap: 10px;
      width: 100%;
      max-width: 800px;
    }
    .row-wrap > a {
      min-width: 0;
    }
    .social-row > a {
      flex: 0 1 194px;
    }
    .project-row > a {
      flex: 0 1 396px;
    }
    .gh-shell.mobile .row-wrap {
      flex-wrap: wrap;
    }
    .gh-shell.mobile .social-row > a {
      flex: 1 1 45%;
    }
    .gh-shell.mobile .project-row > a {
      flex: 1 1 100%;
    }
    .sub-links {
      font-size: 12px;
      color: var(--gh-muted);
      text-align: center;
      margin-top: -6px;
    }
    .sub-links a { color: inherit; }
    .section-title {
      font-size: 16px;
      font-weight: 800;
      letter-spacing: 0.04em;
      margin: 8px 0 0;
    }
    @media (max-width: 960px) {
      .gh-shell { grid-template-columns: 1fr; }
    }
    @media (max-width: 640px) {
      .row-wrap { flex-wrap: wrap; }
      .project-row > a { flex: 1 1 100%; }
    }
  </style>
</head>
<body>
  <header class="toolbar">
    <div class="toolbar-title">NEO-BRUTALISM GITHUB PROFILE PREVIEW</div>
    <div class="controls">
      <button id="themeBtn" type="button">Switch to Dark Mode</button>
      <button id="viewportBtn" type="button">Mobile View (420px)</button>
    </div>
  </header>

  <main id="shell" class="gh-shell">
    <aside class="gh-sidebar">
      <div class="avatar">${esc((config.displayName || "Y").slice(0, 1))}</div>
      <h1 class="sidebar-name">${esc(config.displayName || "YASH.")}</h1>
      <p class="sidebar-handle">${esc(config.username || "your-username")}</p>
      <p class="sidebar-bio">${esc(config.tagline || "")}</p>
      <div class="sidebar-tip">
        Edit <code>profile.config.json</code> and run <code>npm run generate</code> to refresh all Light/Dark SVGs and <code>README.md</code>.
      </div>
    </aside>

    <section class="readme-card">
      <div class="readme-header">${esc(config.username || "your-username")} / README.md</div>
      <div class="readme-flow">
        <img data-asset="hero" src="./assets/hero-light.svg" alt="Hero Banner" width="800" />

        <div class="row-wrap social-row">
          ${socialsHtml}
        </div>

        <img data-asset="bento" src="./assets/bento-light.svg" alt="What I Do and Currently" width="800" />
        <img data-asset="stack" src="./assets/stack-light.svg" alt="Tech Stack" width="800" />
${projectRowsHtml.length > 0 ? `\n        <h3 class="section-title">⚡ FEATURED BUILDS</h3>\n        ${projectRowsHtml.join("\n")}\n` : ""}
        <img data-asset="stats" src="./assets/stats-light.svg" alt="Telemetry and Stats" width="800" />
        <a href="${esc(config.footer?.ctaUrl || "#")}" target="_blank" rel="noreferrer">
          <img data-asset="footer" src="./assets/footer-light.svg" alt="Footer CTA" width="800" />
        </a>
      </div>
    </section>
  </main>

  <script>
    const root = document.documentElement;
    const shell = document.getElementById("shell");
    const themeBtn = document.getElementById("themeBtn");
    const viewportBtn = document.getElementById("viewportBtn");

    function applyTheme(mode) {
      root.setAttribute("data-theme", mode);
      document.querySelectorAll("img[data-asset]").forEach((img) => {
        const asset = img.getAttribute("data-asset");
        img.setAttribute("src", "./assets/" + asset + "-" + mode + ".svg");
      });
      themeBtn.textContent = mode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
      themeBtn.classList.toggle("active", mode === "dark");
    }

    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });

    viewportBtn.addEventListener("click", () => {
      const isMobile = shell.classList.toggle("mobile");
      viewportBtn.textContent = isMobile ? "Desktop View (1240px)" : "Mobile View (420px)";
      viewportBtn.classList.toggle("active", isMobile);
    });
  </script>
</body>
</html>
`;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
