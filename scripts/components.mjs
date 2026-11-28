import {
  FONT_MONO,
  FONT_SANS,
  brutalistBox,
  esc,
  estimateTextWidth,
  measurePillWidth,
  pill,
  socialIcon,
  svgDocument,
  truncateToWidth,
  wrapText
} from "./theme.mjs";

/**
 * Generates a refined, editorial Neo-Brutalist Hero Banner SVG (880 x 244).
 */
export function renderHero(config, theme) {
  const width = 880;
  const height = 244;
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;
  const boxH = 224;

  const yellow = theme.accents.yellow;
  const red = theme.accents.coral;

  const statusText = String(config.status || "SHIPPING DAILY").toUpperCase();
  const statusW = measurePillWidth(statusText, { fontSize: 11, padX: 16, mono: true, bold: true, minWidth: 110 }) + 12;
  const statusX = boxX + boxW - statusW - 22;
  const statusY = boxY + 22;

  const handleLabel = config.handle || `@${config.username || "dev"}`;
  const handlePill = pill({
    x: boxX + 26,
    y: statusY,
    label: handleLabel,
    fill: yellow,
    stroke: "#111111",
    textColor: "#111111",
    fontSize: 11.5,
    h: 26,
    padX: 11,
    strokeWidth: 2
  });

  const rawHeading = `HEY, I'M ${String(config.displayName || "DEV.").toUpperCase()}`;
  const maxHeroW = 680;
  let heroFontSize = 48;
  while (heroFontSize > 28 && estimateTextWidth(rawHeading, heroFontSize, { bold: true }) > maxHeroW) {
    heroFontSize -= 2;
  }
  const heading = truncateToWidth(rawHeading, maxHeroW, heroFontSize, { bold: true });

  const tagline = truncateToWidth(config.tagline || "Full-Stack Builder", 760, 17, { mono: true, bold: true });
  const bioInput = Array.isArray(config.bio) ? config.bio : [String(config.bio || "")];
  const bioLine1 = truncateToWidth(bioInput[0] || "", 760, 14);
  const bioLine2 = truncateToWidth(bioInput[1] || "", 760, 14);

  const defs = `
    <pattern id="dotGrid" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.2" fill="${theme.ink}" fill-opacity="${theme.dotOpacity}" />
    </pattern>
  `;

  const style = `
    @keyframes pulseDot {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    .pulse-dot { animation: pulseDot 2s ease-in-out infinite; }
  `;

  const body = `
  ${brutalistBox({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: theme.paper,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 2.5,
    shadowOffset: 6,
    rx: 3
  })}

  <rect x="${boxX + 2}" y="${boxY + 2}" width="${boxW - 4}" height="${boxH - 12}" fill="url(#dotGrid)" />

  <!-- Top metadata bar -->
  ${handlePill.svg}
  <text x="${boxX + 26 + handlePill.width + 14}" y="${statusY + 17}" font-family="${FONT_MONO}" font-size="11.5" font-weight="700" fill="${theme.muted}">// FULL-STACK ENGINEER</text>

  <!-- Right live status badge -->
  <rect x="${statusX}" y="${statusY}" width="${statusW}" height="26" rx="2" fill="${theme.surfaceAlt}" stroke="${theme.chipBorder}" stroke-width="1.5" />
  <circle class="pulse-dot" cx="${statusX + 14}" cy="${statusY + 13}" r="4" fill="#22C55E" />
  <text x="${statusX + 25}" y="${statusY + 17}" font-family="${FONT_MONO}" font-size="11" font-weight="800" fill="${theme.ink}">${esc(statusText)}</text>

  <!-- Headline -->
  <text x="${boxX + 26}" y="${boxY + 108}" font-family="${FONT_SANS}" font-size="${heroFontSize}" font-weight="900" letter-spacing="-1.2" fill="${theme.ink}">${esc(heading)}</text>

  <!-- Role and Bio -->
  <text x="${boxX + 26}" y="${boxY + 142}" font-family="${FONT_MONO}" font-size="16.5" font-weight="800" fill="${theme.mode === "dark" ? yellow : theme.ink}">${esc(tagline)}</text>
  <text x="${boxX + 26}" y="${boxY + 170}" font-family="${FONT_SANS}" font-size="14" font-weight="600" fill="${theme.muted}">${esc(bioLine1)}</text>
  ${bioLine2 ? `<text x="${boxX + 26}" y="${boxY + 191}" font-family="${FONT_SANS}" font-size="14" font-weight="600" fill="${theme.muted}">${esc(bioLine2)}</text>` : ""}

  <!-- Bottom split accent bar (Yellow + Red) -->
  <rect x="${boxX}" y="${boxY + boxH - 9}" width="${Math.round(boxW * 0.72)}" height="9" fill="${yellow}" stroke="${theme.border}" stroke-width="1.5" />
  <rect x="${boxX + Math.round(boxW * 0.72)}" y="${boxY + boxH - 9}" width="${boxW - Math.round(boxW * 0.72)}" height="9" fill="${red}" stroke="${theme.border}" stroke-width="1.5" />
  `;

  return svgDocument({
    width,
    height,
    title: `${config.displayName || "Profile"} Neo-Brutalist Hero Banner`,
    defs,
    style,
    body
  });
}

/**
 * Generates an individual clickable Social CTA Button SVG (206 x 50).
 * Primary GitHub button uses Acid Yellow; companion buttons use cohesive monochrome + accent dot.
 */
export function renderSocialButton(social, theme) {
  const width = 206;
  const height = 50;
  const isPrimary = social.id === "github";
  const isHighlight = social.id === "meetio";

  const fill = isPrimary
    ? theme.accents.yellow
    : theme.paper;
  const textColor = isPrimary ? "#111111" : theme.ink;
  const dotColor = isHighlight ? theme.accents.coral : theme.accents.yellow;
  const label = truncateToWidth(String(social.label || "LINK").toUpperCase(), 114, 12, { mono: true, bold: true });

  const body = `
  <rect x="7" y="7" width="193" height="38" rx="3" fill="${theme.shadow}" />
  <rect x="3" y="3" width="193" height="38" rx="3" fill="${fill}" stroke="${theme.border}" stroke-width="2" />
  ${isPrimary ? socialIcon(social.icon, 16, 14, "#111111") : `<rect x="16" y="16" width="10" height="10" rx="1" fill="${dotColor}" stroke="#111111" stroke-width="1.5" />`}
  <text x="38" y="26" font-family="${FONT_MONO}" font-size="12" font-weight="900" fill="${textColor}">${esc(label)}</text>
  <text x="182" y="26" text-anchor="end" font-family="${FONT_MONO}" font-size="13.5" font-weight="900" fill="${textColor}">↗</text>
  `;

  return svgDocument({
    width,
    height,
    title: `${social.label} Link Button`,
    body
  });
}

/**
 * Generates a compact, disciplined Tech Stack Grid SVG ("01 // TECH STACK").
 */
export function renderStack(config, theme) {
  const width = 880;
  const rows = config.stack || [];
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;

  const headerLabel = "CORE STACK";
  const headerPillW = measurePillWidth(headerLabel, { fontSize: 10.5, padX: 10, mono: true, bold: true });
  const headerPill = pill({
    x: boxX + boxW - headerPillW - 18,
    y: boxY + 8,
    label: headerLabel,
    fill: theme.accents.yellow,
    stroke: "#111111",
    fontSize: 10.5,
    h: 24,
    padX: 10,
    strokeWidth: 1.5
  });

  const catBoxW = 134;
  const startX = boxX + 168;
  const maxRight = boxX + boxW - 18;
  const chipLineH = 34;
  let currentY = boxY + 56;

  const rowsMarkup = rows.map((group, idx) => {
    const rowY = currentY;
    const catLabel = truncateToWidth(String(group.category || "STACK").toUpperCase(), catBoxW - 12, 10.5, { mono: true, bold: true });
    const catFill = idx === 0
      ? theme.accents.yellow
      : idx === 1
        ? theme.accents.coral
        : (theme.mode === "dark" ? "#272732" : "#111111");
    const catText = (idx === 0 || idx === 1) ? "#111111" : "#FFFDF7";

    let cursorX = startX;
    let chipY = rowY;
    let linesUsed = 1;
    const chipMarkup = [];

    for (const item of group.items || []) {
      const chipW = measurePillWidth(item, { fontSize: 11.5, padX: 10, mono: true, bold: true, minWidth: 36 });
      if (cursorX > startX && cursorX + chipW > maxRight) {
        cursorX = startX;
        chipY += chipLineH;
        linesUsed += 1;
      }
      const chip = pill({
        x: cursorX,
        y: chipY,
        label: item,
        fill: theme.chipBg,
        stroke: theme.chipBorder,
        textColor: theme.ink,
        fontSize: 11.5,
        h: 27,
        padX: 10,
        shadowOffset: 0,
        strokeWidth: 1.5,
        mono: true,
        bold: true,
        minWidth: 36
      });
      chipMarkup.push(chip.svg);
      cursorX += chip.width + 8;
    }

    const rowHeight = Math.max(36, linesUsed * chipLineH + 4);
    const divider = idx < rows.length - 1
      ? `<line x1="${boxX + 18}" y1="${rowY + rowHeight - 2}" x2="${boxX + boxW - 18}" y2="${rowY + rowHeight - 2}" stroke="${theme.ink}" stroke-opacity="0.10" stroke-width="1" />`
      : "";
    currentY += rowHeight + 6;

    return `
      <rect x="${boxX + 18}" y="${rowY}" width="${catBoxW}" height="27" rx="2" fill="${catFill}" stroke="${idx < 2 ? "#111111" : theme.border}" stroke-width="1.5" />
      <text x="${boxX + 18 + catBoxW / 2}" y="${rowY + 18}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="900" fill="${catText}">${esc(catLabel)}</text>
      ${chipMarkup.join("\n      ")}
      ${divider}
    `;
  }).join("\n  ");

  const boxH = Math.max(100, currentY - boxY + 4);
  const height = boxH + 18;

  const body = `
  ${brutalistBox({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: theme.paper,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 2.5,
    shadowOffset: 6,
    rx: 3
  })}
  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="40" rx="2" fill="${theme.headerBg}" stroke="${theme.border}" stroke-width="2.5" />
  <rect x="${boxX + 18}" y="${boxY + 10}" width="24" height="20" rx="2" fill="${theme.accents.yellow}" stroke="#111111" stroke-width="1.5" />
  <text x="${boxX + 30}" y="${boxY + 24}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="900" fill="#111111">01</text>
  <text x="${boxX + 52}" y="${boxY + 25}" font-family="${FONT_MONO}" font-size="13" font-weight="900" fill="${theme.ink}">TECH STACK &amp; WEAPONS</text>
  ${headerPill.svg}
  ${rowsMarkup}
  `;

  return svgDocument({
    width,
    height,
    title: "Tech Stack Grid",
    body
  });
}

/**
 * Generates a sleek Neo-Brutalist section header strip for Featured Builds (880 x 58).
 */
export function renderBuildsHeader(config, theme) {
  const width = 880;
  const height = 58;
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;
  const boxH = 42;

  const count = (config.projects || []).length;
  const badgeLabel = `${count} SHIPPED`;
  const badgeW = measurePillWidth(badgeLabel, { fontSize: 10.5, padX: 10, mono: true, bold: true });
  const badgePill = pill({
    x: boxX + boxW - badgeW - 18,
    y: boxY + 9,
    label: badgeLabel,
    fill: theme.accents.coral,
    stroke: "#111111",
    textColor: "#111111",
    fontSize: 10.5,
    h: 24,
    padX: 10,
    strokeWidth: 1.5
  });

  const body = `
  ${brutalistBox({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: theme.headerBg,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 2.5,
    shadowOffset: 5,
    rx: 3
  })}
  <rect x="${boxX + 18}" y="${boxY + 11}" width="24" height="20" rx="2" fill="${theme.accents.coral}" stroke="#111111" stroke-width="1.5" />
  <text x="${boxX + 30}" y="${boxY + 25}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="900" fill="#111111">02</text>
  <text x="${boxX + 52}" y="${boxY + 26}" font-family="${FONT_MONO}" font-size="13" font-weight="900" fill="${theme.ink}">FEATURED BUILDS</text>
  ${badgePill.svg}
  `;

  return svgDocument({
    width,
    height,
    title: "Featured Builds Header",
    body
  });
}

/**
 * Generates an individual clickable Featured Project Card SVG (426 x 220).
 */
export function renderProjectCard(project, index, theme) {
  const width = 426;
  const height = 220;
  const boxX = 6;
  const boxY = 6;
  const boxW = 408;
  const boxH = 204;

  const headerAccent = index % 2 === 0 ? theme.accents.yellow : theme.accents.coral;
  const codeLabel = truncateToWidth(String(project.code || `PROJECT_0${index + 1}`).toUpperCase(), 140, 11.5, { mono: true, bold: true });
  const titleText = truncateToWidth(project.name || "Untitled Project", 362, 22, { bold: true });
  const descLines = wrapText(project.description || "", 364, 13.5, 2);

  const starsLabel = `★ ${project.stars ?? 0}`;
  const starsW = measurePillWidth(starsLabel, { fontSize: 10.5, padX: 9, mono: true, bold: true });
  const starsX = boxX + boxW - starsW - 14;

  const langLabel = truncateToWidth(project.language || "Code", 100, 10.5, { mono: true, bold: true });
  const langW = measurePillWidth(langLabel, { fontSize: 10.5, padX: 9, mono: true, bold: true });
  const langX = starsX - langW - 8;

  const starsPill = pill({
    x: starsX,
    y: boxY + 8,
    label: starsLabel,
    fill: "#FFFDF7",
    stroke: "#111111",
    fontSize: 10.5,
    h: 24,
    padX: 9,
    strokeWidth: 1.5
  });

  const langPill = pill({
    x: langX,
    y: boxY + 8,
    label: langLabel,
    fill: "#FFFDF7",
    stroke: "#111111",
    fontSize: 10.5,
    h: 24,
    padX: 9,
    strokeWidth: 1.5
  });

  const ctaW = 90;
  const ctaX = boxX + boxW - ctaW - 18;
  let tagX = boxX + 20;
  const tagsMarkup = [];
  for (const tag of (project.tags || []).slice(0, 3)) {
    const tagPill = pill({
      x: tagX,
      y: boxY + 160,
      label: tag,
      fill: theme.chipBg,
      stroke: theme.chipBorder,
      textColor: theme.ink,
      fontSize: 11,
      h: 26,
      padX: 10,
      strokeWidth: 1.5
    });
    if (tagX + tagPill.width > ctaX - 12) break;
    tagsMarkup.push(tagPill.svg);
    tagX += tagPill.width + 8;
  }

  const isLiveDemo = Boolean(project.url && project.repoUrl && project.url !== project.repoUrl);
  const ctaWord = isLiveDemo ? "LIVE ↗" : "VIEW ↗";

  const body = `
  ${brutalistBox({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: theme.paper,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 2.5,
    shadowOffset: 6,
    rx: 3
  })}

  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="40" rx="2" fill="${headerAccent}" stroke="${theme.border}" stroke-width="2.5" />
  <line x1="${boxX}" y1="${boxY + 40}" x2="${boxX + boxW}" y2="${boxY + 40}" stroke="#111111" stroke-width="2" />
  <text x="${boxX + 18}" y="${boxY + 25}" font-family="${FONT_MONO}" font-size="11.5" font-weight="900" fill="#111111">${esc(codeLabel)}</text>
  ${langPill.svg}
  ${starsPill.svg}

  <text x="${boxX + 20}" y="${boxY + 78}" font-family="${FONT_SANS}" font-size="22" font-weight="900" letter-spacing="-0.4" fill="${theme.ink}">${esc(titleText)}</text>
  <text x="${boxX + 20}" y="${boxY + 106}" font-family="${FONT_SANS}" font-size="13.5" font-weight="600" fill="${theme.muted}">${esc(descLines[0])}</text>
  ${descLines[1] ? `<text x="${boxX + 20}" y="${boxY + 126}" font-family="${FONT_SANS}" font-size="13.5" font-weight="600" fill="${theme.muted}">${esc(descLines[1])}</text>` : ""}

  ${tagsMarkup.join("\n  ")}

  <rect x="${ctaX}" y="${boxY + 159}" width="${ctaW}" height="28" rx="2" fill="${headerAccent}" stroke="#111111" stroke-width="2" />
  <text x="${ctaX + ctaW / 2}" y="${boxY + 177}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="900" fill="#111111">${ctaWord}</text>
  `;

  return svgDocument({
    width,
    height,
    title: `${project.name} Project Card`,
    body
  });
}

/**
 * Generates the Telemetry & Language Mix SVG ("03 // TELEMETRY & OUTPUT") (880 x 238).
 */
export function renderStats(config, theme) {
  const width = 880;
  const height = 238;
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;
  const boxH = 222;

  const stats = config.stats || {};
  const kpis = [
    { label: "PUBLIC REPOS", value: formatStat(stats.publicRepos ?? 0), accent: theme.accents.yellow },
    { label: "TOTAL STARS", value: formatStat(stats.totalStars ?? 0), accent: theme.accents.coral },
    { label: "FOLLOWERS", value: formatStat(stats.followers ?? 0), accent: theme.ink },
    { label: "SHIP SCORE", value: String(stats.focusScore ?? "99%"), accent: theme.accents.slate }
  ];

  const kpiW = 192;
  const kpiGap = 16;
  const kpiStartX = boxX + 22;
  const kpiY = boxY + 56;

  const kpiMarkup = kpis.map((kpi, idx) => {
    const x = kpiStartX + idx * (kpiW + kpiGap);
    return `
      <rect x="${x}" y="${kpiY}" width="${kpiW}" height="76" rx="2" fill="${theme.kpiCardBg}" stroke="${theme.chipBorder}" stroke-width="1.5" />
      <rect x="${x}" y="${kpiY}" width="${kpiW}" height="6" fill="${kpi.accent}" />
      <text x="${x + 14}" y="${kpiY + 42}" font-family="${FONT_SANS}" font-size="27" font-weight="900" fill="${theme.ink}">${esc(kpi.value)}</text>
      <text x="${x + 14}" y="${kpiY + 62}" font-family="${FONT_MONO}" font-size="10.5" font-weight="800" fill="${theme.muted}">${esc(kpi.label)}</text>
    `;
  }).join("\n  ");

  const barX = boxX + 22;
  const barY = boxY + 150;
  const barW = 816;
  const barH = 20;

  const langs = (config.languages || []).filter((l) => l.percent > 0).slice(0, 5);
  const totalPct = langs.reduce((sum, l) => sum + l.percent, 0) || 100;
  const barColors = [theme.accents.yellow, theme.accents.coral, theme.ink, theme.accents.slate, "#52525B"];

  let segX = barX;
  const barSegments = langs.map((lang, idx) => {
    const isLast = idx === langs.length - 1;
    const segW = isLast ? (barX + barW - segX) : Math.max(10, Math.round((lang.percent / totalPct) * barW));
    const fill = barColors[idx % barColors.length];
    const rect = `<rect x="${segX}" y="${barY}" width="${segW}" height="${barH}" fill="${fill}" />`;
    const divider = idx > 0
      ? `<line x1="${segX}" y1="${barY}" x2="${segX}" y2="${barY + barH}" stroke="${theme.paper}" stroke-width="2" />`
      : "";
    segX += segW;
    return `${rect}\n    ${divider}`;
  }).join("\n    ");

  const legendSpacing = Math.floor(barW / Math.max(1, langs.length));
  const legendMarkup = langs.map((lang, idx) => {
    const lx = barX + idx * legendSpacing;
    const ly = barY + 44;
    const fill = barColors[idx % barColors.length];
    return `
      <rect x="${lx}" y="${ly - 10}" width="11" height="11" fill="${fill}" stroke="${theme.chipBorder}" stroke-width="1.5" />
      <text x="${lx + 18}" y="${ly}" font-family="${FONT_MONO}" font-size="11.5" font-weight="800" fill="${theme.ink}">${esc(lang.name)} ${lang.percent}%</text>
    `;
  }).join("\n  ");

  const statsHandle = truncateToWidth(config.handle || `@${config.username || "dev"}`, 146, 10.5, { mono: true, bold: true });
  const handlePillW = measurePillWidth(statsHandle, { fontSize: 10.5, padX: 10, mono: true, bold: true });
  const handlePill = pill({
    x: boxX + boxW - handlePillW - 18,
    y: boxY + 8,
    label: statsHandle,
    fill: theme.accents.yellow,
    stroke: "#111111",
    fontSize: 10.5,
    h: 24,
    padX: 10,
    strokeWidth: 1.5
  });

  const body = `
  ${brutalistBox({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: theme.paper,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 2.5,
    shadowOffset: 6,
    rx: 3
  })}
  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="40" rx="2" fill="${theme.headerBg}" stroke="${theme.border}" stroke-width="2.5" />
  <rect x="${boxX + 18}" y="${boxY + 10}" width="24" height="20" rx="2" fill="${theme.accents.yellow}" stroke="#111111" stroke-width="1.5" />
  <text x="${boxX + 30}" y="${boxY + 24}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="900" fill="#111111">03</text>
  <text x="${boxX + 52}" y="${boxY + 25}" font-family="${FONT_MONO}" font-size="13" font-weight="900" fill="${theme.ink}">TELEMETRY &amp; OUTPUT</text>
  ${handlePill.svg}

  ${kpiMarkup}

  <g>
    ${barSegments}
    <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" fill="none" stroke="${theme.chipBorder}" stroke-width="1.5" />
  </g>
  ${legendMarkup}
  `;

  return svgDocument({
    width,
    height,
    title: "GitHub Telemetry and Language Breakdown",
    body
  });
}

/**
 * Generates the Call-To-Action Footer Banner SVG (880 x 102).
 */
export function renderFooter(config, theme) {
  const width = 880;
  const height = 102;
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;
  const boxH = 84;

  const footer = config.footer || {};
  const headline = truncateToWidth(footer.headline || "GOT AN IDEA? LET'S BUILD.", 610, 19, { bold: true });
  const subline = truncateToWidth(footer.subline || "Open to interesting problems & collabs.", 610, 13.5);
  const ctaLabel = truncateToWidth(String(footer.ctaLabel || "PORTFOLIO ->").toUpperCase(), 120, 12, { mono: true, bold: true });

  const ctaX = boxX + boxW - 170;
  const ctaY = boxY + 21;
  const ctaW = 146;
  const ctaH = 42;

  const body = `
  ${brutalistBox({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: theme.accents.yellow,
    stroke: theme.mode === "dark" ? theme.border : "#111111",
    shadow: theme.shadow,
    strokeWidth: 2.5,
    shadowOffset: 6,
    rx: 3
  })}

  <text x="${boxX + 26}" y="${boxY + 38}" font-family="${FONT_SANS}" font-size="19" font-weight="900" letter-spacing="-0.4" fill="#111111">${esc(headline)}</text>
  <text x="${boxX + 26}" y="${boxY + 62}" font-family="${FONT_SANS}" font-size="13.5" font-weight="700" fill="#222222">${esc(subline)}</text>

  <rect x="${ctaX + 3}" y="${ctaY + 3}" width="${ctaW}" height="${ctaH}" rx="2" fill="${theme.accents.coral}" />
  <rect x="${ctaX}" y="${ctaY}" width="${ctaW}" height="${ctaH}" rx="2" fill="#111111" stroke="#111111" stroke-width="2" />
  <text x="${ctaX + ctaW / 2}" y="${ctaY + 25}" text-anchor="middle" font-family="${FONT_MONO}" font-size="12" font-weight="900" fill="#FFE600">${esc(ctaLabel)}</text>
  `;

  return svgDocument({
    width,
    height,
    title: "Profile Call to Action Footer",
    body
  });
}

function formatStat(num) {
  const n = Number(num);
  if (!Number.isFinite(n)) return String(num);
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}
