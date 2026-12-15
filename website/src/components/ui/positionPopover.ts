export function positionPopover(trigger: HTMLElement, panel: HTMLElement) {
  const rect = trigger.getBoundingClientRect();
  const width = Math.min(panel.offsetWidth || 264, innerWidth - 24);
  const left = panel.dataset.align === "start" ? rect.left : rect.right - width;
  panel.style.left = `${Math.max(12, Math.min(left, innerWidth - width - 12))}px`;
  panel.style.top = `${rect.bottom + 8}px`;
  panel.style.maxHeight = `${Math.max(80, Math.min(innerHeight, window.visualViewport?.height ?? innerHeight) - rect.bottom - 20)}px`;
}
