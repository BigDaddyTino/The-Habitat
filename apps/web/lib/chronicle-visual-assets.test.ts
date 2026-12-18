import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import sharp from "sharp";
import { chronicleKindColor, chronicleReplayKinds } from "./chronicle-replay";

const webRoot = process.cwd();

async function imageInfo(filename: string) {
  const meta = await sharp(resolve(webRoot, `public/images/chronicle/${filename}`)).metadata();
  assert.equal(meta.format, "webp", `${filename} must be a WebP`);
  return { width: meta.width, height: meta.height, hasAlpha: Boolean(meta.hasAlpha) };
}

test("Chronicle cinematic artwork keeps its authored resolution and transparent overlays", async () => {
  const [hero, projector, recap, reliquary] = await Promise.all([
    imageInfo("chronicle-theater-hero.webp"),
    imageInfo("chronicle-projector.webp"),
    imageInfo("chronicle-recap-card.webp"),
    imageInfo("chronicle-member-reliquary.webp"),
  ]);
  assert.deepEqual(hero, { width: 1828, height: 860, hasAlpha: false });
  assert.deepEqual(projector, { width: 1202, height: 1309, hasAlpha: true });
  assert.deepEqual(recap, { width: 1672, height: 941, hasAlpha: false });
  assert.deepEqual(reliquary, { width: 1254, height: 1254, hasAlpha: true });
});

test("Chronicle artwork stays wired to motion-safe UI and local recap export", async () => {
  const [page, replay, styles] = await Promise.all([
    readFile(resolve(webRoot, "app/chronicle/page.tsx"), "utf8"),
    readFile(resolve(webRoot, "components/chronicle-replay.tsx"), "utf8"),
    readFile(resolve(webRoot, "app/chronicle-replay.css"), "utf8"),
  ]);
  assert.match(page, /chronicle-projector\.webp/);
  assert.match(styles, /chronicle-theater-hero\.webp/);
  assert.match(styles, /chronicle-recap-card\.webp/);
  assert.match(styles, /chronicle-member-reliquary\.webp/);
  assert.match(styles, /prefers-reduced-motion:reduce/);
  assert.match(replay, /canvas\.toBlob\(resolve, "image\/png"\)/);
  assert.match(replay, /No Chronicle data is sent to a third party/);
});

test("the exported recap palette matches the on-screen scene palette for every kind", async () => {
  const styles = await readFile(resolve(webRoot, "app/chronicle-replay.css"), "utf8");
  for (const kind of chronicleReplayKinds) {
    const scene = new RegExp(`\\.replay-screen\\.kind-${kind}[^{]*\\{--scene:(#[0-9a-f]{6})\\}`).exec(styles);
    assert.ok(scene, `kind-${kind} needs a --scene colour in chronicle-replay.css`);
    assert.equal(chronicleKindColor(kind), scene[1], `kind-${kind} must render the same colour on screen and on the recap card`);
  }
});
