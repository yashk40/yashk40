import {
  FONT_MONO,
  FONT_SANS,
  chamferPoints,
  esc,
  estimateTextWidth,
  mangaPanel,
  measurePillWidth,
  pill,
  socialIcon,
  svgDocument,
  truncateToWidth,
  wrapText
} from "./theme.mjs";

/**
 * Generates an animated 2D Manga Panel Hero Banner SVG (880 x 272).
 * Features split comic panel geometry, halftone screentone, animated speedlines,
 * kinetic crimson katana slash, 2D stylized anime coder crest, and drifting embers/petals.
 */
export function renderHero(config, theme) {
  const width = 880;
  const height = 272;
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;
  const boxH = 252;

  const crimson = theme.crimson;
  const handleLabel = config.handle || `@${config.username || "dev"}`;
  const statusText = String(config.status || "SHIPPING DAILY").toUpperCase();

  const chPill = pill({
    x: boxX + 24,
    y: boxY + 20,
    label: `CH.01 // ${handleLabel.toUpperCase()}`,
    fill: crimson,
    stroke: crimson,
    textColor: "#FFFFFF",
    fontSize: 11,
    h: 24,
    padX: 10,
    strokeWidth: 1.5,
    chamfer: 5
  });

  const statusW = measurePillWidth(statusText, { fontSize: 10.5, padX: 15, mono: true, bold: true, minWidth: 110 }) + 10;
  const statusX = boxX + 24 + chPill.width + 10;
  const statusY = boxY + 20;

  const rawHeading = `HEY, I'M ${String(config.displayName || "DEV.").toUpperCase()}`;
  const maxHeroW = 550;
  let heroFontSize = 48;
  while (heroFontSize > 28 && estimateTextWidth(rawHeading, heroFontSize, { bold: true }) > maxHeroW) {
    heroFontSize -= 2;
  }
  const heading = truncateToWidth(rawHeading, maxHeroW, heroFontSize, { bold: true });

  const tagline = truncateToWidth(config.tagline || "Full-Stack Builder", 560, 16, { mono: true, bold: true });
  const bioInput = Array.isArray(config.bio) ? config.bio : [String(config.bio || "")];
  const bioLine1 = truncateToWidth(bioInput[0] || "", 560, 13.5);
  const bioLine2 = truncateToWidth(bioInput[1] || "", 560, 13.5);

  const defs = `
    <pattern id="halftone" width="10" height="10" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.15" fill="${theme.ink}" fill-opacity="${theme.dotOpacity}" />
    </pattern>
    <pattern id="mangaHatch" width="8" height="8" patternTransform="rotate(35)" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="0" y2="8" stroke="${theme.ink}" stroke-opacity="${theme.stripeOpacity}" stroke-width="2" />
    </pattern>
    <clipPath id="rightMangaPanel">
      <polygon points="622,${boxY} ${boxX + boxW},${boxY} ${boxX + boxW},${boxY + boxH} 574,${boxY + boxH}" />
    </clipPath>
    <clipPath id="heroFrameClip">
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" />
    </clipPath>
  `;

  const style = `
    @keyframes pulseDot {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.82); }
    }
    @keyframes slashTravel {
      0% { stroke-dashoffset: 260; opacity: 0.2; }
      45% { stroke-dashoffset: 0; opacity: 1; }
      100% { stroke-dashoffset: -260; opacity: 0.2; }
    }
    @keyframes floatOne {
      0% { transform: translate(0px, 0px) rotate(0deg); opacity: 0; }
      20% { opacity: 0.9; }
      80% { opacity: 0.85; }
      100% { transform: translate(-55px, 190px) rotate(120deg); opacity: 0; }
    }
    @keyframes floatTwo {
      0% { transform: translate(0px, 0px) rotate(15deg); opacity: 0; }
      25% { opacity: 0.8; }
      80% { opacity: 0.75; }
      100% { transform: translate(-70px, 185px) rotate(-100deg); opacity: 0; }
    }
    @keyframes visorGlow {
      0%, 100% { opacity: 0.85; }
      50% { opacity: 1; }
    }
    @keyframes speedFade {
      0%, 100% { opacity: 0.28; }
      50% { opacity: 0.65; }
    }
    @keyframes bobFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-4px); }
    }
    .pulse-dot { transform-origin: ${statusX + 13}px ${statusY + 12}px; animation: pulseDot 1.8s ease-in-out infinite; }
    .katana-slash { stroke-dasharray: 120 200; animation: slashTravel 3.4s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
    .petal-1 { animation: floatOne 5.6s linear infinite; }
    .petal-2 { animation: floatTwo 6.8s linear 1.8s infinite; }
    .petal-3 { animation: floatOne 7.4s linear 3.2s infinite; }
    .speed-lines { animation: speedFade 2.8s ease-in-out infinite; }
    .coder-bob { animation: bobFloat 3.2s ease-in-out infinite; }
    .visor-glow { animation: visorGlow 2s ease-in-out infinite; }
  `;

  // Stylized 2D anime silhouette / cyber-manga coder character inside the right slanted panel
  const mangaArt = `
    <g clip-path="url(#rightMangaPanel)">
      <rect x="570" y="${boxY}" width="300" height="${boxH}" fill="${theme.surfaceAlt}" />
      <rect x="570" y="${boxY}" width="300" height="${boxH}" fill="url(#mangaHatch)" />

      <!-- Crimson Manga Sunburst Disc -->
      <circle cx="754" cy="126" r="76" fill="${crimson}" fill-opacity="0.92" stroke="${theme.ink}" stroke-width="2.5" />
      <circle cx="754" cy="126" r="88" fill="none" stroke="${crimson}" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="6 5" />

      <!-- Manga Speedlines radiating from sun -->
      <g class="speed-lines" stroke="${theme.ink}" stroke-width="1.6" stroke-linecap="round">
        <line x1="600" y1="30" x2="670" y2="72" />
        <line x1="585" y1="88" x2="652" y2="104" />
        <line x1="580" y1="158" x2="655" y2="146" />
        <line x1="590" y1="224" x2="665" y2="188" />
        <line x1="846" y1="26" x2="804" y2="66" />
        <line x1="856" y1="222" x2="812" y2="188" />
      </g>

      <!-- 2D Vector Stylized Anime Hoodie Coder -->
      <g transform="translate(684, 52)">
        <g class="coder-bob">
        <!-- Shoulders / Hoodie -->
        <path d="M12 206 C14 152, 34 134, 70 134 C106 134, 126 152, 128 206 Z" fill="#18181F" stroke="${theme.mode === "dark" ? "#F4F4F5" : "#09090B"}" stroke-width="2.5" />
        <path d="M48 134 L70 162 L92 134" fill="none" stroke="${crimson}" stroke-width="2.5" stroke-linejoin="miter" />
        <!-- Neck + Head -->
        <rect x="61" y="114" width="18" height="22" fill="#E4E4E7" stroke="#09090B" stroke-width="2" />
        <!-- Anime Spiky Hair Back -->
        <path d="M36 74 L24 54 L44 50 L40 24 L62 34 L76 14 L88 34 L110 24 L104 52 L120 62 L106 78 Z" fill="#09090B" stroke="${theme.mode === "dark" ? "#F4F4F5" : "#09090B"}" stroke-width="2" stroke-linejoin="miter" />
        <!-- Face -->
        <path d="M44 64 L96 64 L94 98 L70 118 L46 98 Z" fill="#FAFAFA" stroke="#09090B" stroke-width="2.2" stroke-linejoin="miter" />
        <!-- Front Bangs -->
        <path d="M42 64 L54 44 L66 66 L76 46 L86 68 L98 54 L96 72 L78 58 L66 74 L52 58 Z" fill="#09090B" />
        <!-- Glowing Crimson Visor Glasses -->
        <polygon class="visor-glow" points="48,77 93,74 91,87 74,87 70,82 66,87 50,87" fill="${crimson}" stroke="#09090B" stroke-width="2" />
        <line x1="55" y1="79" x2="64" y2="85" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1.5" />
        <!-- Headphones -->
        <rect x="36" y="64" width="9" height="26" rx="2" fill="#27272A" stroke="#F4F4F5" stroke-width="1.5" />
        <rect x="95" y="64" width="9" height="26" rx="2" fill="#27272A" stroke="#F4F4F5" stroke-width="1.5" />
        </g>
      </g>

      <!-- Drifting 2D Sakura / Manga Petals -->
      <path class="petal-1" d="M710 24 Q718 20 720 28 Q712 32 710 24 Z" fill="#FFFFFF" stroke="${crimson}" stroke-width="1.2" />
      <path class="petal-2" d="M810 18 Q818 14 820 22 Q812 26 810 18 Z" fill="${crimson}" stroke="#FFFFFF" stroke-width="1" />
      <path class="petal-3" d="M660 32 Q668 28 670 36 Q662 40 660 32 Z" fill="#FFFFFF" stroke="#09090B" stroke-width="1" />

      <!-- Vertical Manga Volume Stamp -->
      <rect x="822" y="22" width="24" height="82" fill="#09090B" stroke="#F4F4F5" stroke-width="1.5" />
      <text x="834" y="63" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="900" fill="#FFFFFF" transform="rotate(90 834 63)">VOL.01</text>
    </g>
  `;

  const body = `
  ${mangaPanel({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: theme.paper,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 2.5,
    shadowOffset: 6
  })}

  <g clip-path="url(#heroFrameClip)">
    <!-- Halftone screentone background on left main panel -->
    <rect x="${boxX + 2}" y="${boxY + 2}" width="625" height="${boxH - 4}" fill="url(#halftone)" />

    ${mangaArt}

    <!-- Diagonal Manga Gutter Divider + Animated Crimson Slash -->
    <line x1="622" y1="${boxY}" x2="574" y2="${boxY + boxH}" stroke="${theme.border}" stroke-width="3.5" />
    <line class="katana-slash" x1="622" y1="${boxY}" x2="574" y2="${boxY + boxH}" stroke="${crimson}" stroke-width="4" stroke-linecap="round" />

    <!-- Top Chapter and Status Bar -->
    ${chPill.svg}
    <rect x="${statusX}" y="${statusY}" width="${statusW}" height="24" fill="${theme.surfaceAlt}" stroke="${theme.chipBorder}" stroke-width="1.5" />
    <circle class="pulse-dot" cx="${statusX + 13}" cy="${statusY + 12}" r="4" fill="${crimson}" />
    <text x="${statusX + 24}" y="${statusY + 16}" font-family="${FONT_MONO}" font-size="10.5" font-weight="800" fill="${theme.ink}">${esc(statusText)}</text>

    <!-- Bold Hero Display Name with Crimson Drop Highlight -->
    <text x="${boxX + 27}" y="${boxY + 114}" font-family="${FONT_SANS}" font-size="${heroFontSize}" font-weight="900" letter-spacing="-1.2" fill="${crimson}">${esc(heading)}</text>
    <text x="${boxX + 24}" y="${boxY + 111}" font-family="${FONT_SANS}" font-size="${heroFontSize}" font-weight="900" letter-spacing="-1.2" fill="${theme.ink}">${esc(heading)}</text>

    <!-- Tagline and Bio -->
    <rect x="${boxX + 24}" y="${boxY + 128}" width="4" height="22" fill="${crimson}" />
    <text x="${boxX + 36}" y="${boxY + 144}" font-family="${FONT_MONO}" font-size="15.5" font-weight="800" fill="${theme.ink}">${esc(tagline)}</text>
    <text x="${boxX + 24}" y="${boxY + 178}" font-family="${FONT_SANS}" font-size="13.5" font-weight="600" fill="${theme.muted}">${esc(bioLine1)}</text>
    ${bioLine2 ? `<text x="${boxX + 24}" y="${boxY + 199}" font-family="${FONT_SANS}" font-size="13.5" font-weight="600" fill="${theme.muted}">${esc(bioLine2)}</text>` : ""}

    <!-- Subtle bottom manga footer metadata -->
    <text x="${boxX + 24}" y="${boxY + 234}" font-family="${FONT_MONO}" font-size="10" font-weight="800" fill="${crimson}">ARC // FULL-STACK • WEBRTC • PYTHON • CLOUD</text>
  </g>
  `;

  return svgDocument({
    width,
    height,
    title: `${config.displayName || "Profile"} Manga 2D Hero Banner`,
    defs,
    style,
    body
  });
}

/**
 * Generates an animated chamfered Manga Action Link Button SVG (206 x 50).
 */
export function renderSocialButton(social, theme) {
  const width = 206;
  const height = 50;
  const isPrimary = social.id === "github";
  const crimson = theme.crimson;

  const fill = isPrimary ? crimson : theme.paper;
  const textColor = isPrimary ? "#FFFFFF" : theme.ink;
  const iconColor = isPrimary ? "#FFFFFF" : crimson;
  const label = truncateToWidth(String(social.label || "LINK").toUpperCase(), 114, 12, { mono: true, bold: true });

  const style = isPrimary
    ? `
      @keyframes sheenMove {
        0% { transform: translateX(-80px); opacity: 0; }
        30% { opacity: 0.35; }
        70% { opacity: 0.35; }
        100% { transform: translateX(220px); opacity: 0; }
      }
      .btn-sheen { animation: sheenMove 3.2s ease-in-out infinite; }
    `
    : "";

  const defs = isPrimary
    ? `<clipPath id="btnClip"><polygon points="${chamferPoints(3, 3, 193, 38, 9)}" /></clipPath>`
    : "";

  const sheenMarkup = isPrimary
    ? `<g clip-path="url(#btnClip)"><polygon class="btn-sheen" points="0,3 28,3 10,41 -18,41" fill="#FFFFFF" /></g>`
    : "";

  const body = `
  <polygon points="${chamferPoints(7, 7, 193, 38, 9)}" fill="${theme.shadow}" />
  <polygon points="${chamferPoints(3, 3, 193, 38, 9)}" fill="${fill}" stroke="${isPrimary ? crimson : theme.border}" stroke-width="2" />
  ${sheenMarkup}
  ${socialIcon(social.icon, 16, 14, iconColor)}
  <text x="40" y="26" font-family="${FONT_MONO}" font-size="12" font-weight="900" fill="${textColor}">${esc(label)}</text>
  <text x="180" y="26" text-anchor="end" font-family="${FONT_MONO}" font-size="13.5" font-weight="900" fill="${isPrimary ? "#FFFFFF" : crimson}">↗</text>
  `;

  return svgDocument({
    width,
    height,
    title: `${social.label} Link Button`,
    defs,
    style,
    body
  });
}

/**
 * Generates the Manga Power Loadout Tech Stack SVG ("01 // TECH STACK").
 */
export function renderStack(config, theme) {
  const width = 880;
  const rows = config.stack || [];
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;

  const crimson = theme.crimson;
  const headerLabel = "CORE ARSENAL";
  const headerPillW = measurePillWidth(headerLabel, { fontSize: 10.5, padX: 10, mono: true, bold: true });
  const headerPill = pill({
    x: boxX + boxW - headerPillW - 18,
    y: boxY + 8,
    label: headerLabel,
    fill: crimson,
    stroke: crimson,
    textColor: "#FFFFFF",
    fontSize: 10.5,
    h: 24,
    padX: 10,
    strokeWidth: 1.5,
    chamfer: 5
  });

  const catBoxW = 134;
  const startX = boxX + 168;
  const maxRight = boxX + boxW - 18;
  const chipLineH = 34;
  let currentY = boxY + 56;

  const rowsMarkup = rows.map((group, idx) => {
    const rowY = currentY;
    const catLabel = truncateToWidth(String(group.category || "STACK").toUpperCase(), catBoxW - 12, 10.5, { mono: true, bold: true });
    const isCrimsonCat = idx === 0;
    const catFill = isCrimsonCat ? crimson : theme.surfaceAlt;
    const catStroke = isCrimsonCat ? crimson : theme.border;
    const catText = isCrimsonCat ? "#FFFFFF" : theme.ink;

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
        strokeWidth: 1.5,
        mono: true,
        bold: true,
        minWidth: 36,
        chamfer: 4
      });
      chipMarkup.push(chip.svg);
      cursorX += chip.width + 8;
    }

    const rowHeight = Math.max(36, linesUsed * chipLineH + 4);
    const divider = idx < rows.length - 1
      ? `<line x1="${boxX + 18}" y1="${rowY + rowHeight - 2}" x2="${boxX + boxW - 18}" y2="${rowY + rowHeight - 2}" stroke="${theme.ink}" stroke-opacity="0.12" stroke-width="1" stroke-dasharray="4 3" />`
      : "";
    currentY += rowHeight + 6;

    return `
      <polygon points="${chamferPoints(boxX + 18, rowY, catBoxW, 27, 5)}" fill="${catFill}" stroke="${catStroke}" stroke-width="1.5" />
      <text x="${boxX + 18 + catBoxW / 2}" y="${rowY + 18}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="900" fill="${catText}">${esc(catLabel)}</text>
      ${chipMarkup.join("\n      ")}
      ${divider}
    `;
  }).join("\n  ");

  const boxH = Math.max(100, currentY - boxY + 4);
  const height = boxH + 18;

  const defs = `
    <pattern id="stackHatch" width="8" height="8" patternTransform="rotate(35)" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="0" y2="8" stroke="${theme.ink}" stroke-opacity="${theme.stripeOpacity}" stroke-width="2" />
    </pattern>
  `;

  const body = `
  ${mangaPanel({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: theme.paper,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 2.5,
    shadowOffset: 5
  })}
  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="40" fill="${theme.headerBg}" stroke="${theme.border}" stroke-width="2.5" />
  <rect x="${boxX + 2}" y="${boxY + 2}" width="${boxW - 4}" height="36" fill="url(#stackHatch)" />
  <polygon points="${chamferPoints(boxX + 18, boxY + 10, 26, 20, 4)}" fill="${crimson}" />
  <text x="${boxX + 31}" y="${boxY + 24}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="900" fill="#FFFFFF">01</text>
  <text x="${boxX + 54}" y="${boxY + 25}" font-family="${FONT_MONO}" font-size="13" font-weight="900" fill="${theme.ink}">TECH STACK &amp; WEAPONS</text>
  ${headerPill.svg}
  ${rowsMarkup}
  `;

  return svgDocument({
    width,
    height,
    title: "Manga Tech Stack Loadout",
    defs,
    body
  });
}

/**
 * Generates an animated Manga Story Arc Section Header for Featured Builds (880 x 58).
 */
export function renderBuildsHeader(config, theme) {
  const width = 880;
  const height = 58;
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;
  const boxH = 42;
  const crimson = theme.crimson;

  const count = (config.projects || []).length;
  const badgeLabel = `ARC // ${count} SHIPPED`;
  const badgeW = measurePillWidth(badgeLabel, { fontSize: 10.5, padX: 10, mono: true, bold: true });
  const badgePill = pill({
    x: boxX + boxW - badgeW - 18,
    y: boxY + 9,
    label: badgeLabel,
    fill: crimson,
    stroke: crimson,
    textColor: "#FFFFFF",
    fontSize: 10.5,
    h: 24,
    padX: 10,
    strokeWidth: 1.5,
    chamfer: 5
  });

  const style = `
    @keyframes beamSweep {
      0% { transform: translateX(-140px); opacity: 0; }
      50% { opacity: 0.7; }
      100% { transform: translateX(700px); opacity: 0; }
    }
    .beam-line { animation: beamSweep 3.8s ease-in-out infinite; }
  `;

  const defs = `
    <clipPath id="buildsHeadClip">
      <rect x="${boxX + 2}" y="${boxY + 2}" width="${boxW - 4}" height="${boxH - 4}" />
    </clipPath>
  `;

  const body = `
  ${mangaPanel({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: theme.headerBg,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 2.5,
    shadowOffset: 5
  })}
  <g clip-path="url(#buildsHeadClip)">
    <rect class="beam-line" x="${boxX}" y="${boxY + boxH - 5}" width="180" height="3" fill="${crimson}" />
  </g>
  <polygon points="${chamferPoints(boxX + 18, boxY + 11, 26, 20, 4)}" fill="${crimson}" />
  <text x="${boxX + 31}" y="${boxY + 25}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="900" fill="#FFFFFF">02</text>
  <text x="${boxX + 54}" y="${boxY + 26}" font-family="${FONT_MONO}" font-size="13" font-weight="900" fill="${theme.ink}">FEATURED BUILDS</text>
  ${badgePill.svg}
  `;

  return svgDocument({
    width,
    height,
    title: "Featured Builds Header",
    defs,
    style,
    body
  });
}

/**
 * Generates an individual clickable Manga Story-Panel Project Card SVG (426 x 220).
 */
export function renderProjectCard(project, index, theme) {
  const width = 426;
  const height = 220;
  const boxX = 6;
  const boxY = 6;
  const boxW = 408;
  const boxH = 204;
  const crimson = theme.crimson;

  const isLead = index % 2 === 0;
  const headerFill = isLead ? crimson : theme.headerBg;
  const codeLabel = truncateToWidth(String(project.code || `ARC_0${index + 1}`).toUpperCase(), 140, 11.5, { mono: true, bold: true });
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
    fill: theme.paper,
    stroke: theme.border,
    textColor: theme.ink,
    fontSize: 10.5,
    h: 24,
    padX: 9,
    strokeWidth: 1.5,
    chamfer: 4
  });

  const langPill = pill({
    x: langX,
    y: boxY + 8,
    label: langLabel,
    fill: theme.paper,
    stroke: theme.border,
    textColor: theme.ink,
    fontSize: 10.5,
    h: 24,
    padX: 9,
    strokeWidth: 1.5,
    chamfer: 4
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
      strokeWidth: 1.5,
      chamfer: 4
    });
    if (tagX + tagPill.width > ctaX - 12) break;
    tagsMarkup.push(tagPill.svg);
    tagX += tagPill.width + 8;
  }

  const isLiveDemo = Boolean(project.url && project.repoUrl && project.url !== project.repoUrl);
  const ctaWord = isLiveDemo ? "LIVE ↗" : "VIEW ↗";

  const defs = `
    <pattern id="cardTone${index}" width="10" height="10" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${theme.ink}" fill-opacity="${theme.dotOpacity}" />
    </pattern>
  `;

  const body = `
  ${mangaPanel({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: theme.paper,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 2.5,
    shadowOffset: 5
  })}
  <rect x="${boxX + 2}" y="${boxY + 42}" width="${boxW - 4}" height="${boxH - 44}" fill="url(#cardTone${index})" />

  <!-- Slanted Manga Header Banner -->
  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="40" fill="${headerFill}" stroke="${theme.border}" stroke-width="2.5" />
  <polygon points="${boxX},${boxY} ${boxX + 128},${boxY} ${boxX + 114},${boxY + 40} ${boxX},${boxY + 40}" fill="${crimson}" />
  <text x="${boxX + 16}" y="${boxY + 25}" font-family="${FONT_MONO}" font-size="11.5" font-weight="900" fill="#FFFFFF">${esc(codeLabel)}</text>
  ${langPill.svg}
  ${starsPill.svg}

  <text x="${boxX + 20}" y="${boxY + 78}" font-family="${FONT_SANS}" font-size="22" font-weight="900" letter-spacing="-0.4" fill="${theme.ink}">${esc(titleText)}</text>
  <text x="${boxX + 20}" y="${boxY + 106}" font-family="${FONT_SANS}" font-size="13.5" font-weight="600" fill="${theme.muted}">${esc(descLines[0])}</text>
  ${descLines[1] ? `<text x="${boxX + 20}" y="${boxY + 126}" font-family="${FONT_SANS}" font-size="13.5" font-weight="600" fill="${theme.muted}">${esc(descLines[1])}</text>` : ""}

  ${tagsMarkup.join("\n  ")}

  <polygon points="${chamferPoints(ctaX, boxY + 159, ctaW, 28, 6)}" fill="${crimson}" />
  <text x="${ctaX + ctaW / 2}" y="${boxY + 177}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="900" fill="#FFFFFF">${ctaWord}</text>
  `;

  return svgDocument({
    width,
    height,
    title: `${project.name} Manga Project Card`,
    defs,
    body
  });
}

/**
 * Generates an animated Manga Combat Stat Sheet SVG ("03 // TELEMETRY & OUTPUT") (880 x 240).
 */
export function renderStats(config, theme) {
  const width = 880;
  const height = 240;
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;
  const boxH = 224;
  const crimson = theme.crimson;

  const stats = config.stats || {};
  const kpis = [
    { label: "PUBLIC REPOS", value: formatStat(stats.publicRepos ?? 0), accent: crimson },
    { label: "TOTAL STARS", value: formatStat(stats.totalStars ?? 0), accent: theme.ink },
    { label: "FOLLOWERS", value: formatStat(stats.followers ?? 0), accent: crimson },
    { label: "SHIP SCORE", value: String(stats.focusScore ?? "99%"), accent: theme.accents.slate }
  ];

  const kpiMarkup = renderKpiCards(kpis, { startX: boxX + 22, y: boxY + 56, w: 192, gap: 16, h: 76, theme });

  const barX = boxX + 22;
  const barY = boxY + 150;
  const barW = 816;
  const barH = 20;

  const langs = (config.languages || []).filter((l) => l.percent > 0).slice(0, 5);
  const totalPct = langs.reduce((sum, l) => sum + l.percent, 0) || 100;

  let segX = barX;
  const barSegments = langs.map((lang, idx) => {
    const isLast = idx === langs.length - 1;
    const segW = isLast ? (barX + barW - segX) : Math.max(10, Math.round((lang.percent / totalPct) * barW));
    const fill = theme.barColors[idx % theme.barColors.length];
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
    const fill = theme.barColors[idx % theme.barColors.length];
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
    fill: crimson,
    stroke: crimson,
    textColor: "#FFFFFF",
    fontSize: 10.5,
    h: 24,
    padX: 10,
    strokeWidth: 1.5,
    chamfer: 5
  });

  const style = `
    @keyframes barShimmer {
      0% { transform: translateX(-180px); opacity: 0; }
      40% { opacity: 0.28; }
      60% { opacity: 0.28; }
      100% { transform: translateX(840px); opacity: 0; }
    }
    .bar-pulse { animation: barShimmer 4.2s ease-in-out infinite; }
  `;

  const defs = `
    <clipPath id="langBarClip">
      <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" />
    </clipPath>
  `;

  const body = `
  ${mangaPanel({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: theme.paper,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 2.5,
    shadowOffset: 5
  })}
  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="40" fill="${theme.headerBg}" stroke="${theme.border}" stroke-width="2.5" />
  <polygon points="${chamferPoints(boxX + 18, boxY + 10, 26, 20, 4)}" fill="${crimson}" />
  <text x="${boxX + 31}" y="${boxY + 24}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="900" fill="#FFFFFF">03</text>
  <text x="${boxX + 54}" y="${boxY + 25}" font-family="${FONT_MONO}" font-size="13" font-weight="900" fill="${theme.ink}">COMBAT TELEMETRY</text>
  ${handlePill.svg}

  ${kpiMarkup}

  <g clip-path="url(#langBarClip)">
    ${barSegments}
    <polygon class="bar-pulse" points="${barX},${barY} ${barX + 100},${barY} ${barX + 80},${barY + barH} ${barX - 20},${barY + barH}" fill="#FFFFFF" />
  </g>
  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" fill="none" stroke="${theme.chipBorder}" stroke-width="1.5" />
  ${legendMarkup}
  `;

  return svgDocument({
    width,
    height,
    title: "GitHub Combat Telemetry and Language Breakdown",
    defs,
    style,
    body
  });
}

/**
 * Generates an animated Manga Cliffhanger CTA Footer Banner SVG (880 x 104).
 */
export function renderFooter(config, theme) {
  const width = 880;
  const height = 104;
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;
  const boxH = 86;
  const crimson = theme.crimson;

  const footer = config.footer || {};
  const headline = truncateToWidth(footer.headline || "TO BE CONTINUED... LET'S BUILD.", 590, 19, { bold: true });
  const subline = truncateToWidth(footer.subline || "Explore live apps & source builds at yashhhh.vercel.app.", 590, 13.5);
  const ctaLabel = truncateToWidth(String(footer.ctaLabel || "PORTFOLIO ->").toUpperCase(), 120, 12, { mono: true, bold: true });

  const ctaX = boxX + boxW - 174;
  const ctaY = boxY + 22;
  const ctaW = 150;
  const ctaH = 42;

  const style = `
    @keyframes arrowSlide {
      0%, 100% { transform: translateX(0px); opacity: 0.7; }
      50% { transform: translateX(6px); opacity: 1; }
    }
    .next-arrow { animation: arrowSlide 1.4s ease-in-out infinite; }
  `;

  const body = `
  ${mangaPanel({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: crimson,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 2.5,
    shadowOffset: 5
  })}

  <!-- Slanted dark ink contrast panel -->
  <polygon points="${boxX},${boxY} ${boxX + 660},${boxY} ${boxX + 620},${boxY + boxH} ${boxX},${boxY + boxH}" fill="${theme.mode === "dark" ? "#14151D" : "#09090B"}" />

  <text x="${boxX + 26}" y="${boxY + 24}" font-family="${FONT_MONO}" font-size="10.5" font-weight="900" fill="${crimson}">TO BE CONTINUED</text>
  <text class="next-arrow" x="${boxX + 132}" y="${boxY + 24}" font-family="${FONT_MONO}" font-size="10.5" font-weight="900" fill="${crimson}">&gt;&gt;&gt;</text>
  <text x="${boxX + 26}" y="${boxY + 48}" font-family="${FONT_SANS}" font-size="19" font-weight="900" letter-spacing="-0.4" fill="#FFFFFF">${esc(headline)}</text>
  <text x="${boxX + 26}" y="${boxY + 70}" font-family="${FONT_SANS}" font-size="13" font-weight="600" fill="#D4D4D8">${esc(subline)}</text>

  <polygon points="${chamferPoints(ctaX + 3, ctaY + 3, ctaW, ctaH, 8)}" fill="#09090B" />
  <polygon points="${chamferPoints(ctaX, ctaY, ctaW, ctaH, 8)}" fill="#FFFFFF" stroke="#09090B" stroke-width="2" />
  <text x="${ctaX + ctaW / 2}" y="${ctaY + 25}" text-anchor="middle" font-family="${FONT_MONO}" font-size="12" font-weight="900" fill="#09090B">${esc(ctaLabel)}</text>
  `;

  return svgDocument({
    width,
    height,
    title: "Manga Cliffhanger Call to Action Footer",
    style,
    body
  });
}

/**
 * Generates the Production Showcase & Cloudflare GraphQL Analytics SVG ("04 // PRODUCTION") (880 x 380).
 * Combines Edge Zone HTTP metrics + R2 bucket storage/operations + 14-day traffic bars.
 */
export function renderProduction(config, theme) {
  const width = 880;
  const height = 382;
  const boxX = 6;
  const boxY = 6;
  const boxW = 860;
  const boxH = 364;
  const crimson = theme.crimson;

  const prod = config.production || {};
  const isLive = Boolean(prod.liveSynced);
  const metrics = prod.metrics || {};
  const r2 = prod.r2Metrics || {};
  const r2Label = prod.r2Bucket || "imghosting";

  const statusText = isLive ? "CF GRAPHQL • LIVE" : "CF GRAPHQL • AWAITING SYNC";
  const statusPillW = measurePillWidth(statusText, { fontSize: 10, padX: 14, mono: true, bold: true, minWidth: 120 }) + 10;
  const statusX = boxX + boxW - statusPillW - 18;

  const domainTitle = truncateToWidth(prod.domain || "imghosting.in", 360, 22, { bold: true });
  const tagline = truncateToWidth(
    prod.tagline || "Production image hosting & CDN delivery powered by Cloudflare Edge & R2.",
    680,
    13
  );

  const edgeKpis = [
    { label: "30D EDGE REQUESTS", value: String(metrics.requests30d ?? "--"), accent: crimson },
    { label: "UNIQUE VISITORS", value: String(metrics.visitors30d ?? "--"), accent: theme.ink },
    { label: "EDGE BANDWIDTH", value: String(metrics.bandwidth30d ?? "--"), accent: crimson },
    { label: "CACHE HIT RATE", value: String(metrics.cacheHitRate ?? "--"), accent: theme.accents.slate }
  ];
  const edgeMarkup = renderKpiCards(edgeKpis, { startX: boxX + 22, y: boxY + 112, w: 192, gap: 16, h: 68, theme });

  const r2Kpis = [
    { label: `R2 OBJECTS (${r2Label.toUpperCase()})`, value: String(r2.objects ?? "--"), accent: theme.ink },
    { label: "R2 STORAGE", value: String(r2.storage ?? "--"), accent: crimson },
    { label: "30D R2 READS", value: String(r2.reads30d ?? "--"), accent: theme.ink },
    { label: "30D R2 UPLOADS", value: String(r2.uploads30d ?? "--"), accent: crimson }
  ];
  const r2Markup = renderKpiCards(r2Kpis, { startX: boxX + 22, y: boxY + 206, w: 192, gap: 16, h: 68, theme });

  // 14-day daily traffic bar graph
  const chartX = boxX + 22;
  const chartY = boxY + 286;
  const chartW = 816;
  const chartH = 64;
  const daily = Array.isArray(prod.dailyRequests) && prod.dailyRequests.length > 0
    ? prod.dailyRequests.slice(-14)
    : [18, 24, 21, 30, 27, 36, 42, 38, 49, 45, 58, 52, 64, 61];
  const maxReq = Math.max(1, ...daily);

  const barCount = daily.length;
  const barsAreaW = 792;
  const barGap = 10;
  const barW = Math.floor((barsAreaW - barGap * (barCount - 1)) / barCount);
  const barsStartX = chartX + 12;
  const baselineY = chartY + 56;
  const maxBarH = 28;

  const barsMarkup = daily.map((val, idx) => {
    const h = Math.max(4, Math.round((Number(val) / maxReq) * maxBarH));
    const x = barsStartX + idx * (barW + barGap);
    const y = baselineY - h;
    const isPeakOrLast = idx >= barCount - 3;
    const fill = isPeakOrLast ? crimson : theme.ink;
    const opacity = isLive ? (isPeakOrLast ? "1" : "0.78") : (isPeakOrLast ? "0.45" : "0.25");
    const cls = idx === barCount - 1 ? ' class="latest-bar"' : "";
    return `<rect${cls} x="${x}" y="${y}" width="${barW}" height="${h}" fill="${fill}" fill-opacity="${opacity}" />`;
  }).join("\n    ");

  const chartRightTag = isLive
    ? `SYNCED ${prod.lastSynced || "LIVE"}`
    : "ADD CF_API_TOKEN SECRET";

  const style = `
    @keyframes pulseLive {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    .cf-dot { animation: pulseLive 1.8s ease-in-out infinite; }
    .latest-bar { animation: pulseLive 2.2s ease-in-out infinite; }
  `;

  const body = `
  ${mangaPanel({
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: theme.paper,
    stroke: theme.border,
    shadow: theme.shadow,
    strokeWidth: 2.5,
    shadowOffset: 5
  })}
  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="40" fill="${theme.headerBg}" stroke="${theme.border}" stroke-width="2.5" />
  <polygon points="${chamferPoints(boxX + 18, boxY + 10, 26, 20, 4)}" fill="${crimson}" />
  <text x="${boxX + 31}" y="${boxY + 24}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="900" fill="#FFFFFF">04</text>
  <text x="${boxX + 54}" y="${boxY + 25}" font-family="${FONT_MONO}" font-size="13" font-weight="900" fill="${theme.ink}">PRODUCTION // ${esc(String(prod.domain || "IMGHOSTING.IN").toUpperCase())}</text>

  <!-- Right CF GraphQL status badge -->
  <polygon points="${chamferPoints(statusX, boxY + 8, statusPillW, 24, 5)}" fill="${isLive ? crimson : theme.paper}" stroke="${isLive ? crimson : theme.chipBorder}" stroke-width="1.5" />
  <circle class="cf-dot" cx="${statusX + 13}" cy="${boxY + 20}" r="3.5" fill="${isLive ? "#FFFFFF" : crimson}" />
  <text x="${statusX + 23}" y="${boxY + 24}" font-family="${FONT_MONO}" font-size="10" font-weight="800" fill="${isLive ? "#FFFFFF" : theme.ink}">${esc(statusText)}</text>

  <!-- Domain Title and CTA -->
  <text x="${boxX + 22}" y="${boxY + 74}" font-family="${FONT_SANS}" font-size="22" font-weight="900" letter-spacing="-0.4" fill="${theme.ink}">${esc(domainTitle)}</text>
  <text x="${boxX + 22}" y="${boxY + 96}" font-family="${FONT_SANS}" font-size="13" font-weight="600" fill="${theme.muted}">${esc(tagline)}</text>

  <polygon points="${chamferPoints(boxX + boxW - 134, boxY + 56, 112, 30, 6)}" fill="${crimson}" />
  <text x="${boxX + boxW - 78}" y="${boxY + 75}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="900" fill="#FFFFFF">VISIT SITE ↗</text>

  ${edgeMarkup}

  <!-- R2 Storage and Operations Row -->
  <text x="${boxX + 22}" y="${boxY + 198}" font-family="${FONT_MONO}" font-size="10" font-weight="900" fill="${crimson}">R2 BUCKET // ${esc(r2Label.toUpperCase())}</text>
  <line x1="${boxX + 188}" y1="${boxY + 195}" x2="${boxX + boxW - 22}" y2="${boxY + 195}" stroke="${theme.ink}" stroke-opacity="0.14" stroke-width="1" />
  ${r2Markup}

  <!-- 14-Day Cloudflare GraphQL Traffic Curve -->
  <rect x="${chartX}" y="${chartY}" width="${chartW}" height="${chartH}" fill="${theme.surfaceAlt}" stroke="${theme.chipBorder}" stroke-width="1.5" />
  <text x="${chartX + 12}" y="${chartY + 17}" font-family="${FONT_MONO}" font-size="10" font-weight="800" fill="${theme.ink}">14D EDGE TRAFFIC // CLOUDFLARE GRAPHQL</text>
  <text x="${chartX + chartW - 12}" y="${chartY + 17}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" font-weight="800" fill="${isLive ? crimson : theme.muted}">${esc(chartRightTag)}</text>
  <line x1="${chartX + 12}" y1="${baselineY}" x2="${chartX + chartW - 12}" y2="${baselineY}" stroke="${theme.chipBorder}" stroke-width="1" />
  ${barsMarkup}
  `;

  return svgDocument({
    width,
    height,
    title: `${prod.domain || "Production"} Cloudflare Zone & R2 Analytics`,
    style,
    body
  });
}

function renderKpiCards(kpis, { startX, y, w, gap, h, theme }) {
  return kpis.map((kpi, idx) => {
    const x = startX + idx * (w + gap);
    return `
      <polygon points="${chamferPoints(x, y, w, h, 8)}" fill="${theme.kpiCardBg}" stroke="${theme.chipBorder}" stroke-width="1.5" />
      <rect x="${x}" y="${y}" width="${w - 8}" height="5" fill="${kpi.accent}" />
      <text x="${x + 14}" y="${y + 40}" font-family="${FONT_SANS}" font-size="25" font-weight="900" fill="${theme.ink}">${esc(kpi.value)}</text>
      <text x="${x + 14}" y="${y + 59}" font-family="${FONT_MONO}" font-size="10" font-weight="800" fill="${theme.muted}">${esc(kpi.label)}</text>
    `;
  }).join("\n  ");
}

function formatStat(num) {
  const n = Number(num);
  if (!Number.isFinite(n)) return String(num);
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}
