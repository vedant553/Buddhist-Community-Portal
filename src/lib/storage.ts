import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const ALLOWED_EXTENSION_MAP: Record<string, string> = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
};

function getPrivateRoot(): string {
  const configured = process.env.PRIVATE_STORAGE_DIR || "./storage/private";
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
}

function assertSafeKey(storageKey: string): string {
  const normalized = storageKey.replace(/\\/g, "/");
  if (
    !normalized ||
    normalized.includes("..") ||
    path.isAbsolute(normalized)
  ) {
    throw new Error("Invalid private storage key");
  }
  const root = getPrivateRoot();
  const resolved = path.resolve(/*turbopackIgnore: true*/ root, normalized);
  if (!resolved.startsWith(root + path.sep) && resolved !== root) {
    throw new Error("Storage path escapes private directory");
  }
  return resolved;
}

export async function savePrivateCasteCertificate(
  fileBuffer: Buffer,
  mimeType: string,
): Promise<string> {
  const ext = ALLOWED_EXTENSION_MAP[mimeType] ?? ".bin";
  const key = path.posix.join(
    "caste-certificates",
    `${new Date().getFullYear()}`,
    `${crypto.randomUUID()}${ext}`,
  );

  // Skip local filesystem writes on read-only serverless platforms (e.g. Vercel);
  // the raw bytes are also persisted in PostgreSQL via Member.casteCertData.
  if (process.env.VERCEL) {
    return key;
  }

  try {
    const fullPath = assertSafeKey(key);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, fileBuffer);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== "EROFS" && code !== "EACCES" && code !== "EPERM") {
      throw err;
    }
  }
  return key;
}

export async function readPrivateFile(storageKey: string): Promise<Buffer> {
  const fullPath = assertSafeKey(storageKey);
  return fs.readFile(fullPath);
}

export async function saveTransparencyFile(
  fileBuffer: Buffer,
  originalName: string,
): Promise<string> {
  const ext = path.extname(originalName).toLowerCase() || ".pdf";
  const safeSlug = path
    .basename(originalName, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .slice(0, 48);
  const filename = `${safeSlug || "document"}-${Date.now()}${ext}`;
  const publicDir = path.resolve(process.cwd(), "public", "uploads", "docs");
  await fs.mkdir(publicDir, { recursive: true });
  await fs.writeFile(path.join(publicDir, filename), fileBuffer);
  return `/uploads/docs/${filename}`;
}
