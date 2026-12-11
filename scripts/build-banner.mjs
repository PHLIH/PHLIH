// NOTE: README.md references the SVGs through GitHub's image proxy, which
// caches aggressively. After changing a banner, bump the `?v=N` query on the
// <source>/<img> tags in README.md so viewers get the new file.
// Generates the two theme variants of the profile banner.
// Canvas is 1100x300 so GitHub's ~860px desktop column renders it close to 1:1
// (a 1440px-wide banner scales to ~60% and the type gets very small on phones).
//
// Run: node scripts/build-banner.mjs
import { writeFileSync } from "node:fs";

const W = 1100;
const H = 300;
const PAD = 56;

const THEMES = {
  dark: {
    bg: "#020617",
    border: "#1E293B",
    fg: "#F8FAFC",
    muted: "#94A3B8",
    faint: "#64748B",
    hairline: "#1E293B",
    accent: "#A16207",
  },
  light: {
    bg: "#F8FAFC",
    border: "#E2E8F0",
    fg: "#0F172A",
    muted: "#475569",
    faint: "#64748B",
    hairline: "#E2E8F0",
    accent: "#A16207",
  },
};

const FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";

// Right-hand index. Static by design: the numbers live in the auto-updated
// card below, so the banner never goes stale.
const INDEX = ["AGENT RUNTIME", "LLM GATEWAY", "PROTOCOL ADAPTERS"];

function banner(t) {
  const index = INDEX.map(
    (line, i) =>
      `    <text x="${W - PAD}" y="${104 + i * 32}" text-anchor="end" fill="${
        i === 0 ? t.muted : t.faint
      }" font-size="12" font-weight="600" letter-spacing="2.2">${line}</text>`,
  ).join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="PHLIH — Agent infrastructure, end to end">
  <title>PHLIH — Agent infrastructure, end to end</title>
  <rect width="${W}" height="${H}" fill="${t.bg}"/>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="none" stroke="${t.border}"/>

  <g font-family="${FONT}">
    <text x="${PAD}" y="66" fill="${t.muted}" font-size="11" font-weight="600" letter-spacing="4.2">PHLIH</text>

    <text x="${PAD}" y="130" fill="${t.fg}" font-size="46" font-weight="700" letter-spacing="-1">Agent infrastructure,</text>
    <text x="${PAD}" y="182" fill="${t.fg}" font-size="46" font-weight="700" letter-spacing="-1">end to end.</text>

    <text x="${PAD}" y="226" fill="${t.muted}" font-size="15">在开源框架里修流式、会话恢复与限流这几类边界问题。</text>

${index}

    <line x1="${PAD}" y1="250" x2="${W - PAD}" y2="250" stroke="${t.hairline}"/>

    <text x="${PAD}" y="274" fill="${t.faint}" font-size="10.5" font-weight="600" letter-spacing="2.4">TYPESCRIPT · GO · PYTHON · VUE</text>
    <text x="${W - PAD}" y="274" text-anchor="end" fill="${t.faint}" font-size="10.5" font-weight="600" letter-spacing="2.4">SINCE 2023</text>
  </g>
</svg>
`;
}

for (const [name, theme] of Object.entries(THEMES)) {
  writeFileSync(new URL(`../assets/banner-${name}.svg`, import.meta.url), banner(theme));
  console.log(`assets/banner-${name}.svg`);
}
