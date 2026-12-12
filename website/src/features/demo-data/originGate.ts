declare const __TESTERLAB_ACCEPTANCE_ORIGIN__: string | null;

export function isIsolatedLearningOrigin() {
  return (
    typeof window !== "undefined" &&
    window.location.origin === __TESTERLAB_ACCEPTANCE_ORIGIN__
  );
}

export function isIsolatedLearningConfigured() {
  return __TESTERLAB_ACCEPTANCE_ORIGIN__ !== null;
}
