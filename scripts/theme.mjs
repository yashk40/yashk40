/**
 * Theme tokens, XML escaping, typography measurement, and shared Neo-Brutalist SVG primitives.
 * Uses a disciplined Ink + Paper/Obsidian + Acid Yellow + Signal Red palette.
 */

export const FONT_SANS = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
export const FONT_MONO = "'Cascadia Code', 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace";

export const THEMES = {
  light: {
    mode: "light",
    paper: "#FFFDF7",
    surfaceAlt: "#F4F1E8",
    headerBg: "#F4F1E8",
    chipBg: "#FFFFFF",
    chipBorder: "#111111",
    ink: "#111111",
    muted: "#4B5563",
    border: "#111111",
    shadow: "#111111",
    dotOpacity: "0.09",
    kpiCardBg: "#FFFFFF",
    accents: {
      yellow: "#FFE600",
      coral: "#FF4D4D",
      mint: "#FFE600",
      sky: "#111111",
      lilac: "#FF4D4D",
      cream: "#FFFDF7",
      slate: "#52525B"
    }
  },
  dark: {
    mode: "dark",
    paper: "#141419",
    surfaceAlt: "#1D1D24",
    headerBg: "#1B1B22",
    chipBg: "#1E1E26",
    chipBorder: "#3A3A46",
    ink: "#F4F4F0",
    muted: "#A1A1AA",
    border: "#D4D4D8",
    shadow: "#2A2A35",
    dotOpacity: "0.10",
    kpiCardBg: "#1A1A22",
    accents: {
      yellow: "#FFE600",
      coral: "#FF4D4D",
      mint: "#FFE600",
      sky: "#F4F4F0",
      lilac: "#FF4D4D",
      cream: "#F4F4F0",
      slate: "#71717A"
    }
  }
};

/**
 * Escapes special characters for safe XML/SVG embedding.
 */
export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Resolves a named accent color from the theme palette, or passes through valid hex colors.
 */
export function resolveAccent(theme, accentKey = "yellow") {
  if (typeof accentKey === "string" && accentKey.startsWith("#")) {
    return accentKey;
  }
  return theme.accents[accentKey] || theme.accents.yellow;
}

/**
 * Estimates rendered text width in SVG pixels without external layout engines.
 */
export function estimateTextWidth(text, fontSize, { mono = false, bold = false } = {}) {
  const str = String(text ?? "");
  if (!str) return 0;

  if (mono) {
    return Math.ceil(str.length * fontSize * 0.60);
  }

  let units = 0;
  for (const ch of str) {
    if ("ilI1!|.,:;'` ".includes(ch)) {
      units += 0.34;
    } else if ("mwMW@#%&".includes(ch)) {
      units += 0.84;
    } else if (ch >= "A" && ch <= "Z") {
      units += 0.67;
    } else if (ch >= "0" && ch <= "9") {
      units += 0.58;
    } else {
      units += 0.54;
    }
  }
  return Math.ceil(units * fontSize * (bold ? 1.06 : 1.0));
}

/**
 * Wraps plain text into up to `maxLines` lines that fit inside `maxWidth`.
 */
export function wrapText(text, maxWidth, fontSize, maxLines = 2, opts = {}) {
  const words = String(text ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];

  const lines = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (estimateTextWidth(candidate, fontSize, opts) <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].join(" ");
        lines.push(truncateToWidth(rest, maxWidth, fontSize, opts));
        return lines;
      }
    }
  }
  lines.push(truncateToWidth(current, maxWidth, fontSize, opts));
  return lines;
}

/**
 * Truncates text with an ellipsis if it exceeds `maxWidth`.
 */
export function truncateToWidth(text, maxWidth, fontSize, opts = {}) {
  let str = String(text ?? "");
  if (estimateTextWidth(str, fontSize, opts) <= maxWidth) return str;
  while (str.length > 1 && estimateTextWidth(`${str}…`, fontSize, opts) > maxWidth) {
    str = str.slice(0, -1).trimEnd();
  }
  return `${str}…`;
}

/**
 * Renders a Neo-Brutalist card shell (hard unblurred offset shadow + crisp border box).
 */
export function brutalistBox({
  x,
  y,
  w,
  h,
  fill,
  stroke,
  shadow,
  strokeWidth = 2.5,
  shadowOffset = 6,
  rx = 3
}) {
  return [
    `<rect x="${x + shadowOffset}" y="${y + shadowOffset}" width="${w}" height="${h}" rx="${rx}" fill="${shadow}" />`,
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" />`
  ].join("\n  ");
}

/**
 * Computes pill width from label typography and padding.
 */
export function measurePillWidth(label, { fontSize = 12, padX = 12, mono = true, bold = true, minWidth = 36 } = {}) {
  const textW = estimateTextWidth(label, fontSize, { mono, bold });
  return Math.max(minWidth, textW + padX * 2);
}

/**
 * Renders a crisp Neo-Brutalist pill or chip with optional hard shadow.
 */
export function pill({
  x,
  y,
  label,
  fill,
  stroke = "#111111",
  shadow = "#111111",
  textColor = "#111111",
  fontSize = 12,
  h = 28,
  padX = 12,
  shadowOffset = 0,
  strokeWidth = 1.5,
  mono = true,
  bold = true,
  minWidth = 36
}) {
  const w = measurePillWidth(label, { fontSize, padX, mono, bold, minWidth });
  const fontFamily = mono ? FONT_MONO : FONT_SANS;
  const textY = Math.round(y + h / 2 + fontSize * 0.35);

  const shadowRect = shadowOffset > 0
    ? `<rect x="${x + shadowOffset}" y="${y + shadowOffset}" width="${w}" height="${h}" rx="2" fill="${shadow}" />`
    : "";

  return {
    width: w,
    svg: [
      shadowRect,
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" />`,
      `<text x="${x + w / 2}" y="${textY}" text-anchor="middle" font-family="${fontFamily}" font-size="${fontSize}" font-weight="${bold ? 800 : 600}" fill="${textColor}">${esc(label)}</text>`
    ].filter(Boolean).join("\n  ")
  };
}

/**
 * Renders a small inline monochrome SVG icon centered at (x, y) inside a 16x16 box.
 */
export function socialIcon(kind, x, y, color = "#111111") {
  const icons = {
    code: `<path d="M5.5 4.5L1.5 8l4 3.5M10.5 4.5L14.5 8l-4 3.5M9 3l-2 10" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="square" stroke-linejoin="miter"/>`,
    globe: `<circle cx="8" cy="8" r="6" fill="none" stroke="${color}" stroke-width="2"/><path d="M2 8h12M8 2c2.2 2.2 2.2 9.8 0 12M8 2c-2.2 2.2-2.2 9.8 0 12" fill="none" stroke="${color}" stroke-width="1.8"/>`,
    bolt: `<path d="M9.5 1.5L3 9h5l-1.5 5.5L13 7H8l1.5-5.5z" fill="${color}" stroke="${color}" stroke-width="1" stroke-linejoin="miter"/>`,
    mail: `<rect x="1.5" y="3" width="13" height="10" fill="none" stroke="${color}" stroke-width="2"/><path d="M2 3.5l6 5 6-5" fill="none" stroke="${color}" stroke-width="2"/>`
  };
  return `<g transform="translate(${x}, ${y})">${icons[kind] || icons.code}</g>`;
}

/**
 * Wraps SVG body markup in a complete standalone SVG 1.1 document.
 */
export function svgDocument({ width, height, title, defs = "", style = "", body }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">
  <title>${esc(title)}</title>
  ${defs ? `<defs>\n  ${defs}\n  </defs>` : ""}
  ${style ? `<style>\n  ${style}\n  </style>` : ""}
  ${body}
</svg>
`;
}
