type VisibilityEnvironment = Readonly<Record<string, string | undefined>>;

/**
 * Normal builds fail closed; only local Astro dev and the exact DEV preview
 * deployment may render authored drafts. Never use a client-side toggle.
 */
export function allowDraftVisibility(
  command: string,
  env: VisibilityEnvironment,
): boolean {
  if (env.VERCEL === "1" || env.VERCEL_ENV || env.VERCEL_GIT_COMMIT_REF) {
    return (
      command === "build" &&
      env.VERCEL === "1" &&
      env.VERCEL_ENV === "preview" &&
      env.VERCEL_GIT_COMMIT_REF === "dev"
    );
  }
  return command === "dev" && env.CI !== "true" && env.CI !== "1";
}

export function isContentVisible(status: string, includeDrafts: boolean) {
  return status === "published" || (includeDrafts && status === "draft");
}
