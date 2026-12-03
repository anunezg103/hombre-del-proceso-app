import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const worker=readFileSync(new URL("../worker.js",import.meta.url),"utf8");
const start=worker.indexOf('if((p==="/api/forgot-password"||p==="/api/reset-password")&&m==="POST"){');
const end=worker.indexOf(' if(p==="/api/register"&&m==="POST"){',start);
assert.notEqual(start,-1,"password reset endpoints must exist");
assert.notEqual(end,-1,"password reset routes must be before registration");
const routes=worker.slice(start,end);
test("reset uses cryptographically random bearer tokens and stores only SHA-256 hashes",()=>{assert.match(routes,/crypto\.getRandomValues\(new Uint8Array\(32\)\)/);assert.match(routes,/tokenHash=await sha\(raw\)/);assert.match(routes,/token_hash TEXT NOT NULL UNIQUE/);});
test("reset tokens expire after 15 minutes and are single use",()=>{assert.match(routes,/15\*60\*1000/);assert.match(routes,/t\.expires_at>\?/);assert.match(routes,/DELETE FROM password_reset_tokens WHERE user_id=\?/);});
test("reset updates password and invalidates all sessions",()=>{assert.match(routes,/env\.DB\.batch\(\[/);assert.match(routes,/UPDATE users SET password_hash=\? WHERE id=\(SELECT t\.user_id FROM password_reset_tokens/);assert.match(routes,/DELETE FROM sessions WHERE user_id=\(SELECT user_id FROM password_reset_tokens/);});
test("forgot-password response does not disclose whether account exists",()=>{assert.match(routes,/const generic=\{ok:true,message:/);assert.match(routes,/if\(!user\)return json\(generic\)/);});
test("email delivery requires server-side Mailjet credentials and verified sender",()=>{assert.match(routes,/env\.MAILJET_API_KEY/);assert.match(routes,/env\.MAILJET_SECRET_KEY/);assert.match(routes,/env\.MAILJET_SENDER_EMAIL/);assert.match(routes,/https:\/\/api\.mailjet\.com\/v3\.1\/send/);assert.match(routes,/"authorization":"Basic "\+btoa\(/);});
test("login UI provides a visible recovery action and reset-link landing form",()=>{assert.match(worker,/¿Olvidaste tu contraseña\? Recuperar acceso/);assert.match(worker,/id=\\?"requestReset/);assert.match(worker,/searchParams\.get\(\\?"reset/);});

test("expired or disabled-account reset tokens cannot invalidate active sessions",()=>{assert.match(routes,/DELETE FROM sessions WHERE user_id=\(SELECT t\.user_id FROM password_reset_tokens t JOIN users u ON u\.id=t\.user_id WHERE t\.token_hash=\? AND t\.expires_at>\? AND u\.status='active'\)/);});
test("reset token is removed from the address bar immediately after capture",()=>{assert.match(worker,/let resetToken=new URL\(location\.href\)[\s\S]*?history\.replaceState/);});
