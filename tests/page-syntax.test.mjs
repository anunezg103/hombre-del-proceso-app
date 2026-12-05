import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { createEnv, loadWorker } from "./helpers/local.mjs";

test("todos los scripts de la página servida compilan", async () => {
  const worker = await loadWorker();
  const page = await (await worker.fetch(new Request("https://app.test/"), createEnv().env)).text();
  let checked = 0;
  for (const m of page.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (m[1].includes("module") || !m[2].trim()) continue;
    assert.doesNotThrow(() => new vm.Script(m[2]));
    checked++;
  }
  assert.ok(checked >= 2);
});
