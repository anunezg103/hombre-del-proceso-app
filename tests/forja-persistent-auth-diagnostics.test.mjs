import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const marker = "const PAGE = ";
const start = source.indexOf(marker) + marker.length;
assert.ok(start >= marker.length, "worker.js must define PAGE");
let end = start + 1, escaped = false;
for (; end < source.length; end++) {
  const char = source[end];
  if (escaped) escaped = false;
  else if (char === "\\") escaped = true;
  else if (char === '"') break;
}
const page = JSON.parse(source.slice(start, end + 1));

test("FORJA keeps a bounded auth trace across reloads in the current tab", () => {
  assert.ok(page.includes('const __hdpTraceKey="forja-auth-trace-v1"'));
  assert.ok(page.includes("sessionStorage.setItem(__hdpTraceKey"));
  assert.ok(page.includes("window.__hdpTraceLines.slice(-60)"));
});

test("auth trace records API paths and HTTP outcomes without request bodies", () => {
  assert.ok(page.includes('window.__hdpTrace("API "+m+" "+p+" · inicio")'));
  assert.ok(page.includes('window.__hdpTrace("API "+m+" "+p+" · HTTP "+r.status)'));
  assert.ok(page.includes('credentials:"same-origin"'));
  assert.ok(!page.includes("JSON.stringify(b),password"));
});

test("load and authentication failures expose the persistent diagnostic panel", () => {
  assert.ok(page.includes('window.__hdpTrace("FALLO DE CARGA · etapa="+stage'));
  assert.ok(page.includes("window.__hdpShowTrace();return false"));
  assert.ok(page.includes('window.__hdpTrace("ERROR DE AUTENTICACIÓN · "'));
  assert.ok(page.includes("window.__hdpShowTrace()}finally{b.disabled=false}"));
});

test("diagnostic capture does not record credentials, cookies, or tokens", () => {
  const traceBlock = page.slice(page.indexOf("window.__hdpTraceLines=[]"), page.indexOf("async function api("));
  assert.ok(!/password|authorization|cookie\s*=|token\s*=|requestBody/i.test(traceBlock));
});
