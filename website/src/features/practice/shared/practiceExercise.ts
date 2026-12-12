import type { ComponentProps } from "react";
import type { SaveArtifactRequest } from "../../data-core/dataContracts.ts";
import type { PracticeWorkspace } from "./PracticeWorkspace.tsx";

export type PracticeArtifactDraft = Pick<
  SaveArtifactRequest,
  "artifactType" | "title" | "content"
>;

export type PracticeExerciseProps = Pick<
  ComponentProps<typeof PracticeWorkspace>,
  "content" | "locale" | "metadata"
> & {
  config: unknown;
  onArtifactRequest?: (draft: PracticeArtifactDraft) => void;
};
