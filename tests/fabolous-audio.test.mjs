import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const pageMatch = source.match(/^const PAGE = ("(?:\\\\.|[^"\\\\])*");/s);
assert.ok(pageMatch, "Worker must expose its embedded page");
const page = JSON.parse(pageMatch[1]);

test("FABOLOUS exposes original interaction sound effects with a persistent mute control", () => {
  assert.match(page, /window\\.fabolousSfx/);
  assert.match(page, /fabolous_sfx/);
  assert.match(page, /sfxToggle/);
  assert.match(page, /AudioContext/);
});

test("mission completion plays a distinct success sound and evolution plays its own cue", () => {
  assert.match(page, /play\\(avatarBefore&&avatarAfter&&avatarBefore\\.lifeStage!==avatarAfter\\.lifeStage\\?"evolution":"mission"\\)/);
  assert.match(page, /tone\\(1046\\.5/);
});

test("click sounds are delegated and do not fire on disabled controls or the mute switch", () => {
  assert.match(page, /addEventListener\\("click",e=>\\{const target=e\\.target instanceof Element/);
  assert.match(page, /target\\.id==="sfxToggle"\\|\\|target\\.disabled/);
});
