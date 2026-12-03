import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../worker.js", import.meta.url), "utf8");
const count = (text, pattern) => [...text.matchAll(new RegExp(pattern, "g"))].length;

test("recovery API has one reachable handler per method", () => {
  assert.equal(count(worker, 'if\\(p===\\"/api/recovery\\"&&m===\\"GET\\"\\)'), 1);
  assert.equal(count(worker, 'if\\(p===\\"/api/recovery\\"&&m===\\"POST\\"\\)'), 1);
});

test("recovery form sends canonical obstacle codes", () => {
  for (const code of ["time", "energy", "unclear", "environment", "overload", "other"]) {
    assert.ok(worker.includes('<option value=\\\\"' + code + '\\\\">'), `Missing option value for ${code}`);
  }
  assert.ok(worker.includes('next_step:$(\\\\"nextStep\\\\").value.trim()'));
});

test("recovery handler persists the user's next step and retains adaptive review", () => {
  assert.ok(worker.includes('userNext=String(d.next_step||"").trim()'));
  assert.ok(worker.includes('const next=userNext.slice(0,120)||selected+'));
  assert.ok(worker.includes('INSERT INTO recovery_events(id,user_id,event_date,obstacle,next_step)'));
  assert.ok(worker.includes('next_step:next,selection_basis:selectionBasis'));
  assert.ok(worker.includes('INSERT INTO strategy_reviews(id,user_id,recovery_event_id,obstacle,strategy,review_after)'));
});
