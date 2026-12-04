import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const marker = 'const PAGE = "';
const pageStart = source.indexOf(marker) + marker.length - 1;
assert.ok(pageStart >= marker.length - 1, "The Worker must define PAGE");
let pageEnd = pageStart + 1;
let escaped = false;
for (; pageEnd < source.length; pageEnd++) {
  const char = source[pageEnd];
  if (escaped) escaped = false;
  else if (char.charCodeAt(0) === 92) escaped = true;
  else if (char === '"') break;
}
const page = JSON.parse(source.slice(pageStart, pageEnd + 1));

test("FABOLOUS primary navigation has five clear destinations", () => {
  const navStart = page.indexOf('<nav class="bottom hidden" id="bottom"');
  assert.ok(navStart >= 0, "Mobile navigation exists");
  const navEnd = page.indexOf("</nav>", navStart);
  const nav = page.slice(navStart, navEnd + 6);
  const destinations = [...nav.matchAll(/data-view="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(destinations, ["today", "habits", "journal", "goals", "more"]);
});

test("Secondary tools remain accessible from the More destination", () => {
  assert.ok(page.includes('id="view-more"'));
  for (const destination of ["recovery", "routines", "challenges", "reminders"]) {
    assert.ok(page.includes('data-goto="' + destination + '"'), "Missing " + destination);
  }
});

test("Mobile navigation uses five equal-width touch targets", () => {
  assert.ok(page.includes("grid-template-columns:repeat(5,minmax(0,1fr))!important"));
  assert.ok(page.includes("min-height:50px"));
});

test("Scheduled follow-up notifications enter the reminder outbox", () => {
  const start = source.indexOf("async scheduled(controller,env,ctx)");
  assert.ok(start >= 0, "Scheduled handler exists");
  const scheduled = source.slice(start, start + 9500);
  assert.ok(scheduled.includes("INSERT INTO reminders(id,user_id,title,message,category,scheduled_at,status)"));
  assert.ok(scheduled.includes("await processPushDeliveries(env,nowIso)"));
  assert.ok(!scheduled.includes("dispatchPush("), "Scheduled notifications must not bypass the outbox");
});
