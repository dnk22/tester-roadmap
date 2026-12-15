import { useLayoutEffect, useRef, type ReactNode } from "react";
import "./actionBar.css";
// A single action changes positioning with the setup container, not the
// device width. Reserve its measured size including wrapping and safe area.
function useActionClearance() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const root = document.documentElement;
    const viewport = window.visualViewport;
    function measure() {
      if (!bar) return;
      const fixed = getComputedStyle(bar).position === "fixed";
      const inset =
        fixed && viewport && viewport.scale === 1
          ? Math.max(
              0,
              window.innerHeight - viewport.height - viewport.offsetTop,
            )
          : 0;
      bar.style.bottom = inset + "px";
      root.style.setProperty(
        "--tl-action-clearance",
        (fixed ? bar.getBoundingClientRect().height + inset : 0) + "px",
      );
      const active = document.activeElement;
      if (
        fixed &&
        active instanceof HTMLElement &&
        bar.closest("[data-action-region]")?.contains(active) &&
        !bar.contains(active) &&
        !active.closest("dialog") &&
        active.getBoundingClientRect().bottom > bar.getBoundingClientRect().top
      )
        active.scrollIntoView({ block: "nearest" });
    }
    const observer = new ResizeObserver(measure);
    const region = bar.closest("[data-action-region]");
    if (region) observer.observe(region);
    observer.observe(bar, { box: "border-box" });
    measure();
    window.addEventListener("resize", measure);
    viewport?.addEventListener("resize", measure);
    viewport?.addEventListener("scroll", measure);
    document.addEventListener("focusin", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      viewport?.removeEventListener("resize", measure);
      viewport?.removeEventListener("scroll", measure);
      document.removeEventListener("focusin", measure);
      root.style.removeProperty("--tl-action-clearance");
    };
  }, []);
  return ref;
}

export function FixedBottomActionBar({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const ref = useActionClearance();
  return (
    <div className={"tl-action-bar " + className} ref={ref}>
      {children}
    </div>
  );
}
