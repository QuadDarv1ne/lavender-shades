const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  contrast,
  contrastOnOverlay,
  compositeOver,
  isValidHex,
  parseHex,
} = require("./color-contrast");

test("composites an overlay onto an opaque base", () => {
  assert.equal(compositeOver("#00000080", "#FFFFFF").toLowerCase(), "#7f7f7f");
});

test("measures text contrast on a translucent diff overlay", () => {
  const ratio = contrastOnOverlay("#DAC9F8", "#7ebc5a20", "#302c4b");
  assert.ok(ratio >= 3, `expected readable diff insert, got ${ratio}`);
});

test("calculates the contrast of opaque black and white", () => {
  assert.equal(contrast("#000000", "#FFFFFF"), 21);
});

test("composites a translucent foreground over the background", () => {
  assert.ok(Math.abs(contrast("#00000080", "#FFFFFF") - 4.004) < 0.01);
});

test("treats a fully transparent foreground as the background", () => {
  assert.equal(contrast("#F7258500", "#FFFFFF"), 1);
});

test("rejects transparent backgrounds with no defined canvas", () => {
  assert.throws(
    () => contrast("#000000", "#FFFFFF80"),
    /Contrast background must be opaque/,
  );
});

test("recognizes valid hex colors of every supported length", () => {
  for (const hex of [
    "#fff",
    "#FFF",
    "#ffff",
    "#123456",
    "#ABCDEF",
    "#12345678",
    "#abcdef00",
  ]) {
    assert.equal(isValidHex(hex), true, `${hex} should be valid`);
  }
});

test("rejects malformed hex colors", () => {
  for (const hex of [
    "fff",
    "#12",
    "#12345",
    "#1234567",
    "#123456789",
    "#gggggg",
    "",
    "#",
    "red",
    "rgb(0, 0, 0)",
    null,
    undefined,
    42,
  ]) {
    assert.equal(isValidHex(hex), false, `${String(hex)} should be invalid`);
  }
});

test("expands short hex colors before computing contrast", () => {
  assert.equal(contrast("#fff", "#000"), 21);
  assert.equal(contrast("#000", "#fff"), 21);
});

test("parses a six-digit hex color as an opaque value", () => {
  assert.deepEqual(parseHex("#112233"), {
    channels: [0x11, 0x22, 0x33],
    alpha: 1,
  });
});

test("parses an eight-digit hex color with alpha", () => {
  const parsed = parseHex("#11223380");
  assert.deepEqual(parsed.channels, [0x11, 0x22, 0x33]);
  assert.ok(Math.abs(parsed.alpha - 0x80 / 255) < 1e-9);
});

test("throws when parsing an invalid hex color", () => {
  assert.throws(() => parseHex("#zzzzzz"), /Invalid hex color/);
});
