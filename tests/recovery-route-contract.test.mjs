import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../worker.js", import.meta.url), "utf8");

test("recovery API has one reachable handler per method", () => {
  assert.equal((worker.match(/if\(p==="\/api\/recovery"&&m==="GET"\)/g) || []).length, 1);
  assert.equal((worker.match(/if\(p==="\/api\/recovery"&&m==="POST"\)/g) || []).length, 1);
});

test("recovery form sends canonical obstacle codes and the user's next step", () => {
  for (const code of ["time", "energy", "unclear", "environment", "overload", "other"]) {
    assert.ok(worker.includes(String.raw`<option value=\"${code}\">`), `Missing option value for ${code}`);
  }
  assert.ok(worker.includes(String.raw`next_step:$(\"nextStep\").value.trim()`));
});

test("recovery handler persists the user's next step and retains adaptive review", () => {
  assert.ok(worker.includes('userNext=String(d.next_step||"").trim()'));
  assert.ok(worker.includes('const next=userNext.slice(0,120)||selected+'));
  assert.ok(worker.includes('INSERT INTO recovery_events(id,user_id,event_date,obstacle,next_step)'));
  assert.ok(worker.includes('next_step:next,selection_basis:selectionBasis'));
  assert.ok(worker.includes('INSERT INTO strategy_reviews(id,user_id,recovery_event_id,obstacle,strategy,review_after)'));
});
