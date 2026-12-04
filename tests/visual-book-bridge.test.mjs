import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const pageStart = source.indexOf("const PAGE = ");
assert.ok(pageStart >= 0, "Worker must expose its embedded application page");
const quoteStart = pageStart + "const PAGE = ".length;
let quoteEnd = quoteStart + 1, escaped = false;
for (; quoteEnd < source.length; quoteEnd++) {
  const ch = source[quoteEnd];
  if (escaped) escaped = false;
  else if (ch === "\\") escaped = true;
  else if (ch === '"') break;
}
const page = JSON.parse(source.slice(quoteStart, quoteEnd + 1));

test("FABOLOUS is the application brand and the book remains a distinct product", () => {
  assert.match(page, /<title>FABOLOUS \| Tu proceso, tu construcción<\/title>/);
  assert.match(page, /<div class="brand">FABOLOUS/);
  assert.match(page, /HOMBRE DEL PROCESO/);
  assert.match(source, /name:"FABOLOUS · Evolución personal",short_name:"FABOLOUS"/);
});

test("the dashboard contains a clear, non-invasive book discovery bridge", () => {
  assert.match(page, /class="card book-bridge"/);
  assert.match(page, /El hombre que construyes cuando nadie te ve\./);
  assert.match(page, /El libro comparte el recorrido y las reflexiones que inspiran este proyecto/);
  assert.match(page, /href="https:\/\/hombredelproceso\.wordpress\.com\//);
  assert.match(page, /rel="noopener noreferrer"/);
  assert.match(page, /data-book-cta="discover"/);
  assert.match(page, /data-book-cta="preorder"/);
  assert.match(page, /headless-hhzkxfdqgoh-anunezg103-140a\.wix-site-host\.com/);
  assert.match(page, /book-bridge-actions/);
  assert.match(page, /utm_source=fabolous&amp;utm_medium=app&amp;utm_campaign=book_bridge|utm_source=fabolous&utm_medium=app&utm_campaign=book_bridge/);
});

test("avatar scene uses cinematic lighting, depth, responsive sizing and accessible reduced motion", () => {
  assert.match(page, /radial-gradient\(ellipse at 50% 27%/);
  assert.match(page, /drop-shadow\(0 20px 24px/);
  assert.match(page, /height:clamp\(350px,48vw,460px\)/);
  assert.match(page, /\.personal-avatar-scene:after/);
  assert.match(page, /prefers-reduced-motion:reduce/);
  assert.match(page, /model\.addEventListener\("error"/);
  assert.match(page, /avatarRenderHint/);
  assert.ok(page.includes(".personal-avatar-model{animation:none!important}"));
});

test("the asset generator requests high-detail avatars and validates mobile-safe limits", async () => {
  const workflow = await readFile(new URL("../.github/workflows/avatar-model-pipeline.yml", import.meta.url), "utf8");
  const validator = await readFile(new URL("../scripts/check-avatar-glb.mjs", import.meta.url), "utf8");
  assert.match(workflow, /detail: "high"/);
  assert.match(workflow, /--detail high/);
  assert.match(validator, /detail: "high"/);
  assert.match(validator, /130000/);
  assert.match(page, /d\.modelKey\+"\.glb\?v=highdetail-20261204"/);
  assert.ok(source.includes('fabolous-avatar-models-v3/"+assetName+"?v=highdetail-20261204'));
  assert.match(validator, /24 \* 1024 \* 1024/);
});
