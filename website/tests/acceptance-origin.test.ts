import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveAcceptanceOrigin } from "../src/features/demo-data/acceptanceOrigin.ts";

const feature = {
  VERCEL: "1",
  VERCEL_ENV: "preview",
  VERCEL_GIT_COMMIT_REF: "feat/be-02-user-data",
  VERCEL_URL: "tester-lab-abcd12345-team.vercel.app",
  VERCEL_BRANCH_URL: "tester-lab-git-feat-be-02-team.vercel.app",
  VERCEL_PROJECT_PRODUCTION_URL: "tester-lab.vercel.app",
};

test("data rollout is limited to the immutable feature Preview URL", () => {
  assert.equal(
    resolveAcceptanceOrigin(feature),
    `https://${feature.VERCEL_URL}`,
  );
  for (const override of [
    { VERCEL_ENV: "production" },
    { VERCEL_GIT_COMMIT_REF: "dev" },
    { VERCEL_URL: feature.VERCEL_BRANCH_URL },
    { VERCEL_URL: feature.VERCEL_PROJECT_PRODUCTION_URL },
    { VERCEL_URL: "tester-lab-dev.vercel.app" },
    { VERCEL_URL: "example.org" },
    { VERCEL_URL: "" },
  ])
    assert.equal(resolveAcceptanceOrigin({ ...feature, ...override }), null);
});

test("loopback acceptance is explicit and never enabled in Vercel builds", () => {
  assert.equal(resolveAcceptanceOrigin({}), null);
  for (const origin of [
    "https://tester-lab-dev.vercel.app",
    "http://127.0.0.1:99999",
    "http://127.0.0.1:4321/path",
  ])
    assert.equal(
      resolveAcceptanceOrigin({ TESTERLAB_LOCAL_ACCEPTANCE_ORIGIN: origin }),
      null,
    );
  const local = { TESTERLAB_LOCAL_ACCEPTANCE_ORIGIN: "http://127.0.0.1:4321" };
  assert.equal(
    resolveAcceptanceOrigin(local),
    local.TESTERLAB_LOCAL_ACCEPTANCE_ORIGIN,
  );
  assert.equal(resolveAcceptanceOrigin({ ...local, VERCEL: "1" }), null);
});
