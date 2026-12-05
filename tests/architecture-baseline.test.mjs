import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../worker.js", import.meta.url), "utf8");

test("Worker exposes the critical product domains", () => {
  for (const route of [
    "/api/register", "/api/login", "/api/logout", "/api/me",
    "/api/habits", "/api/goals", "/api/routines",
    "/api/daily-mission", "/api/challenges", "/api/rewards",
    "/api/reminders", "/api/notifications",
    "/api/push/public-key", "/api/push/subscribe",
    "/api/export", "/api/account"
  ]) {
    assert.ok(source.includes(route), `Missing expected route: ${route}`);
  }
});

test("API requests retain origin and payload-size guards", () => {
  assert.match(source, /sameOrigin\(req\)/);
  assert.match(source, /content-length/);
  assert.match(source, /arrayBuffer\(\)/);
});

test("Authentication retains password hashing and secure session cookies", () => {
  assert.match(source, /PBKDF2/);
  assert.match(source, /HttpOnly/i);
  assert.match(source, /SameSite=Strict/i);
  assert.match(source, /Secure/i);
});

test("Scheduled reminder processing and push delivery remain present", () => {
  assert.match(source, /async scheduled\s*\(/);
  assert.match(source, /UPDATE reminders SET status='delivered'.*WHERE status='pending'/);
  assert.match(source, /dispatchPush\(/);
  assert.match(source, /notification_inbox/);
});

test("No VAPID private key material is committed in source", () => {
  assert.match(source, /VAPID_PRIVATE_PKCS8/);
  assert.doesNotMatch(source, /-----BEGIN PRIVATE KEY-----/);
  assert.doesNotMatch(source, /-----BEGIN EC PRIVATE KEY-----/);
});


test("Adult jaguar model uses the static CC0 asset through browser CORS", () => {
  assert.match(source, /location:"https:\/\/cdn\.mint\.gg\/owned-artifacts\/bc51d8ed15dcd010f76042e84dad031a0c0334798d86a713e254075467f6bcf4"/);
  assert.ok(source.includes('poster=\\"https://mint.gg/free-3d-models/jaguar.webp'));
  assert.match(source, /connect-src 'self' https:\/\/cdn\.mint\.gg/);
  assert.ok(source.includes('auto-rotate rotation-per-second=\\"2deg\\"'));
  assert.ok(source.includes('CC0 1.0'));
  assert.doesNotMatch(source, /vinish-models\.pages\.dev\/big-cats\/jaguar\.glb/);
  const jaguarStart = source.indexOf("guardian-art guardian-3d");
  const jaguarEnd = source.indexOf("</model-viewer>", jaguarStart);
  assert.ok(jaguarStart >= 0 && jaguarEnd > jaguarStart);
  assert.ok(!source.slice(jaguarStart, jaguarEnd).includes("animation-name"));
});
