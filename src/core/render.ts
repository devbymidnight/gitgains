import { type PublicSnapshot, validateSnapshot } from "./schema";

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]!);
}

const palettes = {
  midnight: { background: "#10131c", panel: "#191d2c", text: "#f1f3fa", muted: "#a4aec5", line: "#303749", accent: "#a8edbd", soft: "#8090b4" },
  "github-dark": { background: "#0d1117", panel: "#161b22", text: "#f0f6fc", muted: "#9ba6b3", line: "#30363d", accent: "#7ee787", soft: "#8b949e" },
  "github-light": { background: "#ffffff", panel: "#f6f8fa", text: "#1f2328", muted: "#59636e", line: "#d1d9e0", accent: "#116329", soft: "#59636e" },
};

export function renderStatistics(input: PublicSnapshot): string {
  const data = validateSnapshot(input);
  const p = palettes[data.theme];
  const count = String(data.widgets[0].metrics[0].value);
  const date = escapeXml(data.asOfDate);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="620" height="252" viewBox="0 0 620 252" role="img" aria-labelledby="title desc">
  <title id="title">GitGains: ${count} completed workouts</title>
  <desc id="desc">Self-reported gym activity. ${count} completed workouts as of ${date}.</desc>
  <rect x="1" y="1" width="618" height="250" rx="18" fill="${p.background}" stroke="${data.border ? p.line : p.background}"/>
  <g font-family="Arial, Helvetica, sans-serif">
    <rect x="28" y="27" width="8" height="8" rx="2" fill="${p.accent}"/>
    <text x="45" y="36" fill="${p.muted}" font-size="12" font-weight="700" letter-spacing="1.7">GYM ACTIVITY</text>
    <text x="28" y="128" fill="${p.text}" font-size="68" font-weight="700" letter-spacing="-3">${count}</text>
    <text x="30" y="157" fill="${p.muted}" font-size="16">completed workouts</text>
    <rect x="460" y="57" width="112" height="112" rx="26" fill="${p.panel}"/>
    <g fill="none" stroke="${p.accent}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="translate(481 78)">
      <path d="M9 29v12m10-23v34m32-34v34m10-23v12M19 35h32"/>
    </g>
    <path d="M28 192H592" stroke="${p.line}"/>
    <text x="28" y="221" fill="${p.soft}" font-size="11">AS OF ${date} · SELF-REPORTED</text>
    <text x="592" y="222" text-anchor="end" fill="${p.muted}" font-size="13" font-weight="700">GitGains ↗</text>
  </g>
</svg>\n`;
}

export const WIDGET_PATH = "gitgains/gitgains-statistics.svg";
export const MARKDOWN = `[![GitGains completed gym workouts](./${WIDGET_PATH})](https://gitgains.github.io/)`;
