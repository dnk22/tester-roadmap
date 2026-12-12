export const MAX_SIMULATED_GIB = 64;

export function memoryBalance(capacityGiB: number, demandGiB: number) {
  const difference = capacityGiB - demandGiB;
  return difference >= 0
    ? { kind: "remaining" as const, giB: difference }
    : { kind: "shortage" as const, giB: -difference };
}

export function isSupportedDemand(demandGiB: number, maxDemandGiB: number) {
  return (
    Number.isInteger(demandGiB) && demandGiB >= 0 && demandGiB <= maxDemandGiB
  );
}
