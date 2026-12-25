import { NextRequest } from "next/server";
import { z } from "zod";

import { hashRecipientPassword, isAdmin } from "@/lib/private-access";
import { hasSameOrigin, jsonError, noStoreHeaders, PayloadTooLargeError, readJsonLimited } from "@/lib/submission-security";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const schema = z.object({ password: z.string().min(12).max(256) }).strict();

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) return jsonError("Solicitud no permitida.", 403);
  let input: unknown;
  try {
    input = await readJsonLimited(request, 4096);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) return jsonError("La solicitud es demasiado grande.", 413);
    return jsonError("La solicitud no es válida.", 400);
  }
  const parsed = schema.safeParse(input);
  if (!parsed.success) return jsonError("La contraseña debe tener entre 12 y 256 caracteres.", 400);
  try {
    if (!await isAdmin()) return jsonError("No autorizado.", 401);
    const passwordHash = await hashRecipientPassword(parsed.data.password);
    const { error } = await getSupabaseAdmin().from("recipient_access_settings")
      .upsert({ id: true, password_hash: passwordHash, updated_at: new Date().toISOString() });
    if (error) throw new Error("Could not update recipient password.", { cause: error });
    return Response.json({ updated: true }, { headers: noStoreHeaders });
  } catch (error) {
    console.error("Recipient password update failed.", error instanceof Error ? error.name : "UnknownError");
    return jsonError("No se pudo actualizar la contraseña.", 503);
  }
}
