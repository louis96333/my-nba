import assert from "node:assert/strict";
import { test } from "node:test";
import { contrastWithWhite, teamColor } from "./color.ts";

test("球隊色：深色不變，淺色調暗到白字可讀，缺漏時用預設色", () => {
  assert.equal(teamColor("0a2240"), "#0a2240");
  for (const light of ["fdb927", "ffffff", "00ff00"]) {
    assert.ok(contrastWithWhite(teamColor(light)) >= 4.5, light);
  }
  assert.match(teamColor(undefined), /^#[0-9a-f]{6}$/);
  assert.equal(teamColor("red"), teamColor(undefined));
});
