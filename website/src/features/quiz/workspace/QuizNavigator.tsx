import { createPortal } from "react-dom";
import { positionPopover } from "../../../components/ui/positionPopover.ts";
import { useState, useId, useLayoutEffect, useRef } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import type { AssignedQuestion, QuizResult } from "../core/quizContracts.ts";

type NavProps = {
  questions: readonly AssignedQuestion[];
  active: number;
  answers: ReadonlyMap<string, readonly string[]>;
  locale: Locale;
  onNavigate: (index: number) => void;
};

export function BookmarkIcon({ selected = false }: { selected?: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      aria-hidden="true"
      viewBox="0 0 24 24"
      data-selected={selected}
    >
      <use href={selected ? "#qw-bookmarked" : "#qw-bookmark"} />
    </svg>
  );
}

function keepCurrentVisible(list: HTMLOListElement | null) {
  const current = list?.querySelector<HTMLElement>("[aria-current]");
  if (!list || !current) return;
  const cell = current.getBoundingClientRect(),
    box = list.getBoundingClientRect();
  if (cell.bottom > box.bottom || cell.top < box.top)
    list.scrollTop += cell.top - box.top - (box.height - cell.height) / 2;
}

type StandardNav = NavProps & {
  bookmarkedIds?: readonly string[];
  resultLabel: string;
  busy: boolean;
};
export function QuizNavigator({
  locale,
  questions,
  answers,
  active,
  onNavigate,
  bookmarkedIds,
  resultLabel,
  busy,
}: StandardNav) {
  const label = t("quizAllQuestions", locale);
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const grid = useRef<HTMLOListElement>(null);
  const workspace = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [slot, setSlot] = useState<HTMLElement | null>();
  const [open, setOpen] = useState(false);
  const shown = useRef(false);
  useLayoutEffect(() => {
    // First render is inline, also the no-Popover fallback. Keep observing
    // the original quiz layout after the map moves into the toolbar.
    const container = grid.current?.closest<HTMLElement>(".qw-layout");
    if (!container) return;
    workspace.current = container;
    const mobile = matchMedia("(width < 1024px)");
    const adapt = () => {
      setSlot(
        mobile.matches &&
          container.clientWidth < 960 &&
          "showPopover" in HTMLElement.prototype
          ? document.querySelector<HTMLElement>("[data-quiz-map-slot]")
          : null,
      );
    };
    adapt();
    mobile.addEventListener("change", adapt);
    const observer = new ResizeObserver(adapt);
    observer.observe(container);
    return () => {
      observer.disconnect();
      mobile.removeEventListener("change", adapt);
    };
  }, []);
  useLayoutEffect(() => {
    const el = panel.current,
      button = trigger.current;
    setOpen(false);
    if (!el || !button || !slot) return;
    const bar = workspace.current?.querySelector<HTMLElement>(".tl-action-bar");
    const viewport = window.visualViewport;
    const position = () => {
      if (!el.matches(":popover-open")) return;
      positionPopover(button, el);
      if (bar && getComputedStyle(bar).position === "fixed") {
        // Use the bar's measured location, including wrap and safe-area/keyboard inset.
        const room =
          bar.getBoundingClientRect().top - parseFloat(el.style.top) - 8;
        el.style.maxHeight =
          Math.max(0, Math.min(room, parseFloat(el.style.maxHeight))) + "px";
      }
      keepCurrentVisible(grid.current);
    };
    const toggle = () => {
      setOpen(el.matches(":popover-open"));
      position();
    };
    el.addEventListener("toggle", toggle);
    const observer = new ResizeObserver(position);
    if (bar) observer.observe(bar, { box: "border-box" });
    let frame = 0;
    const resize = () => {
      cancelAnimationFrame(frame);
      // Measure after the shared action bar has applied a visual viewport inset.
      frame = requestAnimationFrame(position);
    };
    window.addEventListener("resize", resize);
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", resize);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener("toggle", toggle);
      window.removeEventListener("resize", resize);
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", resize);
    };
  }, [slot]);
  useLayoutEffect(() => {
    if (slot === undefined || busy || !resultLabel || shown.current) return;
    shown.current = true;
    if (
      slot &&
      panel.current &&
      !document.querySelector("dialog[open]") &&
      !panel.current.matches(":popover-open")
    )
      panel.current.showPopover();
    heading.current?.focus();
  }, [slot, resultLabel, busy]);
  useLayoutEffect(() => {
    if (!open && slot) return;
    keepCurrentVisible(grid.current);
  }, [active, open, slot]);
  const map = (
    <nav className="quiz-navigator tl-card" aria-label={label}>
      <header>
        <h3
          tabIndex={-1}
          ref={heading}
          aria-live="polite"
          aria-label={resultLabel ? t("quizResults", locale) : label}
          aria-describedby={resultLabel ? id + "-summary" : undefined}
        >
          {resultLabel ? (
            <span id={id + "-summary"}>{resultLabel}</span>
          ) : (
            label
          )}
        </h3>
        {!resultLabel && (
          <span>
            {answers.size}/{questions.length}
          </span>
        )}
      </header>
      <ol className="quiz-positions" ref={grid}>
        {questions.map(({ questionId }, index) => {
          const answered = answers.has(questionId);
          const bookmarked = bookmarkedIds?.includes(questionId);
          return (
            <li key={questionId}>
              <button
                type="button"
                className="quiz-position"
                data-answered={answered}
                aria-current={active === index ? "step" : undefined}
                aria-label={
                  t("quizGoToQuestion", locale) +
                  " " +
                  (index + 1) +
                  ": " +
                  t(answered ? "quizAnswered" : "quizUnanswered", locale) +
                  (bookmarked ? ", " + t("catalogBookmarked", locale) : "")
                }
                onClick={() => {
                  if (slot) panel.current?.hidePopover();
                  onNavigate(index);
                }}
              >
                {index + 1}
                {bookmarked && <BookmarkIcon selected />}
              </button>
            </li>
          );
        })}
      </ol>
      <div className="qw-legend">
        <span>{t("quizAnswered", locale)}</span>
        <span>
          <BookmarkIcon selected />
          {t("workspaceMark", locale)}
        </span>
      </div>
    </nav>
  );
  if (!slot) return map;
  return createPortal(
    <div className="tl-dropdown qw-popup" inert={busy}>
      <button
        ref={trigger}
        type="button"
        className="tl-dropdown-trigger"
        popoverTarget={id}
        aria-controls={id}
        aria-expanded={open}
        aria-label={label}
      >
        <svg aria-hidden="true" width="20" height="20">
          <use href="#qw-list" />
        </svg>
      </button>
      <div
        id={id}
        className="tl-dropdown-panel"
        ref={panel}
        popover="auto"
        data-align="end"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            panel.current?.hidePopover();
            trigger.current?.focus();
          }
        }}
      >
        {map}
      </div>
    </div>,
    slot,
  );
}

export function LessonQuizNavigator({
  questions,
  active,
  answers,
  locale,
  onNavigate,
  bookmarkedIds,
  results,
}: NavProps & {
  bookmarkedIds?: readonly string[];
  results?: QuizResult["questionResults"];
}) {
  return (
    <nav
      className="lesson-quiz-navigator"
      aria-label={t("quizAllQuestions", locale)}
    >
      <ol className="quiz-positions">
        {questions.map(({ questionId }, index) => {
          const answered = answers.has(questionId);
          const bookmarked = bookmarkedIds?.includes(questionId);
          const result = results?.find(
            (entry) => entry.questionId === questionId,
          );
          const status = result
            ? result.isCorrect
              ? "correct"
              : "incorrect"
            : answered
              ? "answered"
              : "unanswered";
          const statusLabel = t(
            result
              ? result.isCorrect
                ? "correct"
                : "incorrect"
              : answered
                ? "quizAnswered"
                : "quizUnanswered",
            locale,
          );
          return (
            <li key={questionId}>
              <button
                type="button"
                className="quiz-compact-position"
                data-status={status}
                title={statusLabel}
                aria-current={index === active ? "step" : undefined}
                aria-label={`${t("quizGoToQuestion", locale)} ${index + 1}: ${statusLabel}${bookmarked ? ", " + t("catalogBookmarked", locale) : ""}`}
                onClick={() => onNavigate(index)}
              >
                {index + 1}
                {bookmarked && (
                  <span className="quiz-position-bookmark" aria-hidden="true">
                    ★
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function QuizCarousel(props: NavProps & { compact?: boolean }) {
  const { questions, active, locale, onNavigate } = props;
  return (
    <nav
      className="quiz-carousel"
      aria-label={`${t("quizQuestion", locale)} ${active + 1} / ${questions.length}`}
    >
      <div className="tl-actions">
        <button
          type="button"
          className="tl-button secondary"
          disabled={active === 0}
          aria-label={t("quizPrevious", locale)}
          title={t("quizPrevious", locale)}
          onClick={() => onNavigate(active - 1)}
        >
          <span aria-hidden="true">←</span>
          <span className="quiz-carousel-label">
            {t("quizPrevious", locale)}
          </span>
        </button>
        <button
          type="button"
          className="tl-button secondary"
          disabled={active === questions.length - 1}
          aria-label={t("quizNext", locale)}
          title={t("quizNext", locale)}
          onClick={() => onNavigate(active + 1)}
        >
          <span className="quiz-carousel-label">{t("quizNext", locale)}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </nav>
  );
}
