import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const pageMatch = source.match(/^const PAGE = ("(?:\\.|[^"\\])*");/s);
assert.ok(pageMatch, "Worker must expose its embedded page");
const page = JSON.parse(pageMatch[1]);

test("focus timer uses an absolute deadline instead of decrementing throttled intervals", () => {
  assert.match(page, /deadlineAt=Date\.now\(\)\+left\*1000/);
  assert.match(page, /Math\.max\(0,Math\.ceil\(\(deadlineAt-Date\.now\(\)\)\/1000\)\)/);
  assert.match(page, /timer=setInterval\(tickFocusTimer,250\)/);
  assert.doesNotMatch(page, /timer=setInterval\(\(\)=>\{left--/);
});

test("focus timer reconciles elapsed time when the app returns to the foreground", () => {
  assert.match(page, /visibilitychange.{0,160}tickFocusTimer\(\)/);
  assert.match(page, /function stopTimer\(\)[^}]*deadlineAt=0/);
});
