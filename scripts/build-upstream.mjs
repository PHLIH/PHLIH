// Renders the "upstream contributions" card (dark + light) and the README block
// from live GitHub data. Only public, merged pull requests count.
//
//   GITHUB_TOKEN=... node scripts/build-upstream.mjs [--user PHLIH]
//
// Writes assets/upstream-{dark,light}.svg and replaces the region between the
// upstream markers in README.md.
import { readFileSync, writeFileSync } from "node:fs";

const USER = process.argv.includes("--user")
  ? process.argv[process.argv.indexOf("--user") + 1]
  : process.env.PROFILE_USER || "PHLIH";

const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!TOKEN) {
  console.error("GITHUB_TOKEN is not set");
  process.exit(1);
}

const API = "https://api.github.com";
const HEADERS = {
  accept: "application/vnd.github+json",
  authorization: `Bearer ${TOKEN}`,
  "x-github-api-version": "2022-11-28",
  "user-agent": `${USER}-profile-builder`,
};

async function api(path) {
  const res = await fetch(path.startsWith("http") ? path : `${API}${path}`, { headers: HEADERS });
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText} — ${path}`);
  }
  return res;
}

async function allPullRequests() {
  const prs = [];
  let url = `${API}/search/issues?q=${encodeURIComponent(
    `author:${USER} type:pr is:public`,
  )}&per_page=100&sort=created&order=desc`;

  for (let page = 0; page < 10 && url; page += 1) {
    const res = await api(url);
    const body = await res.json();
    const items = body.items || [];
    prs.push(...items);
    if (items.length < 100) break;
    const next = res.headers.get("link") || "";
    const match = next.match(/<([^>]+)>;\s*rel="next"/);
    url = match ? match[1] : null;
  }
  return prs;
}

// ---------------------------------------------------------------- data shaping

const prs = await allPullRequests();

const merged = prs.filter((pr) => pr.pull_request?.merged_at);
const open = prs.filter((pr) => pr.state === "open");

const byRepo = new Map();
for (const pr of merged) {
  // repository_url is https://api.github.com/repos/<owner>/<name>
  const [, , owner, name] = new URL(pr.repository_url).pathname.split("/");
  const full = `${owner}/${name}`;
  if (!byRepo.has(full)) byRepo.set(full, { owner, name, full, prs: [] });
  byRepo.get(full).prs.push({
    number: pr.number,
    title: pr.title,
    url: pr.html_url,
    mergedAt: pr.pull_request.merged_at,
  });
}

const projects = [...byRepo.values()]
  .map((p) => ({
    ...p,
    count: p.prs.length,
    latest: p.prs.sort((a, b) => (a.mergedAt < b.mergedAt ? 1 : -1))[0],
  }))
  .sort((a, b) => b.count - a.count || a.full.localeCompare(b.full));

const stars = new Map();
await Promise.all(
  projects.map(async (p) => {
    try {
      const res = await api(`/repos/${p.full}`);
      const { stargazers_count: s } = await res.json();
      // Rounded so a star count ticking over doesn't create a commit every week.
      stars.set(p.full, s < 1000 ? String(s) : `${Math.round(s / 1000)}k`);
    } catch {
      stars.set(p.full, 0);
    }
  }),
);

// ------------------------------------------------------------------- rendering

const THEMES = {
  dark: {
    bg: "#020617",
    border: "#1E293B",
    fg: "#F8FAFC",
    muted: "#94A3B8",
    faint: "#64748B",
    hairline: "#1E293B",
    accent: "#A16207",
    accentHi: "#E0B252",
    bar: "#E0B252",
    track: "#1E293B",
  },
  light: {
    bg: "#F8FAFC",
    border: "#E2E8F0",
    fg: "#0F172A",
    muted: "#475569",
    faint: "#64748B",
    hairline: "#E2E8F0",
    accent: "#A16207",
    accentHi: "#B45309",
    bar: "#A16207",
    track: "#E2E8F0",
  },
};

const FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";

// Rendered at the width of GitHub's README column (≈846px) so the text is
// shown 1:1 instead of being shrunk by the browser.
const W = 840;
const PAD = 28;
const COLS = 2;
const COL_GAP = 36;
const COL_W = (W - PAD * 2 - COL_GAP * (COLS - 1)) / COLS;
const ROW_STEP = 44;
const GRID_TOP = 88;

const MAX_CARD_PROJECTS = 8;
const shown = projects.slice(0, MAX_CARD_PROJECTS);
const rows = Math.max(1, Math.ceil(shown.length / COLS));
const maxCount = Math.max(1, ...shown.map((p) => p.count));
const FOOT_LINE = GRID_TOP + (rows - 1) * ROW_STEP + 9 + 3 + 20;
const cardHeight = FOOT_LINE + 32;

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function fit(text, maxChars) {
  return text.length <= maxChars ? text : `${text.slice(0, maxChars - 1).trimEnd()}…`;
}

function cardRows(t) {
  const out = [];
  shown.forEach((p, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const x = PAD + col * (COL_W + COL_GAP);
    const right = x + COL_W;
    const y = GRID_TOP + row * ROW_STEP;
    const top = p.count === maxCount;

    // Proportional bar: the project with the most merged PRs fills the cell.
    const barW = Math.max(8, Math.round((COL_W * p.count) / maxCount));

    out.push(
      `    <text x="${x}" y="${y}" font-size="15" font-weight="600">` +
        `<tspan fill="${t.faint}" font-size="12" font-weight="500">${esc(p.owner)}/</tspan>` +
        `<tspan fill="${t.fg}">${esc(p.name)}</tspan></text>`,
    );
    out.push(
      `    <text x="${right}" y="${y}" text-anchor="end" font-size="15" font-weight="700" fill="${top ? t.accentHi : t.muted}">${p.count}</text>`,
    );
    out.push(
      `    <rect x="${x}" y="${y + 9}" width="${COL_W}" height="3" rx="1.5" fill="${t.track}"/>`,
    );
    out.push(
      `    <rect x="${x}" y="${y + 9}" width="${barW}" height="3" rx="1.5" fill="${t.bar}"${top ? "" : ' opacity="0.7"'}/>`,
    );
  });
  return out.join("\n");
}

function card(t) {
  const footY = cardHeight - 13;
  const more = projects.length > shown.length ? ` · 另有 ${projects.length - shown.length} 个项目` : "";
  const review = open.length
    ? `${open.length} 条 open PR 在等 review${more}`
    : `暂无进行中的 PR${more}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${cardHeight}" viewBox="0 0 ${W} ${cardHeight}" role="img" aria-label="已合并的上游贡献：${merged.length} 条 PR，覆盖 ${projects.length} 个项目">
  <title>Upstream contributions — ${merged.length} merged pull requests across ${projects.length} projects</title>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${cardHeight - 1}" rx="8" fill="${t.bg}" stroke="${t.border}"/>
  <g font-family="${FONT}">
    <text x="${PAD}" y="38" fill="${t.faint}" font-size="11" font-weight="600" letter-spacing="1.8">UPSTREAM CONTRIBUTIONS</text>
    <text x="${W - PAD}" y="38" text-anchor="end" fill="${t.fg}" font-size="13" font-weight="600"><tspan fill="${t.accentHi}">${merged.length}</tspan> merged · <tspan fill="${t.accentHi}">${projects.length}</tspan> projects</text>
    <line x1="${PAD}" y1="56" x2="${W - PAD}" y2="56" stroke="${t.hairline}"/>
${cardRows(t)}
    <line x1="${PAD}" y1="${FOOT_LINE}" x2="${W - PAD}" y2="${FOOT_LINE}" stroke="${t.hairline}"/>
    <text x="${PAD}" y="${footY}" fill="${t.faint}" font-size="12">${esc(review)}</text>
    <text x="${W - PAD}" y="${footY}" text-anchor="end" fill="${t.faint}" font-size="12">每周自动刷新</text>
  </g>
</svg>
`;
}

function flowCard(t) {
  const dots = Array.from({ length: 24 }, (_, index) => {
    const delay = (index * 0.09).toFixed(2);
    const x = PAD + index * 18;
    return `    <rect class="dot" x="${x}" y="66" width="12" height="6" rx="3" fill="${t.bar}" style="animation-delay:${delay}s"/>`;
  }).join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="495" height="90" viewBox="0 0 495 90" role="img" aria-label="已合并 ${merged.length} 条 PR，覆盖 ${projects.length} 个项目">
  <title>Upstream flow — ${merged.length} merged PRs across ${projects.length} projects</title>
  <style>
    .dot { animation: flow 2.2s linear infinite; }
    @keyframes flow { 0%, 100% { opacity: .18; } 18% { opacity: 1; } }
    @media (prefers-reduced-motion) { .dot { animation: none; opacity: .85; } }
  </style>
  <rect x="0.5" y="0.5" width="494" height="89" rx="8" fill="${t.bg}" stroke="${t.border}"/>
  <g font-family="${FONT}">
    <text x="${PAD}" y="24" fill="${t.faint}" font-size="10" font-weight="600" letter-spacing="1.6">UPSTREAM MERGED</text>
    <text x="${PAD}" y="54" fill="${t.accentHi}" font-size="28" font-weight="700">${merged.length}</text>
    <text x="240" y="24" fill="${t.faint}" font-size="10" font-weight="600" letter-spacing="1.6">PROJECTS</text>
    <text x="240" y="54" fill="${t.fg}" font-size="28" font-weight="700">${projects.length}</text>
    <text x="467" y="54" text-anchor="end" fill="${t.faint}" font-size="12">${open.length} open</text>
${dots}
  </g>
</svg>
`;
}

function markdown() {
  const rows = projects
    .map((p) => {
      const pr = p.latest;
      const title = fit(pr.title.replace(/\|/g, "\\|"), 68);
      const date = pr.mergedAt.slice(0, 10);
      return `| [${p.owner}/${p.name}](https://github.com/${p.full}) | ${p.count} | ${stars.get(p.full) ?? 0} | [#${pr.number}](https://github.com/${p.full}/pull/${pr.number}) · ${date} · ${title} |`;
    })
    .join("\n");

  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/upstream-dark.svg?v=${ASSET_V}">
  <img src="assets/upstream-light.svg?v=${ASSET_V}" alt="已合并的上游贡献：${merged.length} 条 PR，覆盖 ${projects.length} 个项目" width="100%">
</picture>

<br>

<details>
<summary><b>${merged.length} 条已合并 PR 明细</b>（${projects.length} 个项目 · 另有 ${open.length} 条 open PR）</summary>

<br>

| 项目 | PR | ★ | 最新一条（合并于） |
| --- | --- | --- | --- |
${rows}

</details>`;
}

function shieldsUrl(label, message, color) {
  const labelPart = encodeURIComponent(label).replace(/%20/g, "_");
  return `https://img.shields.io/badge/${labelPart}-${encodeURIComponent(message)}-${color}?style=flat-square&amp;labelColor=0F172A`;
}

function badges() {
  const searchHref = (state) =>
    `https://github.com/search?q=${encodeURIComponent(
      `is:pr author:${USER} is:${state}`,
    ).replace(/%20/g, "+")}&amp;type=pullrequests`;
  const mergedHref = searchHref("merged");
  const openHref = searchHref("open");

  return `<p align="center">
  <a href="${mergedHref}"><img src="${shieldsUrl("merged PRs", merged.length, "A16207")}" alt="${merged.length} merged pull requests"></a>
  <a href="${openHref}"><img src="${shieldsUrl("open PRs", open.length, "64748B")}" alt="${open.length} open pull requests"></a>
  <img src="${shieldsUrl("projects", projects.length, "A16207")}" alt="${projects.length} upstream projects">
  <a href="https://github.com/${USER}?tab=followers"><img src="https://img.shields.io/github/followers/${USER}?label=followers&amp;style=flat-square&amp;labelColor=0F172A&amp;color=A16207" alt="GitHub followers"></a>
</p>`;
}

// Bump when the strip's design changes: GitHub's image proxy caches by URL.
const ASSET_V = "5";

const START = "<!-- upstream:start -->";
const END = "<!-- upstream:end -->";
const BADGE_START = "<!-- badges:start -->";
const BADGE_END = "<!-- badges:end -->";

function replaceRegion(text, start, end, body) {
  if (!text.includes(start) || !text.includes(end)) {
    console.error(`README.md is missing ${start} / ${end}`);
    process.exit(1);
  }
  return `${text.split(start)[0]}${start}\n${body}\n${end}${text.split(end)[1]}`;
}

for (const [name, t] of Object.entries(THEMES)) {
  writeFileSync(new URL(`../assets/upstream-${name}.svg`, import.meta.url), card(t));
  writeFileSync(new URL(`../assets/flow-${name}.svg`, import.meta.url), flowCard(t));
}

const readmeUrl = new URL("../README.md", import.meta.url);
let readme = readFileSync(readmeUrl, "utf8");
readme = replaceRegion(readme, BADGE_START, BADGE_END, badges());
readme = replaceRegion(readme, START, END, markdown());
writeFileSync(readmeUrl, readme);

console.log(
  `${merged.length} merged / ${open.length} open across ${projects.length} projects → assets/upstream-*.svg + README.md`,
);
