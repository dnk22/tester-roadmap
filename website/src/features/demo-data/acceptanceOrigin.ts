type BuildEnvironment = Partial<
  Record<
    | "VERCEL"
    | "VERCEL_ENV"
    | "VERCEL_GIT_COMMIT_REF"
    | "VERCEL_URL"
    | "VERCEL_BRANCH_URL"
    | "VERCEL_PROJECT_PRODUCTION_URL"
    | "TESTERLAB_LOCAL_ACCEPTANCE_ORIGIN",
    string
  >
>;

export function resolveAcceptanceOrigin(env: BuildEnvironment): string | null {
  if (env.VERCEL === "1") {
    const host = env.VERCEL_URL;
    if (
      env.VERCEL_ENV !== "preview" ||
      env.VERCEL_GIT_COMMIT_REF !== "feat/be-02-user-data" ||
      !host ||
      !/^[a-z0-9-]+\.vercel\.app$/.test(host) ||
      host === env.VERCEL_BRANCH_URL ||
      host === env.VERCEL_PROJECT_PRODUCTION_URL ||
      ["tester-lab.vercel.app", "tester-lab-dev.vercel.app"].includes(host) ||
      host.includes("-git-")
    )
      return null;
    return `https://${host}`;
  }
  const local = env.TESTERLAB_LOCAL_ACCEPTANCE_ORIGIN;
  if (
    env.VERCEL_ENV ||
    !local ||
    !/^http:\/\/127\.0\.0\.1:\d{4,5}$/.test(local)
  )
    return null;
  try {
    return new URL(local).origin === local ? local : null;
  } catch {
    return null;
  }
}
