type Option = { value: string; label: string; disabled?: boolean };

function searchText(text: string, locale?: string) {
  return text
    .toLocaleLowerCase(locale)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .trim();
}

export function findSelectMatch(
  options: readonly Option[],
  text: string,
  active: string | undefined,
  cycle: boolean,
  locale?: string,
) {
  const query = searchText(text, locale);
  if (!query) return;
  const offset = options.findIndex((option) => option.value === active);
  const start = offset < 0 ? 0 : offset + (cycle ? 1 : 0);
  for (let i = 0; i < options.length; i++) {
    const option = options[(start + i) % options.length];
    if (
      option &&
      !option.disabled &&
      searchText(option.label, locale).startsWith(query)
    )
      return option.value;
  }
}

type Bounds = { left: number; right: number; top: number; bottom: number };

export function selectPlacement(
  trigger: Bounds,
  viewport: Bounds,
  contentHeight: number,
  maxHeight: number,
) {
  const gap = 6;
  const width = Math.max(
    0,
    Math.min(trigger.right - trigger.left, viewport.right - viewport.left),
  );
  const left = Math.max(
    viewport.left,
    Math.min(trigger.left, viewport.right - width),
  );
  const below = viewport.bottom - trigger.bottom - gap;
  const above = trigger.top - viewport.top - gap;
  const desired = Math.min(contentHeight, maxHeight);
  const flip = below < desired && above > below;
  const height = Math.max(0, Math.min(desired, flip ? above : below));
  return {
    left,
    width,
    height,
    top: flip ? trigger.top - gap - height : trigger.bottom + gap,
  };
}
