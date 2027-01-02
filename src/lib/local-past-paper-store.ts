import { mkdir, readFile, unlink, writeFile } from "fs/promises";
import path from "path";

/**
 * Development-only fallback storage for uploaded past-paper PDFs when
 * PostgreSQL is offline or unreachable. Metadata always lives in
 * `data/admin-overrides.json`; the binary is stored alongside it.
 */
export function localPastPaperDir(): string {
  return path.join(process.cwd(), "data", "past-paper-files");
}

function safeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, "_");
}

export function localPastPaperPath(id: string): string {
  return path.join(localPastPaperDir(), `${safeId(id)}.pdf`);
}

export async function writeLocalPastPaperFile(id: string, bytes: Uint8Array): Promise<void> {
  await mkdir(localPastPaperDir(), { recursive: true });
  await writeFile(localPastPaperPath(id), bytes);
}

export async function readLocalPastPaperFile(id: string): Promise<Uint8Array | null> {
  try {
    const buf = await readFile(localPastPaperPath(id));
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

export async function deleteLocalPastPaperFile(id: string): Promise<void> {
  await unlink(localPastPaperPath(id)).catch(() => {
    // ignore missing file
  });
}
