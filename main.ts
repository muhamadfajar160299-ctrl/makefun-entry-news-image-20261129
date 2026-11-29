import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// The PNG magic signature: 89 50 4E 47 0D 0A 1A 0A.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// Resolve the image from this script's own location, not the process working
// directory: the grader runs `node /bot/main.ts` with cwd `/`, so a bare
// relative path would never find the file.
const entryPath = fileURLToPath(new URL("./entry.png", import.meta.url));

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

if (!existsSync(entryPath)) {
  throw new Error("entry.png is missing from the repository root");
}
const image = readFileSync(entryPath);
if (image.length < PNG_MAGIC.length || !image.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC)) {
  throw new Error("entry.png is not a genuine PNG file (bad magic signature)");
}
const imageBytes = image.length;
const imageSha256 = createHash("sha256").update(image).digest("hex");

mkdirSync(outDir, { recursive: true });
copyFileSync(entryPath, join(outDir, "entry.png"));
const dossier = {
  schema: "makefun/dossier/v1",
  cover: 0,
  images: [{ file: "entry.png", kind: "image", bytes: imageBytes, sha256: imageSha256 }],
};
writeFileSync(join(outDir, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
