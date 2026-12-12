import { useEffect, useState } from "react";

// Server and first client render produce the same readable, noninteractive view.
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
