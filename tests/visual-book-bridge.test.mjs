import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const marker = "const PAGE = ";
const start = source.indexOf(marker) + marker.length;
assert.ok(start >= marker.length, "Worker must expose its embedded application page");
let end = start + 1, escaped = false;
for (; end < source.length; end++) {
  const char = source[end];
  if (escaped) escaped = false;
  else if (char === "\\") escaped = true;
  else if (char === '"') break;
}
const page = JSON.parse(source.slice(start, end + 1));

test("FORJA is the application brand and HOMBRE DEL PROCESO remains the source book", () => {
  assert.ok(page.includes("<title>FORJA | Tu proceso, tu construcción</title>"));
  assert.ok(page.includes('<div class="brand">FORJA'));
  assert.ok(page.includes("HOMBRE DEL PROCESO"));
});

test("the dashboard has separate discovery and preorder links with FORJA attribution", () => {
  assert.ok(page.includes("book-subtitle"));
  assert.ok(page.includes("book-bridge-actions"));
  assert.ok(page.includes('data-book-cta="discover"'));
  assert.ok(page.includes('data-book-cta="preorder"'));
  assert.ok(page.includes("https://hombredelproceso.wordpress.com/"));
  assert.ok(page.includes("wix-site-host.com"));
  assert.ok(page.includes("utm_source=forja"));
  assert.ok(page.includes('rel="noopener noreferrer"'));
});

test("the personal avatar scene uses a responsive cinematic image presentation", () => {
  assert.ok(page.includes('id="personalAvatarModel" class="personal-avatar-model"'));
  assert.ok(page.includes("radial-gradient(ellipse at 50% 27%"));
  assert.ok(page.includes("drop-shadow(0 20px 24px"));
  assert.ok(page.includes("height:clamp(350px,48vw,460px)"));
  assert.ok(page.includes("prefers-reduced-motion:reduce"));
  assert.ok(page.includes('model.addEventListener("error"'));
  assert.ok(page.includes("avatarRenderHint"));
});

test("avatar PNG assets are cached by the Worker for durable repeat loads", () => {
  assert.ok(source.includes("CREATE TABLE IF NOT EXISTS forja_avatar_assets"));
  assert.ok(source.includes("CREATE TABLE IF NOT EXISTS forja_avatar_chunks"));
  assert.ok(source.includes('"content-type":"image/png"'));
  assert.ok(source.includes('"cache-control":"public, max-age=31536000, immutable"'));
});
