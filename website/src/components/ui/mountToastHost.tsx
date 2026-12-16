import { createRoot } from "react-dom/client";
import { normalizeLocale } from "../../i18n/locales.ts";
import ToastHost from "./ToastHost.tsx";

// The shell owns the only mount point. All callers share notify's lazy import
// promise; the DOM guard also prevents a second root after module reloads.
export function mountToastHost() {
  const host = document.querySelector<HTMLElement>("[data-toast-host]");
  if (!host) throw new Error("Notification shell mount point is missing.");
  if (host.hasAttribute("data-toast-mounted")) return;
  const root = createRoot(host);
  host.setAttribute("data-toast-mounted", "");
  root.render(<ToastHost locale={normalizeLocale(host.dataset.toastHost)} />);
}
