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

test("FORJA restores an existing authenticated session on startup", () => {
  assert.ok(page.includes('api("/me").then(()=>load()).catch(()=>{});'));
});

test("a confirmed session remains visible if a dashboard module fails", () => {
  assert.ok(page.includes('const me=await api("/me");show(true);'));
  assert.ok(page.includes('if(stage==="validar la sesión"){try{show(false)}catch{}}else{try{show(true)}catch{}}'));
});

test("session API requests keep same-origin cookies", () => {
  assert.ok(page.includes('credentials:"same-origin"'));
});

// Regression coverage for the session bootstrap and dashboard error boundary.

test("session diagnostics expose only cookie and validity booleans", () => {
  assert.ok(source.includes('if(p==="/api/session-diagnostic"&&m==="GET")'));
  assert.ok(source.includes('return json({cookie_present:!!t,session_valid:!!sessionUser})'));
  assert.ok(!source.includes('return json({token:t'));
});

test("login flow reports whether the browser sent a valid session cookie", () => {
  assert.ok(page.includes('api("/session-diagnostic")'));
  assert.ok(page.includes("El navegador no envió la cookie de sesión."));
  assert.ok(page.includes("La cookie llegó, pero no existe una sesión válida en el servidor."));
});

test("session diagnostics are reachable before authentication middleware", () => {
  const diagnosticRoute = source.indexOf('if(p==="/api/session-diagnostic"&&m==="GET")');
  const authenticationGuard = source.indexOf('const user=await current(req,env);if(!user)return json({error:"Inicia sesión para continuar."},401);');
  assert.ok(diagnosticRoute >= 0);
  assert.ok(authenticationGuard >= 0);
  assert.ok(diagnosticRoute < authenticationGuard);
});
