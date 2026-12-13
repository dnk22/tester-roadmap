import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { fontsourceVariants } from "../scripts/fontsource-variants.mjs";

test("pinned font packages preserve all regular text weights and subsets", () => {
  for (const weight of [400, 500, 600, 700]) {
    const variants = fontsourceVariants([
      `@fontsource/be-vietnam-pro/${weight}.css`,
    ]);
    assert.ok(variants.length >= 2);
    for (const variant of variants) {
      assert.equal(variant.weight, String(weight));
      assert.equal(variant.display, "swap");
      assert.ok(variant.unicodeRange.length);
      assert.ok(existsSync(variant.src[0].url));
    }
    assert.deepEqual(variants.map(({ meta }) => meta.subset).sort(), [
      "latin",
      "latin-ext",
      "vietnamese",
    ]);
  }
});

test("monospace stays local with its variable weight range", () => {
  const variants = fontsourceVariants(["@fontsource-variable/jetbrains-mono"]);
  assert.ok(variants.length >= 2);
  for (const variant of variants) {
    assert.match(variant.weight, /^\d+ \d+$/u);
    assert.ok(existsSync(variant.src[0].url));
  }
});
