// D1 mínimo sobre node:sqlite para ejecutar el Worker de verdad en pruebas locales.
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = new URL("../../", import.meta.url);

export function createEnv() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("tests/helpers/schema.sql", root), "utf8"));
  for (const f of readdirSync(new URL("migrations/", root)).sort()) {
    db.exec(readFileSync(new URL("migrations/" + f, root), "utf8"));
  }
  const stats = { queries: 0 };
  const prepare = (sql) => {
    let args = [];
    const exec = (kind) => {
      stats.queries++;
      const s = db.prepare(sql);
      if (kind === "first") return s.get(...args) ?? null;
      if (kind === "all") return { results: s.all(...args) };
      if (/^\s*(SELECT|WITH)/i.test(sql)) return { results: s.all(...args), meta: { changes: 0 } };
      const r = s.run(...args);
      return { results: [], meta: { changes: Number(r.changes) } };
    };
    const q = {
      bind: (...a) => ((args = a), q),
      first: async () => exec("first"),
      all: async () => exec("all"),
      run: async () => exec("run"),
      _run: () => exec("run"),
    };
    return q;
  };
  const batch = async (list) => {
    db.exec("BEGIN");
    try { const out = list.map((q) => q._run()); db.exec("COMMIT"); return out; }
    catch (e) { db.exec("ROLLBACK"); throw e; }
  };
  return { env: { DB: { prepare, batch } }, db, stats };
}

export async function loadWorker() {
  const dir = mkdtempSync(join(tmpdir(), "worker-"));
  const file = join(dir, "worker.mjs");
  writeFileSync(file, readFileSync(new URL("worker.js", root)));
  return (await import(pathToFileURL(file))).default;
}

export function client(worker, env, ip = "10.0.0.1") {
  let cookie = "";
  return async (path, { method = "GET", body, headers = {} } = {}) => {
    const res = await worker.fetch(new Request("http://localhost" + path, {
      method,
      headers: { "content-type": "application/json", "CF-Connecting-IP": ip, ...(cookie ? { Cookie: cookie } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
    }), env);
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    const type = res.headers.get("content-type") || "";
    return { status: res.status, data: type.includes("json") ? await res.json() : await res.text() };
  };
}

export async function scheduled(worker, env) {
  const waits = [];
  await worker.scheduled({}, env, { waitUntil: (p) => waits.push(p) });
  await Promise.all(waits);
}
