/**
 * A native language navigation must not cancel a queued local draft edit.
 * Guards finish only local durability work, not remote synchronization.
 */
type Step = { ok: true; commit?: () => void } | { ok: false };
type Guard = (target: URL) => Promise<Step>;
const guards = new Set<Guard>();
export function guardLocaleTransition(guard: Guard) {
  guards.add(guard);
  return () => {
    guards.delete(guard);
  };
}

export async function prepareLocaleTransition(target: URL) {
  const active = [...guards];
  const steps = await Promise.all(
    active.map((guard) => guard(target).catch(() => ({ ok: false }) as const)),
  );
  if (steps.some(({ ok }) => !ok) || active.some((guard) => !guards.has(guard)))
    return false;
  for (const step of steps) if (step.ok) step.commit?.();
  return true;
}
