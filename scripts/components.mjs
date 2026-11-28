import {
  FONT_MONO,
  FONT_SANS,
  brutalistBox,
  esc,
  estimateTextWidth,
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
 * Generates the 2-column Bento Box SVG ("01 // WHAT I DO" + "02 // CURRENTLY") (880 x 244).
 */
export function renderBento(config, theme) {
  const width = 880;
  const height = 244;
  const cardW = 420;
  const cardH = 228;
  const leftX = 6;
  const rightX = 446;
  const cardY = 6;

  const bulletColors = [theme.accents.yellow, theme.accents.coral, theme.accents.sky];
  const aboutItems = (config.about || []).slice(0, 3);
  const aboutMarkup = aboutItems.map((item, idx) => {
    const rowY = cardY + 66 + idx * 52;
    const lines = wrapText(item, 344, 13.5, 2, { bold: false });
    const markerColor = bulletColors[idx % bulletColors.length];
    return `
      <rect x="${leftX + 22}" y="${rowY - 10}" width="12" height="12" fill="${markerColor}" stroke="#111111" stroke-width="2" />
      <text x="${leftX + 46}" y="${rowY}" font-family="${FONT_SANS}" font-size="13.5" font-weight="700" fill="${theme.ink}">${esc(lines[0])}</text>
      ${lines[1] ? `<text x="${leftX + 46}" y="${rowY + 18}" font-family="${FONT_SANS}" font-size="13.5" font-weight="700" fill="${theme.muted}">${esc(lines[1])}</text>` : ""}
    `;
  }).join("\n  ");

  const currentItems = (config.currently || []).slice(0, 3);
  const currentMarkup = currentItems.map((item, idx) => {
    const rowY = cardY + 62 + idx * 52;
    const keyLabel = truncateToWidth(String(item.key || "NOW").toUpperCase(), 88, 11, { mono: true, bold: true });
    const keyPill = pill({
      x: rightX + 22,
      y: rowY,
      label: keyLabel,
      fill: resolveAccent(theme, item.accent),
      stroke: "#111111",
      shadow: theme.mode === "dark" ? "#FFFDF5" : "#111111",
      fontSize: 11,
      h: 28,
      padX: 10,
      shadowOffset: 3
    });
    const valX = rightX + 22 + keyPill.width + 14;
    const valMaxW = rightX + cardW - valX - 18;
    const valText = truncateToWidth(item.value || "", valMaxW, 13.5, { bold: true });
    return `
      ${keyPill.svg}
      <text x="${valX}" y="${rowY + 19}" font-family="${FONT_SANS}" font-size="13.5" font-weight="700" fill="${theme.ink}">${esc(valText)}</text>
    `;
  }).join("\n  ");

  const body = `
  <!-- Left Card: What I Do -->
  ${brutalistBox({
    x: leftX,
    y: cardY,
    w: cardW,
    h: cardH,
    fill: theme.paper,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 3,
    shadowOffset: 6,
    rx: 3
  })}
  <rect x="${leftX}" y="${cardY}" width="${cardW}" height="40" rx="2" fill="${theme.accents.mint}" stroke="${theme.border}" stroke-width="3" />
  <line x1="${leftX}" y1="${cardY + 40}" x2="${leftX + cardW}" y2="${cardY + 40}" stroke="#111111" stroke-width="3" />
  <text x="${leftX + 18}" y="${cardY + 25}" font-family="${FONT_MONO}" font-size="13.5" font-weight="900" fill="#111111">01 // WHAT I DO</text>
  <text x="${leftX + cardW - 18}" y="${cardY + 25}" text-anchor="end" font-family="${FONT_MONO}" font-size="12" font-weight="800" fill="#111111">[+ ]</text>
  ${aboutMarkup}

  <!-- Right Card: Currently -->
  ${brutalistBox({
    x: rightX,
    y: cardY,
    w: cardW,
    h: cardH,
    fill: theme.paper,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 3,
    shadowOffset: 6,
    rx: 3
  })}
  <rect x="${rightX}" y="${cardY}" width="${cardW}" height="40" rx="2" fill="${theme.accents.lilac}" stroke="${theme.border}" stroke-width="3" />
  <line x1="${rightX}" y1="${cardY + 40}" x2="${rightX + cardW}" y2="${cardY + 40}" stroke="#111111" stroke-width="3" />
  <text x="${rightX + 18}" y="${cardY + 25}" font-family="${FONT_MONO}" font-size="13.5" font-weight="900" fill="#111111">02 // CURRENTLY</text>
  <text x="${rightX + cardW - 18}" y="${cardY + 25}" text-anchor="end" font-family="${FONT_MONO}" font-size="12" font-weight="800" fill="#111111">LIVE</text>
  ${currentMarkup}
  `;

  return svgDocument({
    width,
    height,
    title: "About and Currently Bento Cards",
    body
  });
}

/**
 * Generates the Tech Stack Grid SVG ("03 // TECH STACK & WEAPONS") (880 x 264).
 */
export function renderStack(config, theme) {
  const width = 880;
  const rows = (config.stack || []).slice(0, 4);
  const rowCount = Math.max(1, rows.length);
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;
  const boxH = 68 + rowCount * 58;
  const height = boxH + 18;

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

  const rowsMarkup = rows.map((group, idx) => {
    const rowY = boxY + 62 + idx * 58;
    const catLabel = truncateToWidth(String(group.category || "STACK").toUpperCase(), 118, 11.5, { mono: true, bold: true });
    const catFill = resolveAccent(theme, group.accent);

    let cursorX = boxX + 182;
    const maxRight = boxX + boxW - 22;
    const chipMarkup = [];

    for (const item of group.items || []) {
      const chip = pill({
        x: cursorX,
        y: rowY + 3,
        label: item,
        fill: theme.mode === "dark" ? "#262632" : "#FFFFFF",
        stroke: theme.border,
        shadow: theme.mode === "dark" ? catFill : "#111111",
        textColor: theme.ink,
        fontSize: 12.5,
        h: 32,
        padX: 13,
        shadowOffset: 3,
        mono: true,
        bold: true
      });
      if (cursorX + chip.width > maxRight) break;
      chipMarkup.push(chip.svg);
      cursorX += chip.width + 12;
    }

    return `
      <rect x="${boxX + 24}" y="${rowY + 3}" width="138" height="36" rx="2" fill="${theme.mode === "dark" ? "#FFFDF5" : "#111111"}" />
      <rect x="${boxX + 21}" y="${rowY}" width="138" height="36" rx="2" fill="${catFill}" stroke="#111111" stroke-width="2" />
      <text x="${boxX + 90}" y="${rowY + 22}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11.5" font-weight="900" fill="#111111">${esc(catLabel)}</text>
      ${chipMarkup.join("\n      ")}
    `;
  }).join("\n  ");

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
  <text x="${boxX + 20}" y="${boxY + 25}" font-family="${FONT_MONO}" font-size="13.5" font-weight="900" fill="#111111">03 // TECH STACK &amp; WEAPONS</text>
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
  <text x="${boxX + 20}" y="${boxY + 25}" font-family="${FONT_MONO}" font-size="13.5" font-weight="900" fill="#111111">04 // TELEMETRY &amp; OUTPUT</text>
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
