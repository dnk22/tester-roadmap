import assert from "node:assert/strict";
import test from "node:test";
import { normalizeLocale } from "../src/i18n/locales.ts";
import { messages, t, type MessageKey } from "../src/i18n/messages.ts";
test("locale is restricted to VI/EN with Vietnamese fallback", () => {
  assert.equal(normalizeLocale("en"), "en");
  assert.equal(normalizeLocale("vi"), "vi");
  assert.equal(normalizeLocale("fr"), "vi");
  assert.equal(normalizeLocale(null), "vi");
});
test("every UI message has both translations", () => {
  for (const key of Object.keys(messages) as MessageKey[]) {
    assert.ok(t(key, "vi").trim());
    assert.ok(t(key, "en").trim());
  }
  assert.equal(t("learn", "en"), "Learn");
});
