import { useEffect, useRef, useState } from "react";
import type { Locale } from "../../../../i18n/locales.ts";
import compactArt from "../../../../assets/learning/foundation/f04/f04-07-cfg-compact.vi.svg?url&no-inline";
import wideArt from "../../../../assets/learning/foundation/f04/f04-07-cfg-wide.vi.svg?url&no-inline";
import { edgeIds, statementIds, type Trace } from "./coverageModel.ts";

type Geometry = "compact" | "wide";

const geometry = {
  compact: {
    width: 288,
    height: 430,
    paths: {
      E1: "M144 58V79",
      E2: "M69 128H39Q29 128 29 138V201",
      E3: "M219 128H242Q253 128 253 139V313Q253 324 242 324H219",
      E4: "M96 253V273Q96 281 104 281H112Q120 281 120 289V299",
      E5: "M144 351V388",
    },
    boxes: {
      S1: { x: 101, y: 8, width: 86, height: 50 },
      S2: { x: 14, y: 201, width: 122, height: 52 },
      S3: { x: 69, y: 299, width: 150, height: 52 },
    },
  },
  wide: {
    width: 584,
    height: 226,
    paths: {
      E1: "M92 160H110",
      E2: "M187 108V44H331",
      E3: "M264 160H331",
      E4: "M387 70V134",
      E5: "M443 160H487",
    },
    boxes: {
      S1: { x: 6, y: 134, width: 86, height: 52 },
      S2: { x: 331, y: 18, width: 112, height: 52 },
      S3: { x: 331, y: 134, width: 112, height: 52 },
    },
  },
} as const;

// The card needs room for the paired 232px code, gap, and at least 488px wide graph.
export const wideGraphMin = 744;

const caption = {
  vi: "Bắt đầu ở S1. T đi qua S2, F bỏ qua S2; hai đường gặp nhau ở S3 rồi kết thúc.",
  en: "Start at S1. T visits S2, F bypasses S2; both join at S3 and then exit.",
} as const;
const alt = {
  vi: "Đồ thị bắt đầu ở S1, E1 đi đến D. D đi qua E2 nếu T thì đến S2, qua E3 nếu F thì đến S3. E4 nối S2 đến S3; E5 nối S3 đến điểm kết thúc.",
  en: "The Vietnamese diagram starts at S1. E1 leads to D; E2 (T) leads to S2; E3 (F) to S3. E4 connects S2 to S3, and E5 leads to the exit.",
} as const;

const code = [
  { text: "S1 fee = 30", statement: "S1" },
  { text: "IF member THEN", statement: null },
  { text: "  S2 fee = 0", statement: "S2" },
  { text: "END IF", statement: null },
  { text: "S3 display(fee)", statement: "S3" },
] as const;

export function CoverageRepresentation({
  trace,
  locale,
}: {
  trace: Trace | null;
  locale: Locale;
}) {
  const layout = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const [selected, setSelected] = useState<Geometry | null>(null);
  const [painted, setPainted] = useState<Geometry | null>(null);

  const readPainted = () => {
    const element = image.current;
    const width = element?.naturalWidth;
    if (!element?.complete || !width) {
      setPainted(null);
    } else {
      setPainted(
        width === geometry.wide.width
          ? "wide"
          : width === geometry.compact.width
            ? "compact"
            : null,
      );
    }
  };

  useEffect(() => {
    const element = layout.current;
    if (!element) return;
    function measure() {
      const width = element?.getBoundingClientRect().width ?? 0;
      if (width > 0) setSelected(width >= wideGraphMin ? "wide" : "compact");
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(readPainted, [selected]);

  const variant = painted ?? selected ?? "compact";
  const art = geometry[variant];
  const synchronized = selected !== null && painted === selected;
  const currentEdges = synchronized ? (trace?.edges ?? []) : [];
  const currentStatements = synchronized ? (trace?.statements ?? []) : [];

  return (
    <div
      ref={layout}
      className="coverage-representation"
      data-geometry={selected ?? "responsive"}
    >
      <pre data-f04-part="code">
        <code>
          {code.map(({ text, statement }, index) => (
            <span
              key={index}
              className="coverage-code-line"
              data-f04-key={statement ?? undefined}
              data-f04-mark={
                statement && trace?.statements.includes(statement)
                  ? "active"
                  : undefined
              }
            >
              {text}
              {index < code.length - 1 ? "\n" : ""}
            </span>
          ))}
        </code>
      </pre>
      <figure
        data-f04-part="coverage-graph"
        className="coverage-graph"
        data-geometry={selected ?? "responsive"}
      >
        <div className="coverage-graph-art">
          <picture>
            <source
              media={
                selected === null
                  ? "(min-width: 1344px)"
                  : selected === "wide"
                    ? "all"
                    : "not all"
              }
              srcSet={wideArt}
              width={geometry.wide.width}
              height={geometry.wide.height}
            />
            <img
              ref={image}
              src={compactArt}
              width={geometry.compact.width}
              height={geometry.compact.height}
              alt={alt[locale]}
              decoding="async"
              loading="eager"
              onLoad={readPainted}
              data-f04-part="graph-image"
            />
          </picture>
          <svg
            viewBox={`0 0 ${art.width} ${art.height}`}
            className="coverage-overlay"
            aria-hidden="true"
            focusable="false"
          >
            {edgeIds.map((id) => (
              <path
                key={id}
                d={art.paths[id]}
                data-f04-key={id}
                data-f04-mark={currentEdges.includes(id) ? "active" : undefined}
              />
            ))}
            {statementIds.map((id) => (
              <rect
                key={id}
                {...art.boxes[id]}
                rx={8}
                data-f04-key={id}
                data-f04-mark={
                  currentStatements.includes(id) ? "active" : undefined
                }
              />
            ))}
          </svg>
        </div>
        <figcaption>{caption[locale]}</figcaption>
      </figure>
    </div>
  );
}
