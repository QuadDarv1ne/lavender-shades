const test = require("node:test");
const assert = require("node:assert/strict");
const {
  scopeKey,
  structureEntry,
  compareTokenColors,
} = require("./lib/token-colors-structure");

test("scopeKey is order-independent", () => {
  assert.equal(
    scopeKey(["b", "a"]),
    scopeKey(["a", "b"]),
  );
});

test("structureEntry strips palette colors", () => {
  const row = structureEntry({
    name: "x",
    scope: "comment",
    settings: { foreground: "#abc", fontStyle: "italic" },
  });
  assert.deepEqual(row, {
    name: "x",
    scope: "comment",
    settings: { fontStyle: "italic" },
  });
});

test("compareTokenColors flags missing scope", () => {
  const structure = {
    entries: [{ name: "a", scope: "comment" }],
  };
  const issues = compareTokenColors([], structure);
  assert.ok(issues.some((i) => i.kind === "count"));
  assert.ok(issues.some((i) => i.kind === "missing"));
});