import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../worker.js", import.meta.url), "utf8");

test("password recovery is independent of paid email providers", () => {
  assert.match(worker, /if\(p===\"\/api\/account-recovery\"&&m===\"POST\"\)/);
  assert.match(worker, /if\(p===\"\/api\/recovery-code\"&&m===\"POST\"\)/);
  assert.doesNotMatch(worker, /MAILJET_API_KEY|BREVO_API_KEY|SENDGRID_API_KEY/);
});

test("recovery codes are cryptographically random and stored as hashes", () => {
  assert.match(worker, /b64\(crypto\.getRandomValues\(new Uint8Array\(24\)\)\)/);
  assert.match(worker, /code_hash/);
  assert.match(worker, /await sha\(code\)/);
});

test("recovery requires account email, a valid code, and a strong new password", () => {
  assert.match(worker, /const d=await read\(req\),email=String\(d\.email/);
  assert.match(worker, /pw\.length<10\|\|pw\.length>128/);
  assert.match(worker, /await sha\(code\)!==row\.code_hash/);
  assert.match(worker, /UPDATE users SET password_hash=\? WHERE id=\? AND EXISTS \(SELECT 1 FROM recovery_codes WHERE user_id=\? AND code_hash=\?\)/);
  assert.match(worker, /DELETE FROM recovery_codes WHERE user_id=\? AND code_hash=\?/);
});

test("successful recovery consumes the code and invalidates sessions", () => {
  assert.match(worker, /DELETE FROM recovery_codes WHERE user_id=\? AND code_hash=\?/);
  assert.match(worker, /DELETE FROM sessions WHERE user_id=\? AND EXISTS \(SELECT 1 FROM users WHERE id=\? AND password_hash=\?\)/);
});

test("new registrations must save the recovery code before continuing", () => {
  assert.match(worker, /if\(!login\)\{try\{const recovery=await api\(\\\"\/recovery-code/);
  assert.match(worker, /newRecoveryCodePanel/);
  assert.match(worker, /copyNewRecoveryCode/);
  assert.match(worker, /continueAfterRecovery/);
  assert.match(worker, /¿Olvidaste tu contraseña\? Recuperar con código/);
});

test("strategy-learning is non-blocking for the core recovery screen", () => {
  assert.match(worker, /api\\(\\\\\\\"\\/strategy-learning\\\\\\\"\\)\\.then/);
  assert.doesNotMatch(worker, /const learning=await api\\(\\\\\\\"\\/strategy-learning/);
  const routeStart = worker.indexOf('strategy-learning"&&m=');
  assert.ok(routeStart >= 0, "strategy-learning API route must exist");
});
