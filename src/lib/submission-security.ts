import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

import { getSupabaseAdmin, getSupabaseServiceSecret } from "@/lib/supabase/admin";

export const noStoreHeaders = { "Cache-Control": "no-store" } as const;

export class PayloadTooLargeError extends Error {}

export async function readJsonLimited(request: NextRequest, maxBytes: number): Promise<unknown> {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw new PayloadTooLargeError();
  }

  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError("Missing request body.");

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel();
      throw new PayloadTooLargeError();
    }
    chunks.push(value);
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(body)) as unknown;
}

export function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: noStoreHeaders });
}

export function hasSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function getRequesterAddress(request: NextRequest) {
  if (process.env.NODE_ENV === "production"
    && (process.env.VERCEL !== "1" || !request.headers.get("x-vercel-id"))) {
    return null;
  }

  const forwardedAddresses = request.headers.get("x-forwarded-for")
    ?.split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  const address = forwardedAddresses?.at(-1);
  if (address) return address;
  return process.env.NODE_ENV === "development" ? "127.0.0.1" : null;
}

export function getRequesterHash(request: NextRequest) {
  const address = getRequesterAddress(request);
  if (!address) return null;
  return createHmac("sha256", getSupabaseServiceSecret()).update(address).digest("hex");
}

export function hashCompletionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function deriveCompletionToken(intentId: string) {
  return createHmac("sha256", getSupabaseServiceSecret())
    .update(`letter-submission:${intentId}`)
    .digest("hex");
}

export function tokenMatches(provided: string, expectedHash: string) {
  const providedHash = Buffer.from(hashCompletionToken(provided), "hex");
  const storedHash = Buffer.from(expectedHash, "hex");
  return providedHash.length === storedHash.length && timingSafeEqual(providedHash, storedHash);
}

export async function consumeSubmissionRateLimit(requesterHash: string) {
  const { data, error } = await getSupabaseAdmin().rpc(
    "consume_letter_submission_rate_limit",
    { p_requester_hash: requesterHash },
  );
  if (error) throw new Error("Could not verify submission rate limit.", { cause: error });
  return data === true;
}

export function isSupabaseUniqueViolation(error: { code?: string }) {
  return error.code === "23505";
}
