import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_DIRECTORY_SIGNATURE = 0x02014b50;
const LOCAL_HEADER_SIGNATURE = 0x04034b50;
const MAX_EOCD_SEARCH = 65_557;

const normalizeEntryName = (rawName: string): string[] =>
  rawName
    .replace(/\\/g, "/")
    .split("/")
    .filter((segment) => segment.length > 0 && segment !== ".");

/**
 * Minimal ZIP extractor for GitHub source archives. Supports stored and
 * deflated entries, strips the archive's top-level directory, and rejects
 * paths that would escape the destination folder.
 */
export const extractZipArchive = (
  zipPath: string,
  destinationDir: string,
  options: { stripRootDirectory: boolean }
): number => {
  const buffer = fs.readFileSync(zipPath);
  const searchStart = Math.max(0, buffer.length - MAX_EOCD_SEARCH);
  let eocdOffset = -1;
  for (let offset = buffer.length - 22; offset >= searchStart; offset -= 1) {
    if (buffer.readUInt32LE(offset) === EOCD_SIGNATURE) {
      eocdOffset = offset;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error("Archive is not a valid ZIP file.");
  }

  const entryCount = buffer.readUInt16LE(eocdOffset + 10);
  const centralDirectoryOffset = buffer.readUInt32LE(eocdOffset + 16);
  const destinationRoot = path.resolve(destinationDir);
  fs.mkdirSync(destinationRoot, { recursive: true });

  let cursor = centralDirectoryOffset;
  let extractedFiles = 0;

  for (let entryIndex = 0; entryIndex < entryCount; entryIndex += 1) {
    if (cursor + 46 > buffer.length) {
      throw new Error("ZIP central directory is truncated.");
    }
    if (buffer.readUInt32LE(cursor) !== CENTRAL_DIRECTORY_SIGNATURE) {
      throw new Error("ZIP central directory entry is invalid.");
    }

    const compressionMethod = buffer.readUInt16LE(cursor + 10);
    const compressedSize = buffer.readUInt32LE(cursor + 20);
    const fileNameLength = buffer.readUInt16LE(cursor + 28);
    const extraLength = buffer.readUInt16LE(cursor + 30);
    const commentLength = buffer.readUInt16LE(cursor + 32);
    const localHeaderOffset = buffer.readUInt32LE(cursor + 42);
    const fileNameStart = cursor + 46;
    const rawName = buffer
      .subarray(fileNameStart, fileNameStart + fileNameLength)
      .toString("utf8");
    cursor = fileNameStart + fileNameLength + extraLength + commentLength;

    const segments = normalizeEntryName(rawName);
    if (segments.some((segment) => segment === "..")) {
      throw new Error("Archive contains an unsafe path.");
    }
    const relativeSegments = options.stripRootDirectory
      ? segments.slice(1)
      : segments;
    if (relativeSegments.length === 0 || rawName.endsWith("/")) {
      continue;
    }

    const targetPath = path.resolve(destinationRoot, ...relativeSegments);
    if (
      targetPath !== destinationRoot &&
      !targetPath.startsWith(`${destinationRoot}${path.sep}`)
    ) {
      throw new Error("Archive contains an unsafe path.");
    }

    if (localHeaderOffset + 30 > buffer.length) {
      throw new Error("ZIP local header is truncated.");
    }
    if (buffer.readUInt32LE(localHeaderOffset) !== LOCAL_HEADER_SIGNATURE) {
      throw new Error("ZIP local header is invalid.");
    }
    const localNameLength = buffer.readUInt16LE(localHeaderOffset + 26);
    const localExtraLength = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart =
      localHeaderOffset + 30 + localNameLength + localExtraLength;
    const dataEnd = dataStart + compressedSize;
    if (dataEnd > buffer.length) {
      throw new Error("ZIP entry data is truncated.");
    }
    const compressed = buffer.subarray(dataStart, dataEnd);

    let output: Buffer;
    if (compressionMethod === 0) {
      output = Buffer.from(compressed);
    } else if (compressionMethod === 8) {
      output = zlib.inflateRawSync(compressed);
    } else {
      throw new Error(
        `ZIP entry uses unsupported compression method ${compressionMethod}.`
      );
    }

    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, output);
    extractedFiles += 1;
  }

  return extractedFiles;
};
