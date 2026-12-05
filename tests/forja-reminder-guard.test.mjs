import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const marker = "const PAGE = ";
const start = source.indexOf(marker) + marker.length;
let end = start + 1, escaped = false;
for (; end < source.length; end++) {
  const char = source[end];
  if (escaped) escaped = false;
  else if (char === "\\") escaped = true;
  else if (char === '"') break;
}
const page = JSON.parse(source.slice(start, end + 1));

test("optional reminder badge cannot interrupt reminder rendering", () => {
  const start = page.indexOf("async function renderReminders()");
  assert.ok(start >= 0);
  const renderer = page.slice(start, start + 1800);
  assert.ok(renderer.includes('if(!box||!inbox){console.warn'));
  assert.ok(renderer.includes('const reminderBadge=$("reminderBadge");if(reminderBadge)reminderBadge.textContent'));
  const ids = new Set([...page.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
  assert.equal(ids.has("reminderBadge"), false);
});

test("reminder list and inbox containers remain present", () => {
  assert.ok(page.includes('id="reminderList"'));
  assert.ok(page.includes('id="notificationList"'));
});
