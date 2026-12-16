import { useEffect, useState, useRef } from "react";
import { Toaster } from "sonner";
import type { Locale } from "../../i18n/locales.ts";
import { t } from "../../i18n/messages.ts";
import { notify } from "./notify.ts";
import "./toast.css";

function appTheme(): "light" | "dark" {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function icon(name: string) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
      <use href={"#tl-toast-" + name} />
    </svg>
  );
}

const icons = {
  success: icon("success"),
  info: icon("info"),
  warning: icon("warning"),
  error: icon("error"),
  close: icon("close"),
};

export default function ToastHost({ locale }: { locale: Locale }) {
  const region = useRef<HTMLElement>(null);
  // Layouts mark actual controls or regions that a toast must not cover.
  // Measure only while a stack exists; no feature-specific dimensions here.
  useEffect(() => {
    const container = region.current;
    if (!container) return;
    function position() {
      let top = 0;
      let end = 0;
      const stack = container?.querySelector("[data-sonner-toaster]");
      const width = stack?.getBoundingClientRect().width ?? 0;
      for (const el of document.querySelectorAll("[data-toast-avoid-top]")) {
        const rect = el.getBoundingClientRect();
        if (rect.width && rect.height) top = Math.max(top, rect.bottom + 8);
      }
      for (const el of document.querySelectorAll("[data-toast-avoid-end]")) {
        const rect = el.getBoundingClientRect();
        // Leave room for the actual toast width and viewport edge spacing.
        if (width && rect.width && rect.height && rect.left >= width + 36)
          end = Math.max(
            end,
            document.documentElement.clientWidth - rect.left + 12,
          );
      }
      container?.style.setProperty("--tl-toast-avoid-top", top + "px");
      container?.style.setProperty("--tl-toast-avoid-end", end + "px");
    }
    function sync() {
      if (container?.childElementCount) {
        position();
        window.addEventListener("resize", position);
        window.addEventListener("scroll", position, { passive: true });
      } else clear();
    }
    function clear() {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position);
    }
    const observer = new MutationObserver(sync);
    observer.observe(container, { childList: true });
    sync();
    return () => {
      observer.disconnect();
      clear();
    };
  }, []);
  const [theme, setTheme] = useState(appTheme);
  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(appTheme()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    setTheme(appTheme());
    return () => {
      observer.disconnect();
      notify.dismiss();
    };
  }, []);
  return (
    <Toaster
      ref={region}
      theme={theme}
      icons={icons}
      className="tl-toast-stack"
      position="top-right"
      offset={{ top: "var(--tl-toast-top)", right: "var(--tl-toast-edge)" }}
      mobileOffset={{
        top: "var(--tl-toast-top)",
        left: "var(--tl-toast-side)",
        right: "var(--tl-toast-side)",
      }}
      customAriaLabel={t("toastRegion", locale)}
      closeButton
      toastOptions={{ closeButtonAriaLabel: t("toastClose", locale) }}
    />
  );
}
