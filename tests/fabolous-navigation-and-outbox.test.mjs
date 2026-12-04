import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const pageMatch = source.match(/^const PAGE = ("(?:\\\\.|[^"\\\\])*");/s);
assert.ok(pageMatch, "The Worker must expose a parseable PAGE string");
const page = JSON.parse(pageMatch[1]);

test("FABOLOUS primary navigation has five clear destinations", () => {
  const nav = page.match(/<nav class="bottom hidden" id="bottom"[\\s\\S]*?<\\/nav>/);
  assert.ok(nav, "Mobile navigation exists");
  const destinations = [...nav[0].matchAll(/data-view="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(destinations, ["today", "habits", "journal", "goals", "more"]);
});

test("Secondary tools remain accessible from the More destination", () => {
  assert.match(page, /id="view-more"/);
  for (const destination of ["recovery", "routines", "challenges", "reminders"]) {
    assert.match(page, new RegExp('data-goto="' + destination + '"'));
  }
});

test("Mobile navigation uses five equal-width touch targets", () => {
  assert.match(page, /grid-template-columns:repeat\\(5,minmax\\(0,1fr\\)\\)!important/);
  assert.match(page, /min-height:50px/);
});

test("Scheduled follow-up notifications enter the reminder outbox", () => {
  const start = source.indexOf("async scheduled(controller,env,ctx)");
  assert.ok(start >= 0, "Scheduled handler exists");
  const scheduled = source.slice(start, start + 9500);
  assert.match(scheduled, /INSERT INTO reminders\\(id,user_id,title,message,category,scheduled_at,status\\)/);
  assert.match(scheduled, /await processPushDeliveries\\(env,nowIso\\)/);
  assert.doesNotMatch(scheduled, /dispatchPush\\(/);
});
