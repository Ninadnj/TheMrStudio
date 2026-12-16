// The palette is sampled from the studio's hero illustration (design_guidelines.md §2).
// These tests pin the sampled colours, keep every text pairing at WCAG AA in both themes,
// and keep the shadcn HSL mirrors (used by the admin) in step with the theme tokens.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");
const css = readFileSync(path.join(ROOT, "client/src/index.css"), "utf8");

function block(selector: string): string {
  const start = css.indexOf(`\n${selector} {`);
  if (start === -1) throw new Error(`no ${selector} block in index.css`);
  return css.slice(start, css.indexOf("\n}", start));
}

function tokens(selector: string): Record<string, string> {
  return Object.fromEntries([...block(selector).matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

const light = tokens(":root");
const dark = { ...light, ...tokens(".dark") };

function rgb(hex: string): [number, number, number] {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`not a 6-digit hex colour: ${hex}`);
  const n = Number.parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** "36 38% 94%" (shadcn) for a hex colour. */
function hsl(hex: string): [number, number, number] {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l * 100];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s * 100, l * 100];
}

describe("palette sampled from the hero illustration", () => {
  it.each([
    ["--theme-bg", "#f2ece4"],
    ["--theme-text", "#17191b"],
    ["--theme-accent", "#17191b"],
    ["--theme-gold", "#976f4b"],
    ["--theme-sand", "#dcc7ae"],
  ])("light %s is %s", (token, value) => {
    expect(light[token]?.toLowerCase()).toBe(value);
  });

  it.each([
    ["--theme-bg", "#17191b"],
    ["--theme-text", "#f2ece4"],
    ["--theme-accent", "#f2ece4"],
    ["--theme-gold", "#dbad7a"],
    ["--theme-sand", "#dcc7ae"],
  ])("dark %s is %s", (token, value) => {
    expect(dark[token]?.toLowerCase()).toBe(value);
  });
});

// [text token, background token]: every pairing the site sets text in.
const TEXT_PAIRS: [string, string][] = [
  ["--theme-text", "--theme-bg"],
  ["--theme-text", "--theme-surface"],
  ["--theme-text", "--theme-surface-muted"],
  ["--theme-muted1", "--theme-bg"],
  ["--theme-muted1", "--theme-surface"],
  ["--theme-muted1", "--theme-surface-muted"],
  ["--theme-gold-text", "--theme-bg"],
  ["--theme-gold-text", "--theme-surface"],
  ["--theme-on-accent", "--theme-accent"],
  ["--theme-on-accent", "--theme-accent-hover"],
  ["--theme-on-sand", "--theme-sand"],
  ["--theme-danger", "--theme-bg"],
  ["--theme-danger", "--theme-surface"],
];

describe.each([
  ["light", light],
  ["dark", dark],
])("%s theme contrast (WCAG AA)", (_name, theme) => {
  it.each(TEXT_PAIRS)("%s on %s is at least 4.5:1", (fg, bg) => {
    expect(theme[fg], `${fg} is not defined`).toBeDefined();
    expect(theme[bg], `${bg} is not defined`).toBeDefined();
    expect(contrast(theme[fg], theme[bg])).toBeGreaterThanOrEqual(4.5);
  });

  // Hairlines and dots are decoration, but a line nobody can see is no line.
  it("the accent used for dots and numerals is at least 3:1 on the page", () => {
    expect(contrast(theme["--theme-gold"], theme["--theme-bg"])).toBeGreaterThanOrEqual(3);
  });
});

// The admin (shadcn) reads these HSL mirrors; design_guidelines.md says "change both together".
const MIRRORS: [string, string][] = [
  ["--background", "--theme-bg"],
  ["--foreground", "--theme-text"],
  ["--card", "--theme-surface"],
  ["--popover", "--theme-surface"],
  ["--primary", "--theme-accent"],
  ["--primary-foreground", "--theme-on-accent"],
  ["--muted", "--theme-surface-muted"],
  ["--muted-foreground", "--theme-muted1"],
  ["--border", "--theme-line"],
];

describe.each([
  ["light", light],
  ["dark", dark],
])("%s shadcn mirrors follow the theme tokens", (_name, theme) => {
  it.each(MIRRORS)("%s mirrors %s", (mirror, token) => {
    const [h, s, l] = (theme[mirror] ?? "").split(/\s+/).map((part) => Number.parseFloat(part));
    const [eh, es, el] = hsl(theme[token]);
    // Saturation and lightness within one point; hue only matters when there is colour to see.
    expect(Math.abs(l - el)).toBeLessThanOrEqual(1);
    expect(Math.abs(s - es)).toBeLessThanOrEqual(1.5);
    if (es > 3) expect(Math.min(Math.abs(h - eh), 360 - Math.abs(h - eh))).toBeLessThanOrEqual(2);
  });
});

// An ink block (the booking confirmation, the dark service blocks, contact) is a piece of the
// dark page inside the light one: it re-declares the theme tokens with the dark values.
describe("ink block", () => {
  const start = css.indexOf("  .ink-block {");
  const body = start === -1 ? "" : css.slice(start, css.indexOf("\n  }", start));
  const ink = Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

  it.each([
    ["--theme-bg"],
    ["--theme-surface"],
    ["--theme-surface-muted"],
    ["--theme-text"],
    ["--theme-muted1"],
    ["--theme-muted2"],
    ["--theme-line"],
    ["--theme-accent"],
    ["--theme-accent-hover"],
    ["--theme-on-accent"],
    ["--theme-gold"],
    ["--theme-gold-text"],
    ["--theme-danger"],
  ])("%s is the dark theme's value", (name) => {
    expect(ink[name]).toBe(dark[name]);
  });
});
