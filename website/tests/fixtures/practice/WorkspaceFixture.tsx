import { useId, useRef, useState } from "react";
import { useLocale } from "../../../src/i18n/useLocale.ts";
import {
  PracticeWorkspace,
  type PracticeWorkspaceFeedback,
} from "../../../src/features/practice/shared/PracticeWorkspace.tsx";
import type { PracticeOutcome } from "../../../src/features/practice/core/practiceSchemas.ts";
import type { WorkspaceFixtureData } from "./workspaceFixtureData.ts";

export default function WorkspaceFixture({
  fixture,
}: {
  fixture: WorkspaceFixtureData;
}) {
  return (
    <>
      <FixtureInstance fixture={fixture} />
      {fixture.scenario === "twins" && <FixtureInstance fixture={fixture} />}
    </>
  );
}

function FixtureInstance({ fixture }: { fixture: WorkspaceFixtureData }) {
  const locale = useLocale();
  const inputId = useId();
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<PracticeWorkspaceFeedback>({
    kind: "idle",
  });
  const [artifactRequested, requestArtifact] = useState(false);
  const inFlight = useRef(false);
  const failOnce = useRef(fixture.scenario === "split");
  const view = fixture.views[locale];
  const empty = fixture.scenario === "empty";

  async function submit() {
    if (inFlight.current || input.trim() === "") return;
    inFlight.current = true;
    setFeedback({ kind: "pending" });
    await new Promise((done) => setTimeout(done, 400));
    inFlight.current = false;
    if (failOnce.current) {
      failOnce.current = false;
      setFeedback({ kind: "error" });
      return;
    }
    const method = fixture.assessmentMethod;
    const outcome: PracticeOutcome =
      method === "SELF_ASSESSMENT"
        ? {
            assessmentMethod: method,
            assessmentResult: "SELF_ASSESSED",
            completed: true,
          }
        : method === "UNASSESSED"
          ? {
              assessmentMethod: method,
              assessmentResult: "NOT_ASSESSED",
              completed: true,
            }
          : {
              assessmentMethod: method,
              assessmentResult: input === "pass" ? "PASSED" : "FAILED",
              completed: true,
            };
    setFeedback({ kind: "result", outcome });
  }

  const pending = feedback.kind === "pending";
  function reset() {
    setInput("");
    requestArtifact(false);
    setFeedback({ kind: "idle" });
  }

  return (
    <PracticeWorkspace
      layout={fixture.scenario === "split" ? "split" : "standard"}
      locale={locale}
      content={view}
      metadata={empty ? undefined : view.definition}
      feedback={feedback}
      submit={
        empty
          ? undefined
          : {
              request: () => {
                void submit();
              },
              disabled: input.trim() === "",
            }
      }
      reset={empty ? undefined : { request: reset }}
      artifact={
        fixture.scenario === "split"
          ? {
              label: locale === "vi" ? "Thử gửi ghi chú" : "Test note callback",
              request: () => requestArtifact(true),
              disabled: input.trim() === "",
            }
          : undefined
      }
    >
      {!empty && (
        <>
          <div className="tl-form-field">
            <label htmlFor={inputId}>
              {locale === "vi" ? "Giá trị thử" : "Test value"}
            </label>
            <input
              id={inputId}
              className="tl-input"
              value={input}
              disabled={pending}
              onChange={(event) => {
                setInput(event.target.value);
                if (feedback.kind !== "idle") setFeedback({ kind: "idle" });
              }}
            />
          </div>
          {artifactRequested && (
            <p role="status">
              {locale === "vi"
                ? "Đã gọi callback kiểm thử. Không lưu dữ liệu."
                : "Test callback invoked. No data stored."}
            </p>
          )}
        </>
      )}
    </PracticeWorkspace>
  );
}
