import {
  FONT_MONO,
  FONT_SANS,
  brutalistBox,
  esc,
  estimateTextWidth,
  measurePillWidth,
  pill,
  resolveAccent,
  socialIcon,
  svgDocument,
  truncateToWidth,
  wrapText
} from "./theme.mjs";

/**
 * Generates the Hero Banner SVG (880 x 344).
 */
export function renderHero(config, theme) {
  const width = 880;
  const height = 344;
  const boxX = 6;
  const boxY = 6;
  const boxW = 854;
  const boxH = 320;
  const titleBarH = 40;
  const marqueeH = 46;
  const marqueeY = boxY + boxH - marqueeH;

  const yellow = theme.accents.yellow;
  const coral = theme.accents.coral;
  const mint = theme.accents.mint;
  const sky = theme.accents.sky;

  // Status + handle pills
  const statusText = String(config.status || "SHIPPING DAILY").toUpperCase();
  const statusTextW = estimateTextWidth(statusText, 11.5, { mono: true, bold: true });
  const statusW = statusTextW + 44;
  const statusX = 32;
  const statusY = 64;

  const handleLabel = config.handle || `@${config.username || "dev"}`;
  const handlePill = pill({
    x: statusX + statusW + 12,
    y: statusY,
    label: handleLabel,
    fill: sky,
    stroke: "#111111",
    shadow: theme.mode === "dark" ? "#FFFDF5" : "#111111",
    fontSize: 11.5,
    h: 28,
    padX: 12,
    shadowOffset: 3
  });

  // Sticker top-right
  const stickerText = String(config.stickerText || "NO FLUFF. JUST CODE.").toUpperCase();
  const stickerW = Math.min(220, Math.max(150, estimateTextWidth(stickerText, 11.5, { mono: true, bold: true }) + 28));
  const stickerX = boxX + boxW - stickerW - 22;
  const stickerY = 74;
  const stickerCx = stickerX + stickerW / 2;
  const stickerCy = stickerY + 19;

  // Giant Name (scales safely so it never overlaps right-side sticker)
  const rawHeading = `HEY, I'M ${String(config.displayName || "DEV.").toUpperCase()}`;
  const maxHeroW = 560;
  let heroFontSize = 50;
  while (heroFontSize > 28 && estimateTextWidth(rawHeading, heroFontSize, { bold: true }) > maxHeroW) {
    heroFontSize -= 2;
  }
  const heading = truncateToWidth(rawHeading, maxHeroW, heroFontSize, { bold: true });

  // Tagline + blinking block cursor (inline tspan tracks font advance across all OSes)
  const rawTagline = `> ${config.tagline || "Full-Stack Builder"}`;
  const tagline = truncateToWidth(rawTagline, 660, 18, { mono: true, bold: true });

  // Bio lines
  const bioInput = Array.isArray(config.bio) ? config.bio : [String(config.bio || "")];
  const bioLine1 = truncateToWidth(bioInput[0] || "", 690, 14.5);
  const bioLine2 = truncateToWidth(bioInput[1] || "", 690, 14.5);

  // Seamless marquee ticker using explicit textLength
  const rawMarquee = (config.marqueeText || "BUILDING BOLD PRODUCTS  ★  OPEN TO COLLAB  ★  ").toUpperCase();
  const marqueeUnit = rawMarquee.endsWith(" ") ? rawMarquee : `${rawMarquee}  `;
  const unitW = Math.max(854, estimateTextWidth(marqueeUnit, 13.5, { mono: true, bold: true }) + 24);

  const defs = `
    <pattern id="dotGrid" width="18" height="18" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.3" fill="${theme.ink}" fill-opacity="${theme.dotOpacity}" />
    </pattern>
    <clipPath id="marqueeClip">
      <rect x="${boxX + 2}" y="${marqueeY + 2}" width="${boxW - 4}" height="${marqueeH - 4}" />
    </clipPath>
  `;

  const style = `
    @keyframes blinkCursor {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    @keyframes pulseDot {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.25); opacity: 0.65; }
    }
    @keyframes marqueeSlide {
      0% { transform: translateX(0px); }
      100% { transform: translateX(-${unitW}px); }
    }
    .cursor { animation: blinkCursor 1.05s steps(1, end) infinite; }
    .pulse-dot { transform-origin: ${statusX + 16}px ${statusY + 14}px; animation: pulseDot 2s ease-in-out infinite; }
    .marquee-track { animation: marqueeSlide 18s linear infinite; }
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
    strokeWidth: 3,
    shadowOffset: 8,
    rx: 4
  })}

  <!-- Dot grid backdrop inside hero body -->
  <rect x="${boxX + 2}" y="${boxY + titleBarH}" width="${boxW - 4}" height="${boxH - titleBarH - marqueeH}" fill="url(#dotGrid)" />

  <!-- Top Window Title Bar -->
  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${titleBarH}" rx="2" fill="${yellow}" stroke="${theme.border}" stroke-width="3" />
  <line x1="${boxX}" y1="${boxY + titleBarH}" x2="${boxX + boxW}" y2="${boxY + titleBarH}" stroke="#111111" stroke-width="3" />
  <rect x="24" y="19" width="14" height="14" fill="${coral}" stroke="#111111" stroke-width="2" />
  <rect x="44" y="19" width="14" height="14" fill="#FFFDF5" stroke="#111111" stroke-width="2" />
  <rect x="64" y="19" width="14" height="14" fill="${mint}" stroke="#111111" stroke-width="2" />
  <text x="96" y="31" font-family="${FONT_MONO}" font-size="13" font-weight="800" fill="#111111">~/github/README.md</text>
  <text x="${boxX + boxW - 20}" y="31" text-anchor="end" font-family="${FONT_MONO}" font-size="12" font-weight="800" fill="#111111">NEO-BRUTAL // v1.0</text>

  <!-- Status Pill -->
  <rect x="${statusX + 3}" y="${statusY + 3}" width="${statusW}" height="28" rx="2" fill="${theme.mode === "dark" ? "#FFFDF5" : "#111111"}" />
  <rect x="${statusX}" y="${statusY}" width="${statusW}" height="28" rx="2" fill="${mint}" stroke="#111111" stroke-width="2" />
  <circle class="pulse-dot" cx="${statusX + 16}" cy="${statusY + 14}" r="5" fill="#16A34A" stroke="#111111" stroke-width="1.5" />
  <text x="${statusX + 28}" y="${statusY + 18}" font-family="${FONT_MONO}" font-size="11.5" font-weight="800" fill="#111111">${esc(statusText)}</text>

  <!-- Handle Pill -->
  ${handlePill.svg}

  <!-- Tilted Sticker -->
  <g transform="rotate(-3 ${stickerCx} ${stickerCy})">
    <rect x="${stickerX + 4}" y="${stickerY + 4}" width="${stickerW}" height="38" rx="2" fill="${theme.mode === "dark" ? "#FFFDF5" : "#111111"}" />
    <rect x="${stickerX}" y="${stickerY}" width="${stickerW}" height="38" rx="2" fill="${coral}" stroke="#111111" stroke-width="2.5" />
    <text x="${stickerCx}" y="${stickerY + 23}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11.5" font-weight="900" fill="#111111">${esc(stickerText)}</text>
  </g>

  <!-- Hero Headline -->
  <text x="32" y="154" font-family="${FONT_SANS}" font-size="${heroFontSize}" font-weight="900" letter-spacing="-1.2" fill="${theme.ink}">${esc(heading)}</text>

  <!-- Tagline + Blinking Cursor -->
  <text x="32" y="194" font-family="${FONT_MONO}" font-size="18" font-weight="800" fill="${theme.ink}">${esc(tagline)}<tspan class="cursor" fill="${coral}"> █</tspan></text>

  <!-- Bio Lines -->
  <text x="32" y="228" font-family="${FONT_SANS}" font-size="14.5" font-weight="600" fill="${theme.muted}">${esc(bioLine1)}</text>
  ${bioLine2 ? `<text x="32" y="251" font-family="${FONT_SANS}" font-size="14.5" font-weight="600" fill="${theme.muted}">${esc(bioLine2)}</text>` : ""}

  <!-- Geometric Brutalist Sparkle Accent -->
  <g transform="translate(772, 194)">
    <path d="M30 4 L37 23 L56 30 L37 37 L30 56 L23 37 L4 30 L23 23 Z" fill="${theme.mode === "dark" ? "#FFFDF5" : "#111111"}" transform="translate(4, 4)" />
    <path d="M30 4 L37 23 L56 30 L37 37 L30 56 L23 37 L4 30 L23 23 Z" fill="${yellow}" stroke="#111111" stroke-width="2.5" stroke-linejoin="miter" />
    <circle cx="30" cy="30" r="4.5" fill="${coral}" stroke="#111111" stroke-width="2" />
  </g>

  <!-- Bottom Marquee Strip -->
  <rect x="${boxX}" y="${marqueeY}" width="${boxW}" height="${marqueeH}" fill="${theme.marqueeBg}" stroke="${theme.border}" stroke-width="3" />
  <g clip-path="url(#marqueeClip)">
    <g class="marquee-track">
      <text x="0" y="${marqueeY + 28}" textLength="${unitW}" lengthAdjust="spacing" font-family="${FONT_MONO}" font-size="13.5" font-weight="900" fill="${theme.marqueeFg}">${esc(marqueeUnit)}</text>
      <text x="${unitW}" y="${marqueeY + 28}" textLength="${unitW}" lengthAdjust="spacing" font-family="${FONT_MONO}" font-size="13.5" font-weight="900" fill="${theme.marqueeFg}">${esc(marqueeUnit)}</text>
    </g>
  </g>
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
 * Generates an individual clickable Social CTA Button SVG (206 x 54).
 */
export function renderSocialButton(social, theme) {
  const width = 206;
  const height = 54;
  const fill = resolveAccent(theme, social.accent);
  const label = truncateToWidth(String(social.label || "LINK").toUpperCase(), 110, 12.5, { mono: true, bold: true });
  const borderColor = theme.mode === "dark" ? "#FFFDF5" : "#111111";
  const shadowColor = theme.mode === "dark"
    ? (social.accent === "yellow" ? theme.accents.coral : theme.accents.yellow)
    : "#111111";

  const body = `
  <rect x="8" y="8" width="192" height="40" rx="3" fill="${shadowColor}" />
  <rect x="3" y="3" width="192" height="40" rx="3" fill="${fill}" stroke="${borderColor}" stroke-width="2.5" />
  ${socialIcon(social.icon, 16, 15, "#111111")}
  <text x="41" y="27" font-family="${FONT_MONO}" font-size="12.5" font-weight="900" fill="#111111">${esc(label)}</text>
  <text x="180" y="27" text-anchor="end" font-family="${FONT_MONO}" font-size="14" font-weight="900" fill="#111111">↗</text>
  `;

  return svgDocument({
    width,
    height,
    title: `${social.label} Link Button`,
    body
  });
}

/**
 * Generates the Tech Stack Grid SVG ("01 // TECH STACK & WEAPONS") with automatic multi-line chip wrapping.
 */
export function renderStack(config, theme) {
  const width = 880;
  const rows = config.stack || [];
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;

  const headerLabel = "DAILY DRIVERS";
  const headerPillW = Math.max(44, estimateTextWidth(headerLabel, 11, { mono: true, bold: true }) + 22);
  const headerPill = pill({
    x: boxX + boxW - headerPillW - 18,
    y: boxY + 7,
    label: headerLabel,
    fill: theme.accents.yellow,
    stroke: "#111111",
    shadow: "#111111",
    fontSize: 11,
    h: 26,
    padX: 11,
    shadowOffset: 2
  });

  const catBoxW = 134;
  const startX = boxX + 168;
  const maxRight = boxX + boxW - 18;
  const chipLineH = 34;
  let currentY = boxY + 54;

  const rowsMarkup = rows.map((group, idx) => {
    const rowY = currentY;
    const catLabel = truncateToWidth(String(group.category || "STACK").toUpperCase(), catBoxW - 12, 11, { mono: true, bold: true });
    const catFill = resolveAccent(theme, group.accent);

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
        fill: theme.mode === "dark" ? "#262632" : "#FFFFFF",
        stroke: theme.border,
        shadow: theme.mode === "dark" ? catFill : "#111111",
        textColor: theme.ink,
        fontSize: 11.5,
        h: 27,
        padX: 10,
        shadowOffset: 2,
        mono: true,
        bold: true,
        minWidth: 36
      });
      chipMarkup.push(chip.svg);
      cursorX += chip.width + 9;
    }

    const rowHeight = Math.max(38, linesUsed * chipLineH + 6);
    const divider = idx < rows.length - 1
      ? `<line x1="${boxX + 18}" y1="${rowY + rowHeight - 2}" x2="${boxX + boxW - 18}" y2="${rowY + rowHeight - 2}" stroke="${theme.ink}" stroke-opacity="0.12" stroke-width="1" stroke-dasharray="3 3" />`
      : "";
    currentY += rowHeight + 6;

    return `
      <rect x="${boxX + 20}" y="${rowY + 2}" width="${catBoxW}" height="27" rx="2" fill="${theme.mode === "dark" ? "#FFFDF5" : "#111111"}" />
      <rect x="${boxX + 18}" y="${rowY}" width="${catBoxW}" height="27" rx="2" fill="${catFill}" stroke="#111111" stroke-width="2" />
      <text x="${boxX + 18 + catBoxW / 2}" y="${rowY + 18}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="900" fill="#111111">${esc(catLabel)}</text>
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
    strokeWidth: 3,
    shadowOffset: 6,
    rx: 3
  })}
  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="40" rx="2" fill="${theme.accents.sky}" stroke="${theme.border}" stroke-width="3" />
  <line x1="${boxX}" y1="${boxY + 40}" x2="${boxX + boxW}" y2="${boxY + 40}" stroke="#111111" stroke-width="3" />
  <text x="${boxX + 20}" y="${boxY + 25}" font-family="${FONT_MONO}" font-size="13.5" font-weight="900" fill="#111111">01 // TECH STACK &amp; WEAPONS</text>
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
 * Generates a Neo-Brutalist section header strip for Featured Builds (880 x 62).
 */
export function renderBuildsHeader(config, theme) {
  const width = 880;
  const height = 62;
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;
  const boxH = 44;

  const count = (config.projects || []).length;
  const badgeLabel = `${count} SHIPPED`;
  const badgeW = Math.max(44, estimateTextWidth(badgeLabel, 11, { mono: true, bold: true }) + 22);
  const badgePill = pill({
    x: boxX + boxW - badgeW - 18,
    y: boxY + 9,
    label: badgeLabel,
    fill: theme.accents.yellow,
    stroke: "#111111",
    shadow: "#111111",
    fontSize: 11,
    h: 26,
    padX: 11,
    shadowOffset: 2
  });

  const body = `
  ${brutalistBox({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: theme.accents.lilac,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 3,
    shadowOffset: 6,
    rx: 3
  })}
  <rect x="${boxX + 18}" y="${boxY + 11}" width="22" height="22" rx="2" fill="${theme.accents.yellow}" stroke="#111111" stroke-width="2" />
  <path d="M${boxX + 31} ${boxY + 14} L${boxX + 24} ${boxY + 23} L${boxX + 29} ${boxY + 23} L${boxX + 27} ${boxY + 30} L${boxX + 34} ${boxY + 21} L${boxX + 29} ${boxY + 21} Z" fill="#111111" />
  <text x="${boxX + 50}" y="${boxY + 27}" font-family="${FONT_MONO}" font-size="14" font-weight="900" fill="#111111">02 // FEATURED BUILDS</text>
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
 * Generates an individual clickable Featured Project Card SVG (426 x 226).
 */
export function renderProjectCard(project, index, theme) {
  const width = 426;
  const height = 226;
  const boxX = 6;
  const boxY = 6;
  const boxW = 408;
  const boxH = 208;

  const headerAccent = resolveAccent(theme, project.accent);
  const codeLabel = truncateToWidth(String(project.code || `PROJECT_0${index + 1}`).toUpperCase(), 140, 12, { mono: true, bold: true });
  const titleText = truncateToWidth(project.name || "Untitled Project", 362, 22, { bold: true });
  const descLines = wrapText(project.description || "", 364, 13.5, 2);

  // Right-aligned stars + language pills in header
  const starsLabel = `★ ${project.stars ?? 0}`;
  const starsTextW = estimateTextWidth(starsLabel, 11, { mono: true, bold: true });
  const starsW = Math.max(48, starsTextW + 18);
  const starsX = boxX + boxW - starsW - 14;

  const langLabel = truncateToWidth(project.language || "Code", 100, 11, { mono: true, bold: true });
  const langW = Math.max(48, estimateTextWidth(langLabel, 11, { mono: true, bold: true }) + 18);
  const langX = starsX - langW - 8;

  const starsPill = pill({
    x: starsX,
    y: boxY + 8,
    label: starsLabel,
    fill: "#FFFDF5",
    stroke: "#111111",
    shadow: "#111111",
    fontSize: 11,
    h: 24,
    padX: 9,
    shadowOffset: 2
  });

  const langPill = pill({
    x: langX,
    y: boxY + 8,
    label: langLabel,
    fill: theme.accents.cream,
    stroke: "#111111",
    shadow: "#111111",
    fontSize: 11,
    h: 24,
    padX: 9,
    shadowOffset: 2
  });

  // Bottom tech tags (left side, capped cleanly before VIEW button)
  const ctaW = 94;
  const ctaX = boxX + boxW - ctaW - 18;
  let tagX = boxX + 20;
  const tagsMarkup = [];
  for (const tag of (project.tags || []).slice(0, 3)) {
    const tagPill = pill({
      x: tagX,
      y: boxY + 162,
      label: tag,
      fill: theme.mode === "dark" ? "#262632" : theme.surfaceAlt,
      stroke: theme.border,
      shadow: theme.mode === "dark" ? headerAccent : "#111111",
      textColor: theme.ink,
      fontSize: 11,
      h: 26,
      padX: 10,
      shadowOffset: 2
    });
    if (tagX + tagPill.width > ctaX - 12) break;
    tagsMarkup.push(tagPill.svg);
    tagX += tagPill.width + 8;
  }

  const ctaFill = theme.mode === "dark" ? headerAccent : "#111111";
  const ctaText = theme.mode === "dark" ? "#111111" : "#FFE600";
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
    shadow: theme.mode === "dark" ? headerAccent : "#111111",
    strokeWidth: 3,
    shadowOffset: 6,
    rx: 3
  })}

  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="40" rx="2" fill="${headerAccent}" stroke="${theme.border}" stroke-width="3" />
  <line x1="${boxX}" y1="${boxY + 40}" x2="${boxX + boxW}" y2="${boxY + 40}" stroke="#111111" stroke-width="3" />
  <text x="${boxX + 18}" y="${boxY + 25}" font-family="${FONT_MONO}" font-size="12" font-weight="900" fill="#111111">${esc(codeLabel)}</text>
  ${langPill.svg}
  ${starsPill.svg}

  <text x="${boxX + 20}" y="${boxY + 80}" font-family="${FONT_SANS}" font-size="22" font-weight="900" letter-spacing="-0.4" fill="${theme.ink}">${esc(titleText)}</text>
  <text x="${boxX + 20}" y="${boxY + 109}" font-family="${FONT_SANS}" font-size="13.5" font-weight="600" fill="${theme.muted}">${esc(descLines[0])}</text>
  ${descLines[1] ? `<text x="${boxX + 20}" y="${boxY + 129}" font-family="${FONT_SANS}" font-size="13.5" font-weight="600" fill="${theme.muted}">${esc(descLines[1])}</text>` : ""}

  ${tagsMarkup.join("\n  ")}

  <rect x="${ctaX + 3}" y="${boxY + 165}" width="${ctaW}" height="28" rx="2" fill="${theme.mode === "dark" ? "#FFFDF5" : headerAccent}" />
  <rect x="${ctaX}" y="${boxY + 162}" width="${ctaW}" height="28" rx="2" fill="${ctaFill}" stroke="${theme.border}" stroke-width="2" />
  <text x="${ctaX + ctaW / 2}" y="${boxY + 180}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="900" fill="${ctaText}">${ctaWord}</text>
  `;

  return svgDocument({
    width,
    height,
    title: `${project.name} Project Card`,
    body
  });
}

/**
 * Generates the Telemetry & Language Mix SVG ("04 // TELEMETRY & OUTPUT") (880 x 232).
 */
export function renderStats(config, theme) {
  const width = 880;
  const height = 242;
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;
  const boxH = 226;

  const stats = config.stats || {};
  const kpis = [
    { label: "PUBLIC REPOS", value: formatStat(stats.publicRepos ?? 0), accent: "yellow" },
    { label: "TOTAL STARS", value: formatStat(stats.totalStars ?? 0), accent: "coral" },
    { label: "FOLLOWERS", value: formatStat(stats.followers ?? 0), accent: "mint" },
    { label: "SHIP SCORE", value: String(stats.focusScore ?? "99%"), accent: "sky" }
  ];

  const kpiW = 192;
  const kpiGap = 16;
  const kpiStartX = boxX + 22;
  const kpiY = boxY + 58;

  const kpiMarkup = kpis.map((kpi, idx) => {
    const x = kpiStartX + idx * (kpiW + kpiGap);
    const accent = resolveAccent(theme, kpi.accent);
    return `
      <rect x="${x + 4}" y="${kpiY + 4}" width="${kpiW}" height="78" rx="2" fill="${theme.mode === "dark" ? accent : "#111111"}" />
      <rect x="${x}" y="${kpiY}" width="${kpiW}" height="78" rx="2" fill="${theme.kpiCardBg}" stroke="${theme.border}" stroke-width="2.5" />
      <rect x="${x}" y="${kpiY}" width="${kpiW}" height="9" fill="${accent}" stroke="${theme.border}" stroke-width="2" />
      <text x="${x + 14}" y="${kpiY + 45}" font-family="${FONT_SANS}" font-size="27" font-weight="900" fill="${theme.ink}">${esc(kpi.value)}</text>
      <text x="${x + 14}" y="${kpiY + 65}" font-family="${FONT_MONO}" font-size="11" font-weight="800" fill="${theme.muted}">${esc(kpi.label)}</text>
    `;
  }).join("\n  ");

  // Language mix bar
  const barX = boxX + 22;
  const barY = boxY + 154;
  const barW = 816;
  const barH = 22;

  const langs = (config.languages || []).filter((l) => l.percent > 0).slice(0, 5);
  const totalPct = langs.reduce((sum, l) => sum + l.percent, 0) || 100;

  let segX = barX;
  const barSegments = langs.map((lang, idx) => {
    const isLast = idx === langs.length - 1;
    const segW = isLast ? (barX + barW - segX) : Math.max(12, Math.round((lang.percent / totalPct) * barW));
    const fill = resolveAccent(theme, lang.accent);
    const rect = `<rect x="${segX}" y="${barY}" width="${segW}" height="${barH}" fill="${fill}" />`;
    const divider = idx > 0
      ? `<line x1="${segX}" y1="${barY}" x2="${segX}" y2="${barY + barH}" stroke="#111111" stroke-width="2.5" />`
      : "";
    segX += segW;
    return `${rect}\n    ${divider}`;
  }).join("\n    ");

  // Legend items spaced evenly with generous breathing room below bar shadow
  const legendSpacing = Math.floor(barW / Math.max(1, langs.length));
  const legendMarkup = langs.map((lang, idx) => {
    const lx = barX + idx * legendSpacing;
    const ly = barY + 48;
    const fill = resolveAccent(theme, lang.accent);
    return `
      <rect x="${lx}" y="${ly - 10}" width="12" height="12" fill="${fill}" stroke="${theme.border}" stroke-width="2" />
      <text x="${lx + 20}" y="${ly}" font-family="${FONT_MONO}" font-size="12" font-weight="800" fill="${theme.ink}">${esc(lang.name)} ${lang.percent}%</text>
    `;
  }).join("\n  ");

  const statsHandle = truncateToWidth(config.handle || `@${config.username || "dev"}`, 146, 11, { mono: true, bold: true });
  const handlePillW = Math.max(44, estimateTextWidth(statsHandle, 11, { mono: true, bold: true }) + 22);
  const handlePill = pill({
    x: boxX + boxW - handlePillW - 18,
    y: boxY + 7,
    label: statsHandle,
    fill: theme.accents.yellow,
    stroke: "#111111",
    shadow: "#111111",
    fontSize: 11,
    h: 26,
    padX: 11,
    shadowOffset: 2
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
    strokeWidth: 3,
    shadowOffset: 6,
    rx: 3
  })}
  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="40" rx="2" fill="${theme.accents.coral}" stroke="${theme.border}" stroke-width="3" />
  <line x1="${boxX}" y1="${boxY + 40}" x2="${boxX + boxW}" y2="${boxY + 40}" stroke="#111111" stroke-width="3" />
  <text x="${boxX + 20}" y="${boxY + 25}" font-family="${FONT_MONO}" font-size="13.5" font-weight="900" fill="#111111">03 // TELEMETRY &amp; OUTPUT</text>
  ${handlePill.svg}

  ${kpiMarkup}

  <rect x="${barX + 3}" y="${barY + 3}" width="${barW}" height="${barH}" fill="${theme.mode === "dark" ? "#FFFDF5" : "#111111"}" />
  <g>
    ${barSegments}
    <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" fill="none" stroke="${theme.border}" stroke-width="2.5" />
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
 * Generates the Call-To-Action Footer Banner SVG (880 x 108).
 */
export function renderFooter(config, theme) {
  const width = 880;
  const height = 108;
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;
  const boxH = 88;

  const footer = config.footer || {};
  const headline = truncateToWidth(footer.headline || "GOT AN IDEA? LET'S BUILD.", 610, 20, { bold: true });
  const subline = truncateToWidth(footer.subline || "Open to interesting problems & collabs.", 610, 13.5);
  const ctaLabel = truncateToWidth(String(footer.ctaLabel || "SAY HI ->").toUpperCase(), 120, 13, { mono: true, bold: true });

  const ctaX = boxX + boxW - 172;
  const ctaY = boxY + 21;
  const ctaW = 148;
  const ctaH = 46;

  const body = `
  ${brutalistBox({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: theme.accents.yellow,
    stroke: theme.mode === "dark" ? "#FFFDF5" : "#111111",
    shadow: theme.mode === "dark" ? "#FFFDF5" : "#111111",
    strokeWidth: 3,
    shadowOffset: 6,
    rx: 3
  })}

  <text x="${boxX + 26}" y="${boxY + 40}" font-family="${FONT_SANS}" font-size="20" font-weight="900" letter-spacing="-0.4" fill="#111111">${esc(headline)}</text>
  <text x="${boxX + 26}" y="${boxY + 66}" font-family="${FONT_SANS}" font-size="13.5" font-weight="700" fill="#222222">${esc(subline)}</text>

  <g transform="rotate(-1.5 ${ctaX + ctaW / 2} ${ctaY + ctaH / 2})">
    <rect x="${ctaX + 4}" y="${ctaY + 4}" width="${ctaW}" height="${ctaH}" rx="2" fill="${theme.accents.coral}" stroke="#111111" stroke-width="2" />
    <rect x="${ctaX}" y="${ctaY}" width="${ctaW}" height="${ctaH}" rx="2" fill="#111111" stroke="#111111" stroke-width="2.5" />
    <text x="${ctaX + ctaW / 2}" y="${ctaY + 28}" text-anchor="middle" font-family="${FONT_MONO}" font-size="13" font-weight="900" fill="#FFE600">${esc(ctaLabel)}</text>
  </g>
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
