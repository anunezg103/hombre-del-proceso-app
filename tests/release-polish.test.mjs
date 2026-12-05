import test from "node:test";
import assert from "node:assert/strict";
import { createEnv, loadWorker, client } from "./helpers/local.mjs";

const worker = await loadWorker();
const get = (path, env) => worker.fetch(new Request("http://localhost" + path), env);

test("los iconos PNG del manifiesto existen y son PNG válidos", async () => {
  const { env } = createEnv();
  const manifest = await (await get("/manifest.webmanifest", env)).json();
  const pngs = [...manifest.icons.filter((i) => i.type === "image/png").map((i) => i.src), "/badge-96.png"];
  assert.ok(pngs.length >= 3);
  for (const src of pngs) {
    const res = await get(src, env);
    assert.equal(res.status, 200, src);
    assert.deepEqual([...new Uint8Array(await res.arrayBuffer()).slice(0, 4)], [137, 80, 78, 71], src);
  }
});

test("un retrato vencido muestra la silueta de respaldo y no se guarda", async () => {
  const { env, db } = createEnv();
  const original = globalThis.fetch;
  try {
    for (const upstream of [async () => new Response("expired", { status: 401 }), async () => { throw new Error("red"); }]) {
      globalThis.fetch = upstream;
      const res = await get("/assets/forja-avatar/male_athletic.png", env);
      assert.equal(res.status, 200);
      assert.match(res.headers.get("content-type"), /svg/);
      assert.equal(res.headers.get("cache-control"), "no-store");
    }
    assert.equal(db.prepare("SELECT COUNT(*) n FROM forja_avatar_assets").get().n, 0);
  } finally { globalThis.fetch = original; }
});

test("la pantalla de carga solo la activa el botón de acceso", async () => {
  const { env } = createEnv();
  const page = await (await get("/", env)).text();
  assert.ok(page.includes("if(e.target.closest('#submit'))start()"));
  assert.ok(!page.includes("document.addEventListener('submit',start,true)"));
});
