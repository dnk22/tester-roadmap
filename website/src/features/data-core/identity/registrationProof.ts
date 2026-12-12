export type RegistrationProof = { proof: string; hash: string };

export async function createRegistrationProof(): Promise<RegistrationProof> {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const proof = btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
  const binary = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(proof),
  );
  const hash = [...new Uint8Array(binary)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return { proof, hash };
}
