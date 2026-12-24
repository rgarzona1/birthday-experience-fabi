import { z } from "zod";

export const mediaTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
  "video/quicktime",
] as const;

export const maxFiles = 5;
export const maxPhotoBytes = 15_000_000;
export const maxVideoBytes = 50_000_000;
export const maxTotalBytes = 100_000_000;

export const letterSubmissionSchema = z.object({
  name: z.string().trim().min(1).max(100),
  relationship: z.string().trim().max(100).optional().default(""),
  message: z.string().trim().min(10).max(2000),
  files: z.array(z.object({
    type: z.enum(mediaTypes),
    size: z.number().int().positive(),
  })).max(maxFiles),
}).strict().superRefine((submission, context) => {
  let total = 0;
  submission.files.forEach((file, position) => {
    const image = file.type.startsWith("image/");
    const maximum = image ? maxPhotoBytes : maxVideoBytes;
    total += file.size;
    if (file.size > maximum) {
      context.addIssue({
        code: "custom",
        path: ["files", position, "size"],
        message: image ? "Cada foto debe pesar como máximo 15 MB." : "Cada video debe pesar como máximo 50 MB.",
      });
    }
  });
  if (total > maxTotalBytes) {
    context.addIssue({
      code: "custom",
      path: ["files"],
      message: "Los archivos no pueden superar 100 MB en total.",
    });
  }
});

export const intentIdSchema = z.string().uuid();
export const idempotencyKeySchema = z.string().uuid();
export const completionSchema = z.object({
  completionToken: z.string().regex(/^[0-9a-f]{64}$/),
}).strict();
