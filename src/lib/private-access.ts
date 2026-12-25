import "server-only";

import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

import { birthdayConfig } from "@/config/birthday";
import { getRequesterHash } from "@/lib/submission-security";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const sessionTtl = 60 * 60;

type AdminSession = { accessToken: string };
type RecipientSession = { passwordVersion: string };

function derivePassword(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (error, derived) => {
      if (error) reject(error);
      else resolve(derived);
    });
  });
}

function sessionOptions(cookieName: string) {
  const password = process.env.PRIVATE_SESSION_SECRET;
  if (!password || password.length < 32) throw new Error("Private session secret is not configured.");
  return {
    cookieName,
    password,
    ttl: sessionTtl,
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" as const, path: "/" },
    onUnsealError(reason: string) {
      if (reason !== "expired") console.warn("Private session could not be verified.", reason);
    },
  };
}

export async function adminSession() {
  return getIronSession<AdminSession>(await cookies(), sessionOptions("birthday_admin"));
}

export async function recipientSession() {
  return getIronSession<RecipientSession>(await cookies(), sessionOptions("birthday_recipient"));
}

export function authClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (url !== "https://zppvoxyqvdaeqmfwepww.supabase.co" || !key) {
    throw new Error("Supabase authentication is not configured.");
  }
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
}

export async function isAdmin() {
  const session = await adminSession();
  if (!session.accessToken) return false;
  const allowedId = process.env.ADMIN_USER_ID;
  if (!allowedId) throw new Error("Administrator is not configured.");
  const { data, error } = await authClient().auth.getUser(session.accessToken);
  if (error) {
    if (error.status === 401 || error.status === 403) return false;
    throw new Error("Could not verify administrator session.", { cause: error });
  }
  return data.user?.id === allowedId;
}

export async function consumePrivateAccessLimit(request: NextRequest, scope: "admin" | "recipient") {
  const requesterHash = getRequesterHash(request);
  if (!requesterHash) throw new Error("Trusted requester address is unavailable.");
  const { data, error } = await getSupabaseAdmin().rpc("consume_private_access_rate_limit", {
    p_scope: scope,
    p_requester_hash: requesterHash,
  });
  if (error) throw new Error("Could not verify private access limit.", { cause: error });
  return data === true;
}

export async function hashRecipientPassword(password: string) {
  const salt = randomBytes(16);
  const derived = await derivePassword(password, salt);
  return `scrypt-v1:${salt.toString("hex")}:${derived.toString("hex")}`;
}

export async function verifyRecipientPassword(password: string, encoded: string) {
  const parts = encoded.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt-v1"
    || !/^[0-9a-f]{32}$/.test(parts[1]) || !/^[0-9a-f]{128}$/.test(parts[2])) {
    throw new Error("Recipient password hash is invalid.");
  }
  const expected = Buffer.from(parts[2], "hex");
  const actual = await derivePassword(password, Buffer.from(parts[1], "hex"));
  return timingSafeEqual(actual, expected);
}

export async function recipientPasswordHash() {
  const { data, error } = await getSupabaseAdmin().from("recipient_access_settings")
    .select("password_hash").eq("id", true).maybeSingle();
  if (error) throw new Error("Could not load recipient access settings.", { cause: error });
  return data?.password_hash as string | undefined;
}

export function passwordVersion(hash: string) {
  return createHash("sha256").update(hash).digest("hex");
}

export function isRevealed() {
  return Date.now() >= Date.parse(birthdayConfig.revealAt);
}

export async function isRecipient() {
  if (!isRevealed()) return false;
  const session = await recipientSession();
  if (!session.passwordVersion) return false;
  const hash = await recipientPasswordHash();
  return Boolean(hash && session.passwordVersion === passwordVersion(hash));
}
