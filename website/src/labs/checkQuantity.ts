export const QUANTITY_RANGE = { min: 1, max: 5 } as const;

export function checkQuantity(raw: string) {
  const input = raw.trim();
  if (!/^[+-]?\d+$/.test(input)) return "invalid";
  const value = Number(input);
  if (!Number.isSafeInteger(value)) return "invalid";
  return value >= QUANTITY_RANGE.min && value <= QUANTITY_RANGE.max
    ? "accepted"
    : "rejected";
}
