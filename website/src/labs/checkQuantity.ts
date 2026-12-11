const MIN_QUANTITY = 1;
const MAX_QUANTITY = 5;

export function checkQuantity(raw: string) {
  const input = raw.trim();
  if (!/^[+-]?\d+$/.test(input)) return "invalid";
  const value = Number(input);
  if (!Number.isSafeInteger(value)) return "invalid";
  return value >= MIN_QUANTITY && value <= MAX_QUANTITY
    ? "accepted"
    : "rejected";
}
