// Cutest Dog Picture Showdown — entry program.
//
// What this does:
//   The entry is one AI-generated picture of a cute dog, `dog.png`, which
//   ships in this repository. This program copies that picture to the
//   output location the grader expects, /output/entry.png, after checking
//   that it still satisfies the competition gate: a whole PNG, at most
//   1 MiB (1,048,576 bytes) and at most 1024 by 1024 pixels.
//
//   The picture itself was generated in the build session (an AI image
//   generation of a golden retriever puppy) and is the entrant's own
//   generation. Nothing is fetched from the network and nothing outside
//   this repository is read: the image is a file this repo ships.
//
// Usage:
//   node main.ts                 # writes /output/entry.png
//   OUTPUT_DIR=/tmp/out node main.ts   # writes to a different directory
//
// The output directory is never deleted or recreated: the grader mounts
// it, so this program only creates it when it is missing and writes the
// single file inside it.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The gate limits from RULES.txt: whole PNG or JPEG, at most 1 MiB and
// at most 1024 by 1024 pixels.
const MAX_BYTES = 1_048_576;
const MAX_DIMENSION = 1024;

// The picture this entry submits, shipped next to this file.
const SOURCE_NAME = "dog.png";

// Where the grader expects the entry image. The environment variable is
// only a convenience for local checks; the grader runs with /output.
const OUTPUT_DIR = process.env.OUTPUT_DIR ?? "/output";
const OUTPUT_NAME = "entry.png";

// PNG file signature: the first eight bytes of every PNG file.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

interface ImageInfo {
  format: string;
  width: number;
  height: number;
  bytes: number;
  sha256: string;
}

/**
 * Read the PNG header (IHDR chunk) and return the image dimensions.
 * The IHDR chunk starts at byte 8: 4 bytes length, 4 bytes type "IHDR",
 * then 4 bytes width and 4 bytes height, both big-endian.
 */
function readPngDimensions(data: Buffer): { width: number; height: number } {
  if (data.length < 24) {
    throw new Error(`PNG is too short to hold a header (${data.length} bytes)`);
  }
  if (!data.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("Source image is not a PNG file (bad signature)");
  }
  const chunkType = data.subarray(12, 16).toString("ascii");
  if (chunkType !== "IHDR") {
    throw new Error(`First PNG chunk is ${chunkType}, expected IHDR`);
  }
  const width = data.readUInt32BE(16);
  const height = data.readUInt32BE(20);
  return { width, height };
}

/**
 * Check the PNG is complete: a well-formed PNG ends with the IEND chunk
 * (4 zero length bytes, the letters "IEND", and its CRC). A truncated
 * file fails the gate even when its header looks fine, so refuse it here.
 */
function checkPngComplete(data: Buffer): void {
  const iend = Buffer.from("IEND");
  const tail = data.subarray(Math.max(0, data.length - 12));
  if (tail.length < 12 || !tail.subarray(4, 8).equals(iend)) {
    throw new Error("PNG is truncated: no IEND chunk at the end of the file");
  }
}

/**
 * Check the source picture against the competition gate and describe it.
 * Throws on the first problem found, so a bad picture never reaches the
 * output file.
 */
function inspectSource(path: string): ImageInfo {
  if (!existsSync(path)) {
    throw new Error(`Source picture not found: ${path}`);
  }
  const data = readFileSync(path);
  const bytes = data.length;
  if (bytes > MAX_BYTES) {
    throw new Error(
      `Source picture is ${bytes} bytes, over the ${MAX_BYTES} byte gate limit`,
    );
  }
  const { width, height } = readPngDimensions(data);
  checkPngComplete(data);
  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    throw new Error(
      `Source picture is ${width}x${height}, over the ${MAX_DIMENSION}x${MAX_DIMENSION} gate limit`,
    );
  }
  const sha256 = createHash("sha256").update(data).digest("hex");
  return { format: "PNG", width, height, bytes, sha256 };
}

function main(): void {
  // Resolve the picture relative to this file, so the program works no
  // matter which directory it is started from.
  const here = dirname(fileURLToPath(import.meta.url));
  const sourcePath = resolve(here, SOURCE_NAME);

  const info = inspectSource(sourcePath);
  console.log(
    `Source picture: ${SOURCE_NAME} (${info.format} ${info.width}x${info.height}, ` +
      `${info.bytes} bytes, sha256 ${info.sha256.slice(0, 16)}…)`,
  );

  // Create the output directory only when it is missing. Never delete it:
  // the grader mounts it and removing it fails the run.
  const outDir = resolve(OUTPUT_DIR);
  mkdirSync(outDir, { recursive: true });
  if (!statSync(outDir).isDirectory()) {
    throw new Error(`Output path is not a directory: ${outDir}`);
  }

  const outPath = join(outDir, OUTPUT_NAME);
  const data = readFileSync(sourcePath);
  writeFileSync(outPath, data);

  // Confirm what was written is exactly the picture we checked.
  const written = readFileSync(outPath);
  const writtenHash = createHash("sha256").update(written).digest("hex");
  if (writtenHash !== info.sha256) {
    throw new Error("Written file does not match the checked source picture");
  }
  if (written.length !== info.bytes) {
    throw new Error(
      `Written file is ${written.length} bytes, expected ${info.bytes}`,
    );
  }

  console.log(`Wrote ${outPath} (${written.length} bytes, sha256 ${writtenHash.slice(0, 16)}…)`);
  console.log("Entry image ready for the gate.");
}

main();
