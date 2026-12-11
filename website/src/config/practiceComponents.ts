const componentLoaders = new Map([
  ["range-check", () => import("../labs/RangeCheckDemo.astro")],
]);

export const PRACTICE_COMPONENT_KEYS = [...componentLoaders.keys()];

export async function getPracticeComponent(key: string) {
  const load = componentLoaders.get(key);
  if (!load) throw new Error(`Unknown practice component key "${key}".`);
  return (await load()).default;
}
