import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const pageMatch = source.match(/^const PAGE = ("(?:\\\\.|[^"\\\\])*");/s);
assert.ok(pageMatch, "Worker must expose its embedded FORJA page");
const page = JSON.parse(pageMatch[1]);

test("deployed application identity is FORJA, separate from the source book", () => {
  assert.match(page, /<title>FORJA \\| Tu proceso, tu construcción<\\/title>/);
  assert.match(page, /<div class="brand">FORJA/);
  assert.match(page, /HOMBRE DEL PROCESO/);
});

test("mobile navigation exposes four destinations with matching grid columns", () => {
  const start = page.indexOf('<nav class="bottom hidden" id="bottom"');
  assert.ok(start >= 0, "Bottom navigation exists");
  const end = page.indexOf("</nav>", start);
  const nav = page.slice(start, end + 6);
  const destinations = [...nav.matchAll(/data-view="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(destinations, ["today", "habits", "goals", "journal"]);
  assert.ok(page.includes(".bottom{grid-template-columns:repeat(4,minmax(0,1fr))!important}"));
});

test("reminder rendering tolerates the optional unread badge being absent", () => {
  const start = source.indexOf("async function renderReminders()");
  assert.ok(start >= 0, "Reminder renderer exists");
  const renderer = source.slice(start, start + 1800);
  assert.match(renderer, /if\(!box\|\|!inbox\)return/);
  assert.match(renderer, /const reminderBadge=\$\(\\?"reminderBadge\\?"\);if\(reminderBadge\)reminderBadge\.textContent/);
  const ids = new Set([...page.matchAll(/\\bid=["']([^"']+)["']/g)].map(match => match[1]));
  const refs = [...page.matchAll(/\$\(["']([^"']+)["']\)/g)].map(match => match[1]);
  const missing = [...new Set(refs.filter(id => !ids.has(id)))];
  assert.deepEqual(missing, ["reminderBadge"]);
});

test("avatar and core account security remain present in the live baseline", () => {
  assert.match(source, /async function renderPersonalAvatar\(/);
  assert.match(source, /personalAvatarModel/);
  assert.match(source, /sameOrigin\(req\)/);
  assert.match(source, /PBKDF2/);
  assert.match(source, /HttpOnly/);
  assert.match(source, /SameSite=Strict/);
});
