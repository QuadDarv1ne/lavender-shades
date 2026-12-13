const assert = require("node:assert/strict");
const { test } = require("node:test");
const { contrast } = require("./color-contrast");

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
