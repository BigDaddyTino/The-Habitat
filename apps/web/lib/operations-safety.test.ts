import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const webRoot = process.cwd();

/**
 * Guards against the React DOM-reuse form-submission bug on `/admin/operations`:
 * when an unarmed `type="button"` and its armed `type="submit"` replacement
 * share the same React `key`, clicking once flips the DOM button's `type` to
 * `submit` mid-dispatch and immediately submits the parent `<form>` on tap 1.
 */
test("destructive operation buttons isolate arm vs confirm keys and prevent first-tap submit", () => {
  const source = readFileSync(
    path.join(webRoot, "app", "admin", "operations", "operation-buttons.tsx"),
    "utf8",
  );
  assert.match(source, /key=\{`\$\{action\}-arm`\}/, "unarmed button must carry its own distinct React key");
  assert.match(source, /key=\{`\$\{action\}-confirm`\}/, "armed submit button must carry a distinct React key");
  assert.match(source, /event\.preventDefault\(\);\s*setArmed\(action\);/, "first tap must call preventDefault() before arming");
  assert.match(source, /className="operation-cancel"/, "armed state must expose an explicit Cancel control");
});

test("CodexProse uses the shared story-prose parser so bold and italic markers never leak raw", () => {
  const source = readFileSync(path.join(webRoot, "components", "codex-prose.tsx"), "utf8");
  assert.match(source, /parseStoryProse/, "CodexProse must delegate to parseStoryProse");
  assert.match(source, /<strong\b/, "CodexProse must render bold tokens as <strong>");
  assert.match(source, /<em\b/, "CodexProse must render italic tokens as <em>");
});
