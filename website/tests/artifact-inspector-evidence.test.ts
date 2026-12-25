import assert from "node:assert/strict";
import test from "node:test";
import { splitEvidenceText } from "../src/features/learning/interactive/artifact-inspector/evidenceExcerpts.ts";

test("evidence uses only exact excerpts in document order without changing the clause", () => {
  const text = "Khi đăng ký, mật khẩu phải đủ mạnh.";
  const regions = [
    { id: "password-strength", excerpts: ["đủ mạnh"] },
    { id: "registration", excerpts: ["Khi đăng ký"] },
  ];

  const parts = splitEvidenceText(text, regions);
  assert.equal(parts.map((part) => part.text).join(""), text);
  assert.deepEqual(parts, [
    { text: "Khi đăng ký", excerpt: { regionId: "registration", ordinal: 0 } },
    { text: ", mật khẩu phải " },
    { text: "đủ mạnh", excerpt: { regionId: "password-strength", ordinal: 0 } },
    { text: "." },
  ]);
});

test("both fragments of one localized evidence region are linked without absorbing intervening prose", () => {
  const text = "Không quá 60 giây từ lúc gửi (tính cả 60 giây).";
  const excerpts = ["(tính cả 60 giây)", "Không quá 60 giây"];
  const parts = splitEvidenceText(text, [{ id: "bound-inclusive", excerpts }]);
  assert.equal(parts.map((part) => part.text).join(""), text);
  assert.deepEqual(parts, [
    {
      text: "Không quá 60 giây",
      excerpt: { regionId: "bound-inclusive", ordinal: 1 },
    },
    { text: " từ lúc gửi " },
    {
      text: "(tính cả 60 giây)",
      excerpt: { regionId: "bound-inclusive", ordinal: 0 },
    },
    { text: "." },
  ]);
});

test("ambiguous and malformed excerpt config always yields the whole clause, never partial highlights", () => {
  const text = "aaaa; đủ mạnh, đủ ngắn.";
  const valid = { id: "long", excerpts: ["đủ ngắn"] };
  for (const regions of [
    [valid, { id: "repeated", excerpts: ["đủ"] }],
    [valid, { id: "self-overlap", excerpts: ["aaa"] }],
    [
      valid,
      { id: "cross-overlap", excerpts: ["mạnh, đủ"] },
      { id: "strength", excerpts: ["đủ mạnh"] },
    ],
    [valid, { id: "duplicate-id", excerpts: ["đủ mạnh", "đủ mạnh"] }],
    [valid, { ...valid, excerpts: ["mạnh"] }],
    [valid, { id: "case-changed", excerpts: ["Đủ mạnh"] }],
    [valid, { id: "empty", excerpts: [""] }],
    [valid, { id: "no-excerpts", excerpts: [] }],
    [],
  ]) {
    assert.deepEqual(splitEvidenceText(text, regions), [{ text }]);
  }
});
