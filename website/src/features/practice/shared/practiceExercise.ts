import type { ComponentProps } from "react";
import type {
  JsonObject,
  SaveArtifactRequest,
} from "../../data-core/dataContracts.ts";
import type {
  PracticeWorkspace,
  PracticeWorkspaceFeedback,
} from "./PracticeWorkspace.tsx";

export type PracticeArtifactDraft = Pick<
  SaveArtifactRequest,
  "artifactType" | "title" | "content"
>;

/** Only connected hosts provide this; local teaching fixtures remain standalone. */
export type PracticeExerciseLifecycle = Readonly<{
  draft: unknown;
  locked: boolean;
  canSubmit: boolean;
  feedback?: PracticeWorkspaceFeedback;
  edit: (data: JsonObject) => void;
  submit: () => void;
  flush?: () => Promise<boolean>;
  reset: () => void;
}>;

export type PracticeExerciseProps = Pick<
  ComponentProps<typeof PracticeWorkspace>,
  "content" | "locale" | "metadata"
> & {
  config: unknown;
  lifecycle?: PracticeExerciseLifecycle;
  onArtifactRequest?: (draft: PracticeArtifactDraft) => void;
  observationNote?: {
    prepare: (draft: PracticeArtifactDraft) => SaveArtifactRequest;
    save: (
      request: SaveArtifactRequest,
      retry: boolean,
    ) => Promise<"saved" | "retry" | "rejected">;
  };
  pageLayout?: import("../registry/practiceEngineRegistry.ts").PracticeLayout;
};
