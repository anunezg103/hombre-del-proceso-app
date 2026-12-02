import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../worker.js", import.meta.url), "utf8");

test("account export includes monthly reviews", () => {
  const match = worker.match(/const tables=\[([^\]]+)\];const entries/);
  assert.ok(match, "account export table list must exist");
  const tables = [...match[1].matchAll(/"([a-z_]+)"/g)].map((item) => item[1]);
  assert.ok(tables.includes("monthly_reviews"), "monthly_reviews must be included in personal data export");
});

test("account deletion explicitly removes recovery codes", () => {
  const match = worker.match(/const statements=\[([^\]]+)\]\.map/);
  assert.ok(match, "account deletion table list must exist");
  const tables = [...match[1].matchAll(/"([a-z_]+)"/g)].map((item) => item[1]);
  assert.ok(tables.includes("recovery_codes"), "recovery_codes must be removed when the account is deleted");
});
