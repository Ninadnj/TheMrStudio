// Fonts are self-hosted (design_guidelines.md §3): every file the CSS or the page asks for
// must exist, nothing may come from a font CDN, and Georgian must never be slanted.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");
const css = readFileSync(path.join(ROOT, "client/src/index.css"), "utf8");
const html = readFileSync(path.join(ROOT, "client/index.html"), "utf8");
const FONT_DIR = path.join(ROOT, "client/public/fonts");

const GEORGIAN_RANGE = /U\+10A0/i;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(tsx|ts|css|html)$/.test(name) ? [full] : [];
  });
}

const fontFaces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1]);
const cssFontFiles = [...css.matchAll(/url\("\/fonts\/([^"]+)"\)/g)].map((m) => m[1]);
const preloadedFonts = [...html.matchAll(/rel="preload"\s+href="\/fonts\/([^"]+)"/g)].map((m) => m[1]);

describe("self-hosted fonts", () => {
  it("finds the font files it is meant to check", () => {
    expect(cssFontFiles.length).toBeGreaterThan(0);
    expect(preloadedFonts.length).toBeGreaterThan(0);
  });

  it.each(cssFontFiles)("font file %s named in index.css exists", (file) => {
    expect(existsSync(path.join(FONT_DIR, file))).toBe(true);
  });

  it.each(preloadedFonts)("preloaded font %s exists and is used by index.css", (file) => {
    expect(existsSync(path.join(FONT_DIR, file))).toBe(true);
    expect(cssFontFiles).toContain(file);
  });

  it("every file in client/public/fonts is used by index.css", () => {
    const unused = readdirSync(FONT_DIR).filter((f) => /\.woff2?$/.test(f) && !cssFontFiles.includes(f));
    expect(unused).toEqual([]);
  });

  it("no third-party font host anywhere in client/", () => {
    const hosts = /fonts\.googleapis\.com|fonts\.gstatic\.com|cdnfonts\.com|use\.typekit\.net/;
    const offenders = [...sourceFiles(path.join(ROOT, "client/src")), path.join(ROOT, "client/index.html")]
      .filter((file) => hosts.test(readFileSync(file, "utf8")))
      .map((file) => path.relative(ROOT, file));
    expect(offenders).toEqual([]);
  });
});

describe("display type", () => {
  it("the display stack is Bodoni Moda for Latin, then Noto Serif Georgian", () => {
    expect(css).toMatch(/--font-display:\s*"Bodoni Moda",\s*"Noto Serif Georgian"/);
  });

  it("the retired Instrument Serif is gone from client/", () => {
    const offenders = [...sourceFiles(path.join(ROOT, "client/src")), path.join(ROOT, "client/index.html")]
      .filter((file) => /Instrument Serif|instrument-serif/.test(readFileSync(file, "utf8")))
      .map((file) => path.relative(ROOT, file));
    expect(offenders).toEqual([]);
  });

  it("Bodoni Moda ships upright and italic", () => {
    const styles = fontFaces
      .filter((face) => /"Bodoni Moda"/.test(face))
      .map((face) => /font-style:\s*(\w+)/.exec(face)?.[1])
      .sort();
    expect(styles).toEqual(["italic", "normal"]);
  });
});

describe("Georgian is never italic", () => {
  it("no italic font face covers the Georgian block", () => {
    const italicGeorgian = fontFaces.filter((face) => /font-style:\s*italic/.test(face) && GEORGIAN_RANGE.test(face));
    expect(italicGeorgian).toEqual([]);
  });

  it("every Georgian font face is declared upright", () => {
    const georgian = fontFaces.filter((face) => GEORGIAN_RANGE.test(face));
    expect(georgian.length).toBeGreaterThan(0);
    for (const face of georgian) expect(face).toMatch(/font-style:\s*normal/);
  });

  it("the browser may not fake a slant for faces that have no italic", () => {
    expect(css).toMatch(/html\s*\{[^}]*font-synthesis-style:\s*none/);
  });
});
