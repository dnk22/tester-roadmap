// Callers validate that both lists contain unique allowed IDs.
export function isExactSelection(
  correct: readonly string[],
  selected: readonly string[],
) {
  return (
    correct.length === selected.length &&
    correct.every((id) => selected.includes(id))
  );
}
