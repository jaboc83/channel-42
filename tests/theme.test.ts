import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function luminance(hex: string) {
  return (hex.match(/\w{2}/g) ?? []).reduce((total, channel, i) => {
    const srgb = parseInt(channel, 16) / 255;
    const linear = srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
    return total + linear * [0.2126, 0.7152, 0.0722][i];
  }, 0);
}

test("the shared flag light theme uses official colors and legible text", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  const palettes = [...css.matchAll(/:root\{([^}]+)\}/g)].map(([, declarations]) =>
    Object.fromEntries([...declarations.matchAll(/--([\w-]+):#([0-9a-f]{6})(?=;|$)/gi)].map(([, key, hex]) => [key, hex])));
  assert.match(css, /color-scheme:\s*light\s*;/);
  assert.doesNotMatch(css, /prefers-color-scheme\s*:\s*dark/);
  assert.equal(palettes.length, 1);
  const [light] = palettes;
  assert.equal(light["flag-navy"], "002d5d");
  assert.equal(light["flag-water"], "52c9e8");
    for (const [foreground, background] of [
      ["ink", "bg"], ["ink", "surface"], ["muted", "bg"], ["muted", "surface"],
      ["accent", "surface"], ["accent", "tint"], ["brand-ink", "flag-navy"], ["flag-navy", "flag-water"],
    ]) {
      const scores = [luminance(light[foreground]), luminance(light[background])].sort((a, b) => a - b);
      assert.ok((scores[1] + 0.05) / (scores[0] + 0.05) >= 4.5, `${foreground} on ${background}`);
    }
});
