import assert from "node:assert/strict";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, basename } from "node:path";

const dir = process.argv[2] ?? "out";
const expected = [
  "male_child.glb", "male_teen.glb", "male_adult.glb", "male_athletic.glb",
  "female_child.glb", "female_teen.glb", "female_adult.glb", "female_athletic.glb",
];
const files = readdirSync(dir).filter((name) => name.endsWith(".glb"));
assert.deepEqual([...files].sort(), [...expected].sort(), "The avatar build must produce exactly eight stage/presentation models");

const manifest = {
  generator: "Ara 3D Gen / MakeHuman CC0 assets",
  identitySeed: 174,
  detail: "high",
  models: [],
};

for (const name of expected) {
  const path = join(dir, name);
  const data = readFileSync(path);
  assert.ok(data.length > 0 && data.length <= 24 * 1024 * 1024, `${name}: GLB size must be 1–24 MB (got ${(data.length / 1024 / 1024).toFixed(2)} MB)`);
  assert.equal(data.readUInt32LE(0), 0x46546c67, `${name}: invalid GLB magic`);
  assert.equal(data.readUInt32LE(4), 2, `${name}: GLB version must be 2`);
  assert.equal(data.readUInt32LE(8), data.length, `${name}: GLB length header mismatch`);
  const jsonLength = data.readUInt32LE(12);
  const jsonType = data.readUInt32LE(16);
  assert.equal(jsonType, 0x4e4f534a, `${name}: missing JSON chunk`);
  const gltf = JSON.parse(data.subarray(20, 20 + jsonLength).toString("utf8").replace(/\0+$/g, "").trim());
  assert.equal(gltf.asset?.version, "2.0", `${name}: invalid glTF asset version`);
  assert.ok(gltf.scenes?.length, `${name}: missing scene`);
  assert.ok(gltf.nodes?.length, `${name}: missing nodes`);
  assert.ok(gltf.meshes?.length, `${name}: missing mesh`);
  assert.ok(gltf.materials?.length, `${name}: missing materials`);
  assert.ok(gltf.skins?.length, `${name}: expected a rigged/skinned avatar`);
  assert.equal(gltf.animations?.length, 1, `${name}: expected one lightweight idle animation`);
  assert.match(gltf.animations[0].name, /idle/i, `${name}: expected an Idle animation clip`);
  const triangles = (gltf.meshes ?? []).reduce((sum, mesh) => sum + (mesh.primitives ?? []).reduce((subtotal, primitive) => {
    const accessor = gltf.accessors?.[primitive.indices];
    return subtotal + (accessor?.count ? Math.floor(accessor.count / 3) : 0);
  }, 0), 0);
  assert.ok(triangles > 1000 && triangles <= 130000, `${name}: unexpected triangle count (expected 1,000–130,000) ${triangles}`);
  manifest.models.push({
    file: basename(path),
    bytes: data.length,
    megabytes: +(data.length / 1024 / 1024).toFixed(2),
    triangles,
    nodes: gltf.nodes.length,
    meshes: gltf.meshes.length,
    materials: gltf.materials.length,
    skins: gltf.skins.length,
    animations: gltf.animations?.length ?? 0,
    morphTargetCount: (gltf.meshes ?? []).reduce((n, m) => n + (m.primitives?.[0]?.targets?.length ?? 0), 0),
  });
}
writeFileSync(join(dir, "avatar-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(JSON.stringify(manifest, null, 2));
