import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../worker.js", import.meta.url), "utf8");
const start = worker.indexOf("function setStage(n){");
const end = worker.indexOf("window.hdpJaguar3D={setStage:setStage}", start);
assert.notEqual(start, -1, "setStage must exist");
assert.notEqual(end, -1, "public jaguar API must remain available");
const stageCode = worker.slice(start, end);

test("jaguar evolution defines five distinct anatomy profiles", () => {
  for (const stage of [1, 2, 3, 4, 5]) {
    assert.match(stageCode, new RegExp(stage + ":\\{body:"));
  }
});

test("newborn stage shows bottle and diaper; bottle is removed after stage one", () => {
  assert.match(stageCode, /diaper\.visible=stage<=2/);
  assert.match(stageCode, /bottle\.visible=stage===1/);
});

test("adult stage preserves v174 adult proportions", () => {
  assert.match(stageCode, /5:\{body:1\.12,head:\.90/);
});

test("setStage keeps its bounded stage input and public API contract", () => {
  assert.match(stageCode, /Math\.max\(1,Math\.min\(5/);
  assert.match(worker, /window\.hdpJaguar3D=\{setStage:setStage\}/);
});

test("breathing animation preserves stage-specific torso height", () => {
  assert.match(worker, /torsoBaseY=\.49/);
  assert.match(worker, /torsoBaseY=\.49\*p\.torsoY/);
  assert.match(worker, /torso\.scale\.y=torsoBaseY\+Math\.sin\(t\*1\.65\)\*\.008/);
  assert.doesNotMatch(worker, /torso\.scale\.y=\.49\+Math\.sin/);
});

test("completing the daily mission refreshes progress and evolves the jaguar immediately", () => {
  const start = worker.indexOf("missionComplete");
  const complete = worker.indexOf("/daily-mission/complete", start);
  const refresh = worker.indexOf("await renderProgress()", complete);
  const reset = worker.indexOf("missionReset", complete);
  assert.notEqual(start, -1, "daily mission completion handler must exist");
  assert.notEqual(complete, -1, "completion must persist through the API");
  assert.ok(refresh > complete && refresh < reset, "progress must refresh after mission completion and before the reset handler");
  assert.match(worker.slice(complete, reset), /try\{await renderProgress\(\)\}catch\(progressError\)/, "a progress refresh failure must not misreport a successfully saved mission");
});
