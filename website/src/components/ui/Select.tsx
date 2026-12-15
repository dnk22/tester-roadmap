import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { findSelectMatch, selectPlacement } from "./selectBehavior.ts";

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type Props = {
  id?: string;
  label: string;
  value?: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  describedBy?: string;
};

function SelectIcon({ check = false }: { check?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={check ? "M20 6 9 17l-5-5" : "m6 9 6 6 6-6"} />
    </svg>
  );
}

export default function Select({
  id,
  label,
  value,
  options,
  onChange,
  placeholder,
  disabled,
  describedBy,
}: Props) {
  const uid = useId();
  const triggerId = id ?? uid;
  const labelId = uid + "-label";
  const panelId = uid + "-listbox";
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const highlight = useRef<HTMLDivElement>(null);
  const search = useRef({ text: "", expires: 0 });
  const [open, setOpen] = useState(false);
  const [keyboardActive, setKeyboardActive] = useState(false);
  const [active, setActive] = useState<string>();
  const chosen = options.find((option) => option.value === value);
  const enabled = options.filter((option) => !option.disabled);
  const unavailable = disabled || !enabled.length;
  const activeIndex = options.findIndex(
    (option) => option.value === active && !option.disabled,
  );

  function close(restore = false) {
    setOpen(false);
    setKeyboardActive(false);
    setActive(undefined);
    search.current = { text: "", expires: 0 };
    if (restore) trigger.current?.focus({ preventScroll: true });
  }
  function reveal(next?: string, keyboard = false) {
    if (unavailable) return;
    setKeyboardActive(keyboard);
    setActive(
      next ?? (chosen && !chosen.disabled ? chosen.value : enabled[0]?.value),
    );
    setOpen(true);
    trigger.current?.focus({ preventScroll: true });
  }
  function commit(next: string | undefined) {
    if (
      !open ||
      unavailable ||
      !enabled.some((option) => option.value === next) ||
      next === undefined
    )
      return;
    close(true);
    if (next !== value) onChange(next);
  }

  // Native popover top layer stays within the document/focus scope that owns
  // the field (also inside a modal), without clipping by grid or scroll roots.
  useLayoutEffect(() => {
    const list = panel.current;
    if (!open || !list) return;
    const anchor = trigger.current;
    if (!anchor || typeof list.showPopover !== "function") {
      close();
      return;
    }
    function onToggle() {
      if (!list?.matches(":popover-open")) close();
    }
    list.addEventListener("toggle", onToggle);
    list.showPopover();
    return () => {
      list.removeEventListener("toggle", onToggle);
      if (list.matches(":popover-open")) list.hidePopover();
    };
  }, [open]);

  useLayoutEffect(() => {
    if (open && (unavailable || activeIndex < 0)) close();
  }, [open, unavailable, activeIndex]);

  useLayoutEffect(() => {
    const anchor = trigger.current;
    const list = panel.current;
    if (!open || !anchor || !list) return;
    const root = document.documentElement;
    const viewport = window.visualViewport;
    let frame = 0;
    let signature = "";
    const content = list.firstElementChild;
    // Responsive or async layout shifts can move the trigger without resizing
    // it. Track geometry only while open, and don't write unchanged styles.
    function position() {
      if (!anchor || !list || !list.matches(":popover-open")) return;
      const inset = 8;
      const x = viewport?.offsetLeft ?? 0;
      const y = viewport?.offsetTop ?? 0;
      const width = viewport?.width ?? root.clientWidth;
      const height = viewport?.height ?? root.clientHeight;
      const styles = getComputedStyle(root);
      const top = Math.max(y + inset, parseFloat(styles.scrollPaddingTop) || 0);
      const bottom = Math.min(
        y + height - inset,
        root.clientHeight - (parseFloat(styles.scrollPaddingBottom) || 0),
      );
      const box = anchor.getBoundingClientRect();
      if (
        !box.width ||
        box.bottom <= top ||
        box.top >= bottom ||
        !anchor.contains(document.activeElement)
      ) {
        close();
        return;
      }
      const panelStyles = getComputedStyle(list);
      const verticalInsets = [
        panelStyles.paddingTop,
        panelStyles.paddingBottom,
        panelStyles.borderTopWidth,
        panelStyles.borderBottomWidth,
      ].reduce((sum, value) => sum + (parseFloat(value) || 0), 0);
      const desired =
        (content?.getBoundingClientRect().height ?? 0) + verticalInsets;
      const place = selectPlacement(
        box,
        { left: x + inset, right: x + width - inset, top, bottom },
        desired,
        352,
      );
      const next = JSON.stringify(place);
      if (next !== signature) {
        signature = next;
        list.style.left = place.left + "px";
        list.style.top = place.top + "px";
        list.style.width = place.width + "px";
        list.style.maxHeight = place.height + "px";
        keepHighlightVisible();
      }
      frame = requestAnimationFrame(position);
    }
    position();
    return () => cancelAnimationFrame(frame);
  }, [open]);

  function keepHighlightVisible() {
    const list = panel.current;
    const item = highlight.current;
    if (!open || !list || !item) return;
    const bounds = list.getBoundingClientRect();
    const row = item.getBoundingClientRect();
    if (row.top < bounds.top) list.scrollTop += row.top - bounds.top - 4;
    else if (row.bottom > bounds.bottom)
      list.scrollTop += row.bottom - bounds.bottom + 4;
  }
  useLayoutEffect(keepHighlightVisible, [open, activeIndex]);

  function keydown(event: KeyboardEvent<HTMLButtonElement>) {
    if (
      unavailable ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.nativeEvent.isComposing
    )
      return;
    const key = event.key;
    if (key === "Tab") {
      if (open) close();
      return;
    }
    if (key === "Escape") {
      if (!open) return;
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      if (event.repeat) return;
      if (open) commit(active);
      else reveal(undefined, true);
      return;
    }
    if (["Home", "End", "ArrowDown", "ArrowUp"].includes(key)) {
      event.preventDefault();
      search.current = { text: "", expires: 0 };
      const index = enabled.findIndex((option) => option.value === active);
      const last = enabled.length - 1;
      const next =
        key === "Home"
          ? enabled[0]
          : key === "End"
            ? enabled[last]
            : !open
              ? chosen && !chosen.disabled
                ? chosen
                : enabled[key === "ArrowUp" ? last : 0]
              : enabled[
                  Math.max(
                    0,
                    Math.min(last, index + (key === "ArrowDown" ? 1 : -1)),
                  )
                ];
      if (next) reveal(next.value, true);
      return;
    }
    if (key.length !== 1 || !key.trim()) return;
    event.preventDefault();
    const now = performance.now();
    const prior = search.current.expires > now ? search.current.text : "";
    const repeated = prior && prior.toLowerCase() === key.toLowerCase();
    const text = repeated ? prior : prior + key;
    search.current = { text, expires: now + 650 };
    const next = findSelectMatch(
      options,
      text,
      open ? active : value,
      !prior || !!repeated,
      trigger.current?.closest("[lang]")?.getAttribute("lang") || undefined,
    );
    if (next !== undefined) reveal(next, true);
  }

  return (
    <div className="tl-select">
      <label id={labelId} htmlFor={triggerId}>
        {label}
      </label>
      <button
        id={triggerId}
        ref={trigger}
        type="button"
        role="combobox"
        className="tl-select-trigger"
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        aria-haspopup="listbox"
        aria-controls={panelId}
        aria-expanded={open}
        aria-activedescendant={
          open && activeIndex >= 0 ? panelId + "-" + activeIndex : undefined
        }
        disabled={unavailable}
        onKeyDown={keydown}
        onClick={(event) =>
          open ? close() : reveal(undefined, event.detail === 0)
        }
      >
        <span title={chosen?.label}>{chosen?.label ?? placeholder ?? "—"}</span>
        <SelectIcon />
      </button>
      <div
        ref={panel}
        id={panelId}
        className="tl-select-panel"
        role="listbox"
        aria-labelledby={labelId}
        popover="auto"
        data-keyboard-active={keyboardActive ? "" : undefined}
        hidden={!open}
      >
        <div role="presentation">
          {options.map((option, index) => (
            <div
              key={option.value}
              id={panelId + "-" + index}
              role="option"
              aria-selected={option.value === chosen?.value}
              aria-disabled={option.disabled || undefined}
              data-highlighted={open && index === activeIndex ? "" : undefined}
              ref={index === activeIndex ? highlight : undefined}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => commit(option.value)}
            >
              <span>{option.label}</span>
              <SelectIcon check />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
