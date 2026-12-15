import { useEffectEvent, useLayoutEffect, useRef } from "react";
import type { PracticeProgress } from "../../data-core/dataContracts.ts";

/** Bind only to the enclosing Astro page. The session remains the sole owner. */
export function usePracticeHeader({
  bookmarked,
  busy,
  toggle,
  feedback,
  error,
  progress,
  status,
}: {
  bookmarked?: boolean;
  busy: boolean;
  toggle: () => Promise<void>;
  feedback?: string;
  error: boolean;
  progress?: PracticeProgress;
  status?: string;
}) {
  const slots = useRef<{
    button: HTMLButtonElement;
    item: HTMLElement;
    badge: HTMLElement;
    message: HTMLElement;
  }>(undefined);
  const root = useRef<HTMLDivElement>(null);
  const onToggle = useEffectEvent(() => void toggle());
  useLayoutEffect(() => {
    const header = root.current
      ?.closest("[data-canonical-practice-view]")
      ?.querySelector("header");
    const button = header?.querySelector<HTMLButtonElement>(
      "[data-practice-bookmark]",
    );
    const message = header?.querySelector<HTMLElement>(
      "[data-practice-bookmark-feedback]",
    );
    const item = header?.querySelector<HTMLElement>("[data-practice-progress]");
    const badge = item?.querySelector<HTMLElement>("[role=status]");
    if (!button || !message || !item || !badge) return;
    const click = () => onToggle();
    button.addEventListener("click", click);
    slots.current = { button, item, badge, message };
    return () => {
      slots.current = undefined;
      button.removeEventListener("click", click);
      button.hidden = button.disabled = item.hidden = message.hidden = true;
      button.setAttribute("aria-pressed", "false");
      delete badge.dataset.confirmedPracticeStatus;
      delete badge.dataset.lessonStatus;
      badge.textContent = message.textContent = "";
    };
  }, []);
  useLayoutEffect(() => {
    if (!slots.current) return;
    const { button, item, badge, message } = slots.current;
    button.hidden = bookmarked === undefined;
    button.disabled = busy || bookmarked === undefined;
    button.setAttribute("aria-pressed", String(!!bookmarked));
    message.hidden = !feedback;
    message.setAttribute("role", error ? "alert" : "status");
    message.textContent = feedback ?? "";
    item.hidden = !progress;
    if (!progress) {
      delete badge.dataset.confirmedPracticeStatus;
      delete badge.dataset.lessonStatus;
      badge.textContent = "";
    } else {
      badge.dataset.confirmedPracticeStatus = progress.completionStatus;
      badge.dataset.lessonStatus = progress.completionStatus;
      badge.textContent = status ?? "";
    }
  }, [bookmarked, busy, feedback, error, progress, status]);
  return root;
}
