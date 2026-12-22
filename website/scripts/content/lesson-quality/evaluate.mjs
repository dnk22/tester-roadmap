import { artifactIdentity, matchesArtifact } from "./artifact.mjs";
import { checkReceipt } from "./evidence.mjs";

export async function evaluateUnit({
  unit,
  inspected,
  fingerprint,
  receipt,
  reader,
  candidate,
  getArtifact,
}) {
  const restricted = unit.lesson.status === "draft";
  const problems = checkReceipt(
    unit,
    fingerprint,
    inspected.rendered,
    receipt,
    reader,
    candidate,
    { restricted },
  );
  inspected.issues.push(...problems);
  if (!problems.length) {
    try {
      const manifest = await getArtifact(artifactIdentity(receipt.artifact));
      if (
        !matchesArtifact(
          manifest,
          unit,
          fingerprint,
          inspected.rendered,
          receipt,
          { restricted },
        )
      )
        inspected.issues.push(
          "CP-QG08: linked artifact lacks exact complete browser outcomes or matching evidence files.",
        );
      else inspected.reviewArtifact = receipt.artifact;
    } catch (error) {
      inspected.issues.push(
        "CP-QG08: linked artifact could not be verified. " + error.message,
      );
    }
  }
  return (inspected.result = inspected.issues.length ? "FAIL" : "MACHINE_PASS");
}
