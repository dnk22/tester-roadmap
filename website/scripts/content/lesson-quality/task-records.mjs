// Receipt discovery is queue-bound, not dependent on metadata being in a diff.
import { parseIndex } from "../../../../scripts/docs/harness.mjs";

const indexPath = "execution/task-index.md";
const active = new Set(["IN_PROGRESS", "IN_REVIEW", "BLOCKED"]);
const terminal = new Set(["INTEGRATED", "RELEASED"]);
const recordPath = (id) => "execution/tasks/active/" + id + ".md";
const terminalLink =
  /^https:\/\/github\.com\/dnk22\/tester-roadmap\/blob\/([a-f0-9]{40})\/(execution\/tasks\/active\/[^/#]+\.md)$/u;

export function taskRecords(reader, base, candidate, taskId) {
  const before = parseIndex(reader.read(base, indexPath));
  const current = parseIndex(reader.read(candidate, indexPath));
  if (taskId && !current.has(taskId))
    throw new Error("Unknown lesson receipt task: " + taskId);
  const records = [];
  for (const row of current.values()) {
    if (taskId && row.id !== taskId) continue;
    const path = recordPath(row.id);
    let ref = candidate;
    if (active.has(row.status)) {
      if ("execution/" + row.record !== path)
        throw new Error("Invalid active lesson receipt record: " + row.id);
    } else if (
      terminal.has(row.status) &&
      active.has(before.get(row.id)?.status)
    ) {
      // A source push may include the terminal compaction. Only the transition
      // from a currently admitted task permits an immutable receipt lookup.
      const link = row.record.match(terminalLink);
      if (
        !link ||
        link[2] !== path ||
        reader.commit(link[1]) !== link[1] ||
        !reader.isAncestor(link[1], candidate)
      )
        throw new Error("Unverifiable terminal lesson receipt: " + row.id);
      ref = link[1];
    } else continue;
    const text = reader.read(ref, path);
    if (!text.split(/\r?\n/u)[0].startsWith("# " + row.id + " —"))
      throw new Error("Lesson receipt task identity mismatch: " + row.id);
    records.push({ path, text, taskId: row.id, ref });
  }
  if (taskId && !records.length)
    throw new Error("Task is not an eligible lesson receipt owner: " + taskId);
  return records;
}

const NONEMPTY = (value) => typeof value === "string" && value.trim() !== "";

export function readReceipts(records, selectedUnits) {
  const selected = selectedUnits ? new Set(selectedUnits) : null;
  const result = new Map();
  for (const { path, text } of records) {
    for (const [, raw] of text.matchAll(
      /^`{3}lesson-quality[ \t]*\r?\n([\s\S]*?)^\s*`{3}[ \t]*$/gmu,
    )) {
      let receipt;
      try {
        receipt = JSON.parse(raw);
      } catch (error) {
        throw new Error(
          `${path}: invalid lesson-quality evidence JSON: ${error.message}`,
        );
      }
      if (
        receipt &&
        NONEMPTY(receipt.unit) &&
        selected &&
        !selected.has(receipt.unit)
      )
        continue;
      if (!receipt || !NONEMPTY(receipt.unit) || result.has(receipt.unit))
        throw new Error(
          `${path}: missing or duplicate lesson-quality evidence identity ${receipt?.unit ?? ""}.`,
        );
      result.set(receipt.unit, { ...receipt, path });
    }
  }
  return result;
}
