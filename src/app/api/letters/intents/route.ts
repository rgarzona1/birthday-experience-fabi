import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";

import { deriveCompletionToken, getRequesterHash, hasSameOrigin, isSupabaseUniqueViolation, jsonError, noStoreHeaders, consumeSubmissionRateLimit, hashCompletionToken, readJsonLimited, PayloadTooLargeError } from "@/lib/submission-security";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { idempotencyKeySchema, letterSubmissionSchema } from "@/lib/submission-validation";

type SubmissionIntent = {
  id: string;
  requester_hash: string;
  sender_name: string;
  relationship: string | null;
  message: string;
  media_manifest: Array<{
    object_path: string;
    media_type: string;
    size_bytes: number;
    position: number;
  }>;
  status: "uploading" | "completed";
  letter_id: string | null;
  expires_at: string;
};

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) return jsonError("Solicitud no permitida.", 403);

  const idempotencyKey = idempotencyKeySchema.safeParse(request.headers.get("idempotency-key"));
  if (!idempotencyKey.success) return jsonError("La solicitud no tiene una clave de idempotencia válida.", 400);

  let input: unknown;
  try {
    input = await readJsonLimited(request, 16_384);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) return jsonError("La solicitud es demasiado grande.", 413);
    return jsonError("El cuerpo de la solicitud no es JSON válido.", 400);
  }

  const parsed = letterSubmissionSchema.safeParse(input);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Los datos de la carta no son válidos." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  try {
    const requesterHash = getRequesterHash(request);
    if (!requesterHash) return jsonError("No fue posible verificar la conexión de forma segura.", 503);

    const admin = getSupabaseAdmin();
    const { data: previousIntent, error: lookupError } = await admin
      .from("letter_submission_intents")
      .select("id, requester_hash, sender_name, relationship, message, media_manifest, status, letter_id, expires_at")
      .eq("idempotency_key", idempotencyKey.data)
      .maybeSingle();
    if (lookupError) throw new Error("Could not look up submission intent.", { cause: lookupError });

    let intent: SubmissionIntent;
    if (previousIntent) {
      intent = previousIntent as SubmissionIntent;
      if (intent.requester_hash !== requesterHash) return jsonError("La solicitud no existe o expiró.", 404);
      if (intent.status === "completed") {
        return Response.json({ completed: true }, { headers: noStoreHeaders });
      }
      if (Date.parse(intent.expires_at) <= Date.now()) return jsonError("La solicitud expiró. Vuelve a preparar la carta.", 410);

      const sameDraft = intent.sender_name === parsed.data.name
        && (intent.relationship ?? "") === parsed.data.relationship
        && intent.message === parsed.data.message
        && intent.media_manifest.length === parsed.data.files.length
        && intent.media_manifest.every((item, position) =>
          item.position === position
          && item.media_type === parsed.data.files[position].type
          && item.size_bytes === parsed.data.files[position].size);
      if (!sameDraft) return jsonError("La carta cambió. Inicia una nueva vista previa antes de enviarla.", 409);
    } else {
      const withinLimit = await consumeSubmissionRateLimit(requesterHash);
      if (!withinLimit) return jsonError("Se alcanzó el límite temporal de envíos. Intenta nuevamente más tarde.", 429);

      const intentId = randomUUID();
      const manifest = parsed.data.files.map((file, position) => ({
        object_path: `${intentId}/${randomUUID()}`,
        media_type: file.type,
        size_bytes: file.size,
        position,
      }));
      const completionToken = deriveCompletionToken(intentId);
      const { data, error: insertError } = await admin
        .from("letter_submission_intents")
        .insert({
          id: intentId,
          idempotency_key: idempotencyKey.data,
          requester_hash: requesterHash,
          finish_token_hash: hashCompletionToken(completionToken),
          sender_name: parsed.data.name,
          relationship: parsed.data.relationship || null,
          message: parsed.data.message,
          media_manifest: manifest,
        })
        .select("id, requester_hash, sender_name, relationship, message, media_manifest, status, letter_id, expires_at")
        .single();

      if (insertError && isSupabaseUniqueViolation(insertError)) {
        return jsonError("La solicitud ya está siendo procesada. Reintenta en unos segundos.", 409);
      }
      if (insertError) throw new Error("Could not create submission intent.", { cause: insertError });
      intent = data as SubmissionIntent;
    }

    const bucket = admin.storage.from("letter-media");
    const { data: existingObjects, error: listError } = intent.media_manifest.length
      ? await bucket.list(intent.id, { limit: 10 })
      : { data: [], error: null };
    if (listError) throw new Error("Could not inspect uploaded files.", { cause: listError });

    const existingNames = new Set((existingObjects ?? []).map((object) => object.name));
    const uploads = [];
    for (const file of intent.media_manifest) {
      const objectName = file.object_path.slice(intent.id.length + 1);
      if (existingNames.has(objectName)) continue;
      const { data, error } = await bucket.createSignedUploadUrl(file.object_path);
      if (error) throw new Error("Could not authorize a private upload.", { cause: error });
      uploads.push({ position: file.position, path: file.object_path, token: data.token });
    }

    return Response.json(
      {
        completed: false,
        intentId: intent.id,
        completionToken: deriveCompletionToken(intent.id),
        uploads,
        expiresAt: intent.expires_at,
      },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("Letter upload intent failed.", error instanceof Error ? error.name : "UnknownError");
    return jsonError("No se pudo preparar el envío. Intenta nuevamente.", 500);
  }
}
