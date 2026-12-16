const assert = require("node:assert/strict");
const { test } = require("node:test");
const { contrast } = require("./color-contrast");
const {
  fit,
  parseColor,
  rgbToHsl,
  hslToRgb,
  toHex,
  withAlpha,
} = require("./hsl");

test("replaces alpha instead of appending to #RRGGBBAA", () => {
  assert.equal(withAlpha("#f39f9fF5", "33"), "#f39f9f33");
  assert.equal(withAlpha("#3366cc", "aa"), "#3366ccaa");
});

test("round-trips a hex color through HSL", () => {
  for (const hex of ["#3366cc", "#f08e3a", "#0d1b19", "#ffffff", "#000000"]) {
    const [h, s, l] = rgbToHsl(parseColor(hex).rgb);
    assert.equal(toHex(hslToRgb(h, s, l)), hex);
  }
});

test("keeps hue and saturation when fitting a color", () => {
  const before = parseColor("#8b6a11");
  const result = fit("#8b6a11", ["#3662c4"], 4.5);
  assert.ok(result, "a fix should be found");
  const [hueBefore, satBefore] = rgbToHsl(before.rgb);
  const [hueAfter, satAfter] = rgbToHsl(parseColor(result.after).rgb);
  assert.ok(Math.abs(hueBefore - hueAfter) < 2, "hue stays put");
  assert.ok(Math.abs(satBefore - satAfter) < 2, "saturation stays put");
});

test("reaches the requested contrast against every surface", () => {
  const result = fit("#3b6bd5", ["#d5dbe3", "#cfd5e0"], 4.5);
  assert.ok(result);
  for (const background of ["#d5dbe3", "#cfd5e0"]) {
    assert.ok(
      contrast(result.after, background) >= 4.5,
      `needs 4.5:1 against ${background}`,
    );
  }
});

test("returns null when a color already meets the target", () => {
  assert.equal(fit("#000000", ["#ffffff"], 4.5), null);
});

test("respects an optional loudness cap", () => {
  const limited = fit("#71DCD8", ["#1f748e"], 4.5, {
    background: "#04181d",
    max: 12.5,
  });
  if (limited) {
    assert.ok(contrast(limited.after, "#04181d") <= 12.5);
  }
});
