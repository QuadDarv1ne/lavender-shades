const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { contrast } = require("./color-contrast");

const themePath = path.join(
  __dirname,
  "../themes/azure-dawn-hc-color-theme.json",
);
const data = JSON.parse(fs.readFileSync(themePath, "utf8"));
const c = data.colors;

test("Azure Dawn HC: editor body text on white", () => {
  const ratio = contrast(c["editor.foreground"], c["editor.background"]);
  assert.ok(ratio >= 7, `editor text ${ratio.toFixed(2)}:1`);
});

test("Azure Dawn HC: inactive selection uses dark text", () => {
  const bg =
    c["editor.inactiveSelectionBackground"] || c["editor.background"];
  const ratio = contrast(c["editor.inactiveSelectionForeground"], bg);
  assert.ok(ratio >= 4.5, `inactive selection ${ratio.toFixed(2)}:1`);
});

test("Azure Dawn HC: active selection uses light text on blue", () => {
  const ratio = contrast(
    c["editor.selectionForeground"],
    c["editor.selectionBackground"],
  );
  assert.ok(ratio >= 4.5, `active selection ${ratio.toFixed(2)}:1`);
});

test("Azure Dawn HC: list search highlight on white sidebar", () => {
  const onWhite = contrast(
    c["list.highlightForeground"],
    c["sideBar.background"],
  );
  assert.ok(onWhite >= 4.5, `highlight on sidebar ${onWhite.toFixed(2)}:1`);
});

test("Azure Dawn HC: list search highlight on selected row (>=3:1)", () => {
  const onSel = contrast(
    c["list.highlightForeground"],
    c["list.activeSelectionBackground"],
  );
  assert.ok(onSel >= 3, `highlight on selection ${onSel.toFixed(2)}:1`);
});

test("Azure Dawn HC: no near-white foreground on white editor", () => {
  const editorBg = c["editor.background"].toLowerCase();
  assert.equal(editorBg, "#ffffff");
  const fg = c["editor.foreground"];
  const ratio = contrast(fg, editorBg);
  assert.ok(ratio >= 7, `editor fg ${fg} is ${ratio.toFixed(2)}:1 on white`);
});