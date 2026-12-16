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
  // Only measure marked navigation while Sonner has mounted a stack. The
  // control may scroll out of view; then the normal shell offset takes over.
  useEffect(() => {
    const container = region.current;
    if (!container) return;
    function position() {
      const top =
        document
          .querySelector("[data-toast-avoid-top]")
          ?.getBoundingClientRect().bottom ?? 0;
      container?.style.setProperty(
        "--tl-toast-avoid-top",
        Math.max(0, top + 8) + "px",
      );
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
    const clear = () => notify.dismiss();
    window.addEventListener("pagehide", clear);
    return () => {
      observer.disconnect();
      window.removeEventListener("pagehide", clear);
      clear();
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
