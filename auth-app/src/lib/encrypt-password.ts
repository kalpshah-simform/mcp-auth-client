type ForgeModule = typeof import("node-forge");

let forgePromise: Promise<ForgeModule> | null = null;

function loadForge() {
  if (!forgePromise) {
    forgePromise = import("node-forge");
  }

  return forgePromise;
}

export async function encryptPassword(password: string): Promise<string> {
  const publicKeyPem = import.meta.env.VITE_ENCRYPTION_PUBLIC_KEY;

  if (!publicKeyPem) {
    throw new Error("Public key not found in environment variables");
  }

  const forgeModule = await loadForge();
  const forge = forgeModule;
  const formattedPublicKey = publicKeyPem.replace(/\\n/g, "\n");
  const rsaPublicKey = forge.pki.publicKeyFromPem(formattedPublicKey);
  const encrypted = rsaPublicKey.encrypt(password, "RSA-OAEP", {
    md: forge.md.sha256.create(),
  });

  return forge.util.encode64(encrypted);
}
