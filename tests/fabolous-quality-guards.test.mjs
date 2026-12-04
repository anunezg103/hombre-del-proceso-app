import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const marker = 'const PAGE = "';
const start = source.indexOf(marker) + marker.length - 1;
assert.ok(start >= marker.length - 1, "The Worker must define PAGE");
let end = start + 1;
let escaped = false;
for (; end < source.length; end++) {
  const char = source[end];
  if (escaped) escaped = false;
  else if (char.charCodeAt(0) === 92) escaped = true;
  else if (char === '"') break;
}
const page = JSON.parse(source.slice(start, end + 1));

test("HTML document keeps all style blocks inside the document head", () => {
  assert.match(page, /<head>[\s\S]*<style>[\s\S]*<\/style><\/head>/);
  assert.doesNotMatch(page, /<\/html>\s*<style>/);
});

test("Five mobile destinations fit the bottom navigation", () => {
  assert.ok(page.includes('id="bottom"'));
  assert.ok(page.includes("grid-template-columns:repeat(5,minmax(0,1fr))!important"));
  assert.ok(page.includes("overflow-wrap:anywhere"));
  assert.ok(page.includes("min-height:54px"));
});

test("Secondary tools remain reachable from More", () => {
  assert.ok(page.includes('id="view-more"'));
  for (const destination of ["recovery", "routines", "challenges", "reminders"]) {
    assert.ok(page.includes('data-goto="' + destination + '"'), "Missing " + destination);
  }
});

test("Personal avatar uses a constrained set of gender and life-stage models", () => {
  assert.ok(source.includes('/^\\/assets\\/avatar\\/(male|female)_(child|teen|adult|athletic)\\.glb$/'));
  assert.ok(source.includes('saved.presentation+"_"+lifeStage'));
  assert.ok(source.includes('lifeStage=total<3?"child":total<9?"teen":total<30?"adult":fitness>=8?"athletic":"adult"'));
  assert.ok(source.includes('El modelo de avatar no está disponible.'));
});

test("Book bridge exposes discovery and preorder actions with campaign tracking", () => {
  assert.ok(page.includes('data-book-cta="discover"'));
  assert.ok(page.includes('data-book-cta="preorder"'));
  assert.ok(page.includes("utm_source=fabolous"));
});
