// Generates the two theme variants of the profile banner.
//
// Reference for the composition: kyechan99/capsule-render (banner-as-SVG with a
// bottom wave) and yoshi389111/github-profile-3d-contrib (dot-field backdrop).
// The palette and grid are shared with scripts/build-upstream.mjs so the page
// reads as one system.
//
// NOTE: README.md references the SVGs through GitHub's image proxy, which
// caches aggressively. After changing a banner, bump the `?v=N` query on the
// <source>/<img> tags in README.md so viewers get the new file.
//
// Run: node scripts/build-banner.mjs
import { writeFileSync } from "node:fs";

const W = 1100;
const H = 292;
const PAD = 56;
const GRID = 22; // dot-field pitch

const THEMES = {
  dark: {
    bg: "#020617",
    border: "#1E293B",
    dot: "#1E293B",
    dotHi: "#334155",
    fg: "#F8FAFC",
    muted: "#94A3B8",
    faint: "#64748B",
    hairline: "#1E293B",
    accent: "#A16207",
    accentHi: "#E0B252",
    glow: "#1E3A8A",
    glowOpacity: 0.42,
    dotOpacity: 0.5,
  },
  light: {
    bg: "#F8FAFC",
    border: "#E2E8F0",
    dot: "#E2E8F0",
    dotHi: "#CBD5E1",
    fg: "#0F172A",
    muted: "#475569",
    faint: "#64748B",
    hairline: "#E2E8F0",
    accent: "#A16207",
    accentHi: "#B45309",
    glow: "#64748B",
    glowOpacity: 0.22,
    dotOpacity: 0.4,
  },
};

const FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";

// Right-hand index. Static by design: the numbers live in the auto-updated
// card below, so the banner never goes stale.
const INDEX = ["AGENT RUNTIME", "LLM GATEWAY", "PROTOCOL ADAPTERS"];

// Deterministic dot field: every 7th dot is slightly brighter, a few turn gold.
const HOT = new Set([37, 96, 151, 214, 288, 341, 402, 456, 517, 583, 631]);

function dotField(t) {
  const cols = Math.floor((W - 1) / GRID);
  const rows = Math.floor((H - 1) / GRID);
  const dots = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const i = r * cols + c;
      const x = (c + 0.5) * GRID;
      const y = (r + 0.5) * GRID;
      if (HOT.has(i)) {
        dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.7" fill="${t.accent}"/>`);
      } else if (i % 7 === 0) {
        dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.2" fill="${t.dotHi}"/>`);
      } else {
        dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.1" fill="${t.dot}"/>`);
      }
    }
  }
  return `  <g opacity="${t.dotOpacity}">\n    ${dots.join("\n    ")}\n  </g>`;
}

function banner(t) {
  const index = INDEX.map((line, i) => {
    const y = 118 + i * 34;
    return (
      `    <g class="idx">\n` +
      `      <rect x="${W - PAD - 7}" y="${y - 10}" width="7" height="7" fill="${i === 0 ? t.accent : t.accentHi}" opacity="${i === 0 ? 1 : 0.55}"/>\n` +
      `      <text x="${W - PAD - 20}" y="${y}" text-anchor="end" fill="${i === 0 ? t.muted : t.faint}" font-size="12" font-weight="600" letter-spacing="2.2">${line}</text>\n` +
      `    </g>`
    );
  }).join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="PHLIH — Agent infrastructure, end to end">
  <title>PHLIH — Agent infrastructure, end to end</title>
  <defs>
    <radialGradient id="glow" cx="0.14" cy="0.42" r="0.62">
      <stop offset="0" stop-color="${t.glow}" stop-opacity="${t.glowOpacity}"/>
      <stop offset="0.55" stop-color="${t.glow}" stop-opacity="${(t.glowOpacity * 0.2).toFixed(2)}"/>
      <stop offset="1" stop-color="${t.glow}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="rule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${t.accent}" stop-opacity="0.9"/>
      <stop offset="0.35" stop-color="${t.accentHi}" stop-opacity="0.5"/>
      <stop offset="1" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="card"><rect width="${W}" height="${H}"/></clipPath>
    <style>
      @media (prefers-reduced-motion: reduce) { .sweep, .pulse { display: none } }
      .sweep { animation: none }
    </style>
  </defs>

  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="${t.bg}"/>
    <rect width="${W}" height="${H}" fill="url(#glow)"/>
${dotField(t)}

    <g font-family="${FONT}">
      <g>
        <rect x="${PAD}" y="58" width="6" height="6" fill="${t.accent}"/>
        <text x="${PAD + 16}" y="65" fill="${t.muted}" font-size="11" font-weight="600" letter-spacing="4.2">PHLIH</text>
      </g>

      <text x="${PAD}" y="140" fill="${t.fg}" font-size="48" font-weight="700" letter-spacing="-1.2">Agent infrastructure,</text>
      <text x="${PAD}" y="196" fill="${t.fg}" font-size="48" font-weight="700" letter-spacing="-1.2">end to end.</text>

${index}

      <rect x="${PAD}" y="232" width="360" height="1.5" fill="url(#rule)"/>
      <rect class="pulse" x="${PAD}" y="232" width="360" height="1.5" fill="${t.accentHi}">
        <animate attributeName="opacity" values="0;0.75;0" dur="5s" repeatCount="indefinite"/>
      </rect>

      <text x="${PAD}" y="266" fill="${t.faint}" font-size="10.5" font-weight="600" letter-spacing="2.4">TYPESCRIPT · GO · PYTHON · VUE</text>
      <text x="${W - PAD}" y="308" text-anchor="end" fill="${t.faint}" font-size="10.5" font-weight="600" letter-spacing="2.4">SINCE 2023</text>
    </g>
  </g>

  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="none" stroke="${t.border}"/>
</svg>
`;
}

for (const [name, theme] of Object.entries(THEMES)) {
  writeFileSync(new URL(`../assets/banner-${name}.svg`, import.meta.url), banner(theme));
  console.log(`assets/banner-${name}.svg`);
}
