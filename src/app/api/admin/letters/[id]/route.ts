import { NextRequest } from "next/server";
import { z } from "zod";

import { isAdmin } from "@/lib/private-access";
import { hasSameOrigin, jsonError, noStoreHeaders, PayloadTooLargeError, readJsonLimited } from "@/lib/submission-security";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const schema = z.object({ status: z.enum(["approved", "archived"]) }).strict();
const idSchema = z.uuid();

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!hasSameOrigin(request)) return jsonError("Solicitud no permitida.", 403);
  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) return jsonError("Recuerdo no encontrado.", 404);
  let input: unknown;
  try {
    input = await readJsonLimited(request, 1024);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) return jsonError("La solicitud es demasiado grande.", 413);
    return jsonError("La solicitud no es válida.", 400);
  }
  const parsed = schema.safeParse(input);
  if (!parsed.success) return jsonError("Estado no válido.", 400);
  try {
    if (!await isAdmin()) return jsonError("No autorizado.", 401);
    const { data, error } = await getSupabaseAdmin().from("letters")
      .update({ moderation_status: parsed.data.status }).eq("id", id).neq("moderation_status", "deleting").select("id").maybeSingle();
    if (error) throw new Error("Could not update letter.", { cause: error });
    if (!data) return jsonError("Recuerdo no encontrado o en eliminación.", 404);
    return Response.json({ updated: true }, { headers: noStoreHeaders });
  } catch (error) {
    console.error("Letter update failed.", error instanceof Error ? error.name : "UnknownError");
    return jsonError("No se pudo actualizar el recuerdo.", 503);
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!hasSameOrigin(request)) return jsonError("Solicitud no permitida.", 403);
  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) return jsonError("Recuerdo no encontrado.", 404);
  try {
    if (!await isAdmin()) return jsonError("No autorizado.", 401);
    const admin = getSupabaseAdmin();
    const { data: letter, error: markError } = await admin.from("letters")
      .update({ moderation_status: "deleting" }).eq("id", id).select("id").maybeSingle();
    if (markError) throw new Error("Could not mark letter for deletion.", { cause: markError });
    if (!letter) return jsonError("Recuerdo no encontrado.", 404);
    const { data: media, error: mediaError } = await admin.from("letter_media").select("object_path").eq("letter_id", id);
    if (mediaError) throw new Error("Could not list letter media.", { cause: mediaError });
    if (media.length) {
      const { error: removeError } = await admin.storage.from("letter-media").remove(media.map((item) => item.object_path));
      if (removeError) throw new Error("Could not remove letter media.", { cause: removeError });
    }
    const { data: removed, error: finishError } = await admin.rpc("finish_letter_deletion", { p_letter_id: id });
    if (finishError || removed !== true) throw new Error("Could not finish letter deletion.", { cause: finishError });
    return Response.json({ deleted: true }, { headers: noStoreHeaders });
  } catch (error) {
    console.error("Letter deletion failed.", error instanceof Error ? error.name : "UnknownError");
    return jsonError("La eliminación no terminó. El recuerdo quedó oculto; vuelve a intentarlo.", 503);
  }
}
