import { notify } from "../../../src/components/ui/notify.ts";

export default function FeedbackProbe({ kind }: { kind: "success" | "error" }) {
  return (
    <button
      type="button"
      data-probe={kind}
      onClick={() => notify[kind]("Probe " + kind, kind)}
    >
      {kind}
    </button>
  );
}
