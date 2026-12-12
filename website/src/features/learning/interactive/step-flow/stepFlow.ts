export function moveStep(index: number, stepCount: number, direction: -1 | 1) {
  return Math.min(stepCount - 1, Math.max(0, index + direction));
}
