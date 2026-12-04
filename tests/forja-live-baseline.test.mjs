import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const marker = "const PAGE = ";
const start = source.indexOf(marker) + marker.length;
assert.ok(start >= marker.length, "Worker must expose its embedded FORJA page");
let end = start + 1;
let escaped = false;
for (; end < source.length; end++) {
  const char = source[end];
  if (escaped) escaped = false;
  else if (char.charCodeAt(0) === 92) escaped = true;
  else if (char === '"') break;
}
const page = JSON.parse(source.slice(start, end + 1));

test("deployed application identity is FORJA, separate from the source book", () => {
  assert.ok(page.includes("<title>FORJA | Tu proceso, tu construcción</title>"));
  assert.ok(page.includes('<div class="brand">FORJA'));
  assert.ok(page.includes("HOMBRE DEL PROCESO"));
});

test("mobile navigation exposes four destinations with matching grid columns", () => {
  const navStart = page.indexOf('<nav class="bottom hidden" id="bottom"');
  assert.ok(navStart >= 0, "Bottom navigation exists");
  const navEnd = page.indexOf("</nav>", navStart);
  const nav = page.slice(navStart, navEnd + 6);
  const destinations = [...nav.matchAll(/data-view="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(destinations, ["today", "habits", "goals", "journal"]);
  assert.ok(page.includes(".bottom{grid-template-columns:repeat(4,minmax(0,1fr))!important}"));
});

test("reminder rendering tolerates the optional unread badge being absent", () => {
  const renderStart = page.indexOf("async function renderReminders()");
  assert.ok(renderStart >= 0, "Reminder renderer exists");
  const renderer = page.slice(renderStart, renderStart + 1800);
  assert.ok(renderer.includes('if(!box||!inbox)return'));
  assert.ok(renderer.includes('const reminderBadge=$("reminderBadge");if(reminderBadge)reminderBadge.textContent'));
  const ids = new Set([...page.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
  const refs = [...page.matchAll(/\$\("([^"]+)"\)/g)].map(match => match[1]);
  const missing = [...new Set(refs.filter(id => !ids.has(id)))];
  assert.deepEqual(missing, ["reminderBadge"]);
});

test("avatar and core account security remain present in the live baseline", () => {
  assert.ok(page.includes("async function renderPersonalAvatar("));
  assert.ok(page.includes("personalAvatarModel"));
  assert.ok(source.includes("sameOrigin(req)"));
  assert.ok(source.includes("PBKDF2"));
  assert.ok(source.includes("HttpOnly"));
  assert.ok(source.includes("SameSite=Strict"));
});
