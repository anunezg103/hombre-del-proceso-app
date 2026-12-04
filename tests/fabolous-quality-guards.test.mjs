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

test("HTML document keeps styles inside the document head", () => {
  assert.match(page, /<head>[\s\S]*<style>[\s\S]*<\/style><\/head>/);
  assert.doesNotMatch(page, /<\/html>\s*<style>/);
});

test("FORJA mobile navigation has four equal-width destinations", () => {
  const navStart = page.indexOf('<nav class="bottom hidden" id="bottom"');
  assert.ok(navStart >= 0);
  const navEnd = page.indexOf("</nav>", navStart);
  const nav = page.slice(navStart, navEnd + 6);
  const destinations = [...nav.matchAll(/data-view="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(destinations, ["today", "habits", "goals", "journal"]);
  assert.ok(page.includes("grid-template-columns:repeat(4,minmax(0,1fr))!important"));
  assert.ok(page.includes("overflow-wrap:anywhere"));
  assert.ok(page.includes("min-height:54px"));
});

test("Secondary tools remain available through in-app shortcuts", () => {
  for (const destination of ["recovery", "routines", "challenges", "reminders"]) {
    assert.ok(page.includes('data-goto="' + destination + '"'), "Missing " + destination);
    assert.ok(page.includes('id="view-' + destination + '"'), "Missing view " + destination);
  }
});

test("Avatar assets are cached sequentially for the selected presentation only", () => {
  assert.ok(source.includes("forja_avatar_assets"));
  assert.match(page, /function warmForjaAvatarAssets\(presentation\)/);
  assert.match(page, /warmForjaAvatarAssets\(d\.presentation\)/);
  assert.match(page, /const keys=\["child","teen","adult","athletic"\]\.map\(stage=>presentation\+"_"\+stage\)/);
  assert.match(page, /const loadNext=\(attempt=0\)=>/);
  assert.doesNotMatch(page, /warmForjaAvatarAssets\(\);/);
  assert.ok(page.includes('/assets/forja-avatar/'));
});

test("The book bridge separates FORJA from HOMBRE DEL PROCESO", () => {
  assert.ok(page.includes("book-subtitle"));
  assert.ok(page.includes("book-bridge-actions"));
  assert.ok(page.includes('data-book-cta="discover"'));
  assert.ok(page.includes('data-book-cta="preorder"'));
  assert.ok(page.includes("utm_source=forja"));
  assert.ok(page.includes("HOMBRE DEL PROCESO"));
});


test("Feedback helper tolerates optional or missing DOM targets", () => {
  assert.match(source, /function msg\\(id,s\\)\\{const el=\\$\\(id\\);if\\(!el\\)\\{console\\.warn/);
  assert.match(source, /el\\.textContent=String\\(s\\?\\?""\\)/);
});

test("Reminder renderer validates containers and normalizes API collections", () => {
  const start = source.indexOf("async function renderReminders()");
  const end = source.indexOf("\\nfunction go(", start);
  assert.ok(start >= 0 && end > start, "Reminder renderer must exist");
  const renderer = source.slice(start, end);
  assert.match(renderer, /if\\(!box\\|\\|!inbox\\)\\{console\\.warn/);
  assert.match(renderer, /Array\\.isArray\\(r\\?\\.reminders\\)/);
  assert.match(renderer, /Array\\.isArray\\(n\\?\\.notifications\\)/);
  assert.ok(renderer.includes("for(const x of notifications)"));
});
