import compactUrl from "../../../../assets/learning/foundation/f04/b03-order-compact.svg?url&no-inline";
import wideUrl from "../../../../assets/learning/foundation/f04/b03-order-wide.svg?url&no-inline";
import type { EdgeId, StateId } from "./stateTransitionModel.ts";

type Geometry = readonly [x: number, y: number, width: number, height: number];
export type GraphTier = "compact" | "wide";

interface GraphArt {
  readonly url: string;
  readonly width: number;
  readonly height: number;
  readonly states: Record<StateId, Geometry>;
  readonly edges: Record<EdgeId, string>;
}

export const B03_ALT =
  "B03: bắt đầu tại P; pay đưa P đến D, receive đưa D đến C; cancel đưa P đến X. Không có mũi tên đi ra từ C hoặc X.";

export const B03_CAPTION =
  "Mũi tên chỉ những chuyển hợp lệ của đơn. Dấu Bắt đầu cho biết nơi đặt đơn mới, không phải một lần chuyển.";

export const WIDE_MIN_WIDTH = 790;

export const B03_ART: Record<GraphTier, GraphArt> = {
  compact: {
    url: compactUrl,
    width: 288,
    height: 490,
    states: {
      P: [12, 54, 134, 59],
      D: [12, 239, 134, 59],
      C: [12, 386, 134, 91],
      X: [157, 210, 119, 91],
    },
    edges: {
      "edge-P-pay": "M 79 115 V 237",
      "edge-P-cancel":
        "M 148 82 H 259 Q 266 82 266 89 V 189 Q 266 200 256 200 H 216 V 208",
      "edge-D-receive": "M 79 300 V 384",
    },
  },
  wide: {
    url: wideUrl,
    width: 900,
    height: 308,
    states: {
      P: [27, 65, 212, 84],
      D: [367, 65, 195, 84],
      C: [677, 65, 211, 84],
      X: [354, 199, 221, 79],
    },
    edges: {
      "edge-P-pay": "M 241 130 H 365",
      "edge-P-cancel": "M 133 151 V 240 H 352",
      "edge-D-receive": "M 564 130 H 675",
    },
  },
};
