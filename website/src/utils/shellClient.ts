function readPreference(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Preferences must not prevent navigation in restricted storage contexts.
  }
}

export function initializeShell() {
  const shell = document.querySelector<HTMLElement>("[data-shell]");
  if (!shell) return;

  const desktop = matchMedia("(min-width: 1024px)");
  const dialog = shell.querySelector<HTMLDialogElement>("#site-menu");
  const opener = shell.querySelector<HTMLButtonElement>("[data-open-menu]");
  const sidebar = shell.querySelector<HTMLElement>("#starlight__sidebar");
  const desktopDock = shell.querySelector("[data-sidebar-dock]");
  const mobileDock = shell.querySelector("[data-drawer-tree]");
  const left = shell.querySelector<HTMLButtonElement>("[data-toggle-left]");
  const section = shell.dataset.section;
  const key = `testerlab.panels.${section}`;

  const syncLeft = (open: boolean) => {
    shell.dataset.left = open ? "open" : "closed";
    left?.setAttribute("aria-expanded", String(open));
  };
  syncLeft(readPreference(`${key}.left`) !== "closed");
  left?.addEventListener("click", () => {
    const open = shell.dataset.left === "closed";
    syncLeft(open);
    remember(`${key}.left`, open ? "open" : "closed");
  });

  function resize() {
    if (desktop.matches && dialog?.open) dialog.close();
    if (sidebar) (desktop.matches ? desktopDock : mobileDock)?.append(sidebar);
  }
  resize();
  desktop.addEventListener("change", resize);

  opener?.addEventListener("click", () => dialog?.showModal());
  dialog?.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
      dialog.close();
  });
  dialog?.addEventListener("close", () => {
    if (!desktop.matches) opener?.focus();
  });

  // Starlight can restore closed branches from the previous page. Active wins.
  for (
    let node = sidebar?.querySelector("[aria-current='page']")?.parentElement;
    node && node !== sidebar;
    node = node.parentElement
  ) {
    if (node instanceof HTMLDetailsElement) node.open = true;
  }
}
