import assert from "node:assert/strict";
import { test } from "node:test";
import { easternDays, localDay, localDayRange } from "./day.ts";

process.env.TZ = "Asia/Taipei";

test("台灣過了午夜就是新的一天，即使美東還在前一天", () => {
  assert.equal(localDay(new Date("2026-12-28T15:59:59Z")), "20261228");
  assert.equal(localDay(new Date("2026-12-28T16:00:00Z")), "20261229");
});

test("台灣的一天涵蓋兩個美東賽程日，跨年也正確", () => {
  const { from, to } = localDayRange("20270101");
  assert.equal(new Date(from).toISOString(), "2026-12-31T16:00:00.000Z");
  assert.equal(new Date(to).toISOString(), "2027-01-01T16:00:00.000Z");
  assert.deepEqual(easternDays(from, to), ["20261231", "20270101"]);
});

test("美東當地的一天只對應一個賽程日", () => {
  assert.deepEqual(
    easternDays(Date.parse("2026-12-29T05:00:00Z"), Date.parse("2026-12-30T05:00:00Z")),
    ["20261229"],
  );
});
