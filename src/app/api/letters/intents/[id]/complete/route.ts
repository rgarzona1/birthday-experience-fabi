import { NextRequest } from "next/server";
import { z } from "zod";

import { InvalidMediaError, verifyMediaObject, verifyTotalMediaSize, type VerifiedMedia } from "@/lib/media-validation";
import { completionSchema, intentIdSchema } from "@/lib/submission-validation";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { deriveCompletionToken, hashCompletionToken, hasSameOrigin, jsonError, noStoreHeaders, tokenMatches, readJsonLimited, PayloadTooLargeError } from "@/lib/submission-security";

export const maxDuration = 60;

const manifestSchema = z.array(z.object({
  object_path: z.string().min(1).max(512),
  media_type: z.string(),
  size_bytes: z.number().int().positive(),
  position: z.number().int().min(0).max(4),
})).max(5);

type Intent = {
  id: string;
  finish_token_hash: string;
  media_manifest: unknown;
  status: "uploading" | "completed";
  letter_id: string | null;
  expires_at: string;
};

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!hasSameOrigin(request)) return jsonError("Solicitud no permitida.", 403);

  const { id } = await context.params;
  const parsedId = intentIdSchema.safeParse(id);
  if (!parsedId.success) return jsonError("La solicitud no existe.", 404);

  let body: unknown;
  let pathsToClean: string[] = [];
  try {
    body = await readJsonLimited(request, 2_048);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) return jsonError("La solicitud es demasiado grande.", 413);
    return jsonError("El cuerpo de la solicitud no es JSON válido.", 400);
  }
  const parsedBody = completionSchema.safeParse(body);
  if (!parsedBody.success) return jsonError("La autorización del envío no es válida.", 400);

  try {
    const admin = getSupabaseAdmin();
    const { data, error: lookupError } = await admin
      .from("letter_submission_intents")
      .select("id, finish_token_hash, media_manifest, status, letter_id, expires_at")
      .eq("id", parsedId.data)
      .maybeSingle();
    if (lookupError) throw new Error("Could not load submission intent.", { cause: lookupError });
    if (!data) return jsonError("La solicitud no existe o expiró.", 404);

    const intent = data as Intent;
    const completionToken = deriveCompletionToken(intent.id);
    if (!tokenMatches(parsedBody.data.completionToken, intent.finish_token_hash)
      || parsedBody.data.completionToken !== completionToken) {
      return jsonError("La autorización del envío no es válida.", 403);
    }
    if (intent.status === "completed" && intent.letter_id) {
      return Response.json({ completed: true }, { headers: noStoreHeaders });
    }
    if (Date.parse(intent.expires_at) <= Date.now()) return jsonError("La solicitud expiró. Vuelve a preparar la carta.", 410);

    const { data: claimed, error: claimError } = await admin.rpc(
      "claim_letter_submission_verification",
      { p_intent_id: intent.id },
    );
    if (claimError) throw new Error("Could not claim media verification attempt.", { cause: claimError });
    if (claimed !== true) return jsonError("Se agotaron los intentos de verificación. Prepara una nueva carta.", 429);

    const manifestResult = manifestSchema.safeParse(intent.media_manifest);
    if (!manifestResult.success) throw new Error("Submission intent has an invalid media manifest.");
    pathsToClean = manifestResult.data.map((item) => item.object_path);

    const storage = admin.storage.from("letter-media");
    const verified: VerifiedMedia[] = [];
    for (const item of manifestResult.data) {
      const folder = item.object_path.slice(0, item.object_path.lastIndexOf("/"));
      const filename = item.object_path.slice(item.object_path.lastIndexOf("/") + 1);
      const { data: objects, error: listError } = await storage.list(folder, { limit: 10 });
      if (listError) throw new Error("Could not inspect uploaded files.", { cause: listError });
      if (!objects?.some((object) => object.name === filename)) {
        return jsonError("Falta completar la carga de uno o más archivos.", 409);
      }

      const { data: blob, error: downloadError } = await storage.download(item.object_path);
      if (downloadError) throw new Error("Could not inspect uploaded file bytes.", { cause: downloadError });
      const bytes = Buffer.from(await blob.arrayBuffer());
      verified.push(await verifyMediaObject(
        item.object_path,
        item.media_type,
        item.size_bytes,
        item.position,
        bytes,
      ));
    }
    verifyTotalMediaSize(verified);

    const { error: finalizeError } = await admin.rpc("finalize_letter_submission", {
      p_intent_id: intent.id,
      p_finish_token_hash: hashCompletionToken(parsedBody.data.completionToken),
      p_verified_media: verified,
    });
    if (finalizeError) throw new Error("Could not finalize letter submission.", { cause: finalizeError });

    return Response.json({ completed: true }, { headers: noStoreHeaders });
  } catch (error) {
    console.error("Letter submission finalization failed.", error instanceof Error ? error.name : "UnknownError");
    if (error instanceof InvalidMediaError) {
      if (pathsToClean.length > 0) {
        const admin = getSupabaseAdmin();
        const { error: removeError } = await admin.storage.from("letter-media").remove(pathsToClean);
        if (removeError) {
          console.error("Invalid upload cleanup failed.", removeError.name);
          return jsonError("No se pudo retirar un archivo no válido. Contacta con soporte.", 500);
        }
      }
      const { error: deleteError } = await getSupabaseAdmin()
        .from("letter_submission_intents")
        .delete()
        .eq("id", parsedId.data)
        .eq("status", "uploading");
      if (deleteError) {
        console.error("Invalid submission intent cleanup failed.", deleteError.code ?? "UnknownError");
        return jsonError("No se pudo retirar la carga no válida. Intenta nuevamente.", 500);
      }
      return jsonError("Uno de los archivos no cumple los requisitos. Vuelve a seleccionar tus archivos.", 400);
    }
    return jsonError("No se pudo completar el envío. Puedes intentarlo nuevamente.", 500);
  }
}
