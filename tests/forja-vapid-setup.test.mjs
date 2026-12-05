import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const start = source.indexOf('if(p==="/vapid-setup"&&m==="GET"&&env.ENABLE_SETUP_PAGES==="1")');
const end = source.indexOf('if(p==="/manifest.webmanifest"&&m==="GET")', start);
assert.ok(start >= 0 && end > start, "VAPID setup route exists");
const setup = source.slice(start, end);

test("VAPID setup points to the correct FORJA preview Worker", () => {
  assert.ok(setup.includes("Workers & Pages → fabolous-final-preview"));
  assert.ok(!setup.includes("hdp-mvp-preview"));
  assert.ok(setup.includes("VAPID_PUBLIC_KEY"));
  assert.ok(setup.includes("VAPID_PRIVATE_PKCS8"));
});

test("VAPID keys are generated locally and are not sent from the setup page", () => {
  assert.ok(setup.includes("crypto.subtle.generateKey"));
  assert.ok(setup.includes("exportKey") && setup.includes("pkcs8"));
  assert.ok(!setup.includes("fetch("));
  assert.ok(!setup.includes("XMLHttpRequest"));
  assert.ok(!setup.includes("sendBeacon"));
});
