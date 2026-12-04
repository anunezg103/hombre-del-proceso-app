import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../worker.js", import.meta.url), "utf8");
const start = worker.indexOf('if((p==="/api/forgot-password"||p==="/api/reset-password")&&m==="POST"){');
const end = worker.indexOf(' if(p==="/api/register"&&m==="POST"){', start);
assert.notEqual(start, -1, "public password-reset routes must exist");
assert.ok(end > start, "password-reset routes must precede registration and authentication");
const routes = worker.slice(start, end);

test("reset tokens are cryptographically random and only their hashes are stored", () => {
  assert.match(routes, /crypto\.getRandomValues\(new Uint8Array\(32\)\)/);
  assert.match(routes, /tokenHash=await sha\(raw\)/);
  assert.match(routes, /token_hash TEXT NOT NULL UNIQUE/);
});

test("reset tokens expire after 15 minutes and are single-use", () => {
  assert.match(routes, /15\*60\*1000/);
  assert.match(routes, /DELETE FROM password_reset_tokens WHERE expires_at<=\?/);
  assert.match(routes, /t\.expires_at>\?/);
  assert.match(routes, /DELETE FROM password_reset_tokens WHERE token_hash=\?/);
});

test("password reset updates the password and revokes active sessions", () => {
  assert.match(routes, /env\.DB\.batch\(\[/);
  assert.match(routes, /UPDATE users SET password_hash=\?/);
  assert.match(routes, /DELETE FROM sessions WHERE user_id=/);
});

test("forgot-password does not reveal whether an account exists", () => {
  assert.match(routes, /const generic=\{ok:true,message:/);
  assert.match(routes, /if\(!user\)return json\(generic\)/);
  assert.match(routes, /if\(!\/\^\[\^\\s@\]\+@/);
});

test("email delivery is disabled safely until Mailjet secrets and sender are configured", () => {
  assert.match(routes, /env\.MAILJET_API_KEY/);
  assert.match(routes, /env\.MAILJET_SECRET_KEY/);
  assert.match(routes, /env\.MAILJET_SENDER_EMAIL/);
  assert.match(routes, /https:\/\/api\.mailjet\.com\/v3\.1\/send/);
  assert.match(routes, /pendiente de configuración/);
});

test("login page exposes email recovery and a reset-link form", () => {
  assert.match(worker, /showEmailRecovery/);
  assert.match(worker, /emailRecoveryPanel/);
  assert.match(worker, /requestReset/);
  assert.match(worker, /submitEmailReset/);
  assert.match(worker, /searchParams\.get\(\\"reset\\"\)/);
});

test("reset token is removed from the URL and referrers are suppressed", () => {
  assert.match(worker, /emailResetToken=new URL\(location\.href\)\.searchParams\.get/);
  assert.match(worker, /history\.replaceState\(\{\},\\"\\",location\.pathname\)/);
  assert.ok(worker.includes('"referrer-policy":"no-referrer"'));
  assert.ok(worker.includes('name=\\\"referrer\\\" content=\\\"no-referrer\\\"'));
});

test("account deletion removes reset tokens and exports do not expose them", () => {
  const deleteStart = worker.indexOf('if(p==="/api/account"&&m==="DELETE")');
  const exportStart = worker.indexOf('if(p==="/api/export"&&m==="GET")');
  assert.ok(worker.slice(deleteStart, exportStart).includes('"password_reset_tokens"'));
  assert.ok(!worker.slice(exportStart, worker.indexOf('if(p==="/api/me"')).includes('"password_reset_tokens"'));
});

test("reset route is protected by same-origin checks and request-size limits", () => {
  const routeIndex = worker.indexOf('if((p==="/api/forgot-password"');
  const guardIndex = worker.lastIndexOf("if(!sameOrigin(req))", routeIndex);
  const sizeIndex = worker.lastIndexOf("bodyLength", routeIndex);
  assert.ok(guardIndex >= 0 && guardIndex < routeIndex);
  assert.ok(sizeIndex >= 0 && sizeIndex < routeIndex);
});
