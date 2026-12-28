import assert from "node:assert/strict";
import { test } from "node:test";
import { headshotUrl } from "./headshots.ts";

test("ESPN 有照片時優先使用，沒有時才用替代照片", () => {
  assert.equal(headshotUrl("4997530", "https://a.espncdn.com/x.png"), "https://a.espncdn.com/x.png");
  assert.equal(headshotUrl("4997530"), "/players/4997530.jpg");
  assert.equal(headshotUrl("0"), null);
});
