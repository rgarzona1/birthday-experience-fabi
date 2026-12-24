import { join } from "node:path";

import { fileTypeFromBuffer } from "file-type";
import mediaInfoFactory from "mediainfo.js";
import type { MediaInfo, MediaInfoResult } from "mediainfo.js";

import { maxPhotoBytes, maxVideoBytes, maxTotalBytes, mediaTypes } from "@/lib/submission-validation";

const mediaInfoWasmPath = join(
  process.cwd(),
  "node_modules",
  "mediainfo.js",
  "dist",
  "MediaInfoModule.wasm",
);

export type VerifiedMedia = {
  object_path: string;
  media_type: typeof mediaTypes[number];
  size_bytes: number;
  duration_seconds: number | null;
  position: number;
};

export class InvalidMediaError extends Error {}

export async function verifyMediaObject(
  objectPath: string,
  declaredType: string,
  expectedSize: number,
  position: number,
  bytes: Buffer,
): Promise<VerifiedMedia> {
  if (!mediaTypes.includes(declaredType as typeof mediaTypes[number])) {
    throw new InvalidMediaError("Unsupported media type.");
  }
  if (bytes.byteLength !== expectedSize || bytes.byteLength === 0) {
    throw new InvalidMediaError("Uploaded file size does not match the submission.");
  }

  const isImage = declaredType.startsWith("image/");
  if (bytes.byteLength > (isImage ? maxPhotoBytes : maxVideoBytes)) {
    throw new InvalidMediaError("Uploaded file exceeds the allowed size.");
  }

  const detected = await fileTypeFromBuffer(bytes);
  if (!detected || detected.mime !== declaredType) {
    throw new InvalidMediaError("Uploaded file content does not match its declared type.");
  }

  let durationSeconds: number | null = null;
  if (!isImage) {
    let mediaInfo: MediaInfo;
    try {
      mediaInfo = await mediaInfoFactory({
        format: "object",
        coverData: false,
        locateFile: () => mediaInfoWasmPath,
      });
    } catch {
      throw new Error("Could not initialize video verification.");
    }
    try {
      const result = await mediaInfo.analyzeData(
        bytes.byteLength,
        (size, offset) => bytes.subarray(offset, offset + size),
      ) as MediaInfoResult;
      const generalTrack = result.media?.track.find((track) => track["@type"] === "General");
      const videoTracks = result.media?.track.filter((track) => track["@type"] === "Video") ?? [];
      const duration = generalTrack?.Duration;
      if (videoTracks.length === 0 || typeof duration !== "number" || !Number.isFinite(duration) || duration <= 0 || duration > 60) {
        throw new InvalidMediaError("Video is invalid or exceeds 60 seconds.");
      }
      durationSeconds = duration;
    } catch (error) {
      if (error instanceof InvalidMediaError) throw error;
      throw new InvalidMediaError("Video content could not be verified.");
    } finally {
      mediaInfo.close();
    }
  }

  return {
    object_path: objectPath,
    media_type: declaredType as typeof mediaTypes[number],
    size_bytes: bytes.byteLength,
    duration_seconds: durationSeconds,
    position,
  };
}

export function verifyTotalMediaSize(media: VerifiedMedia[]) {
  const total = media.reduce((sum, file) => sum + file.size_bytes, 0);
  if (total > maxTotalBytes) throw new InvalidMediaError("Total media size exceeds 100 MB.");
}
