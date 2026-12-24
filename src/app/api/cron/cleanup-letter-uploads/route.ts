import { timingSafeEqual } from "node:crypto";
import { NextRequest } from "next/server";

import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { jsonError, noStoreHeaders } from "@/lib/submission-security";

export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");
  if (!secret) return jsonError("La tarea de limpieza no está configurada.", 503);
  if (!authorization?.startsWith("Bearer ")) return jsonError("No autorizado.", 401);

  const provided = Buffer.from(authorization.slice(7));
  const expected = Buffer.from(secret);
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return jsonError("No autorizado.", 401);
  }

  try {
    const admin = getSupabaseAdmin();
    const { data: expired, error: lookupError } = await admin
      .from("letter_submission_intents")
      .select("id")
      .eq("status", "uploading")
      .lt("expires_at", new Date().toISOString())
      .order("expires_at", { ascending: true })
      .limit(100);
    if (lookupError) throw new Error("Could not list expired upload intents.", { cause: lookupError });

    let removedIntents = 0;
    let removedObjects = 0;
    const storage = admin.storage.from("letter-media");
    for (const intent of expired ?? []) {
      const { data: objects, error: listError } = await storage.list(intent.id, { limit: 10 });
      if (listError) throw new Error("Could not list expired upload objects.", { cause: listError });

      const paths = (objects ?? []).map((object) => `${intent.id}/${object.name}`);
      if (paths.length > 0) {
        const { error: removeError } = await storage.remove(paths);
        if (removeError) throw new Error("Could not remove expired upload objects.", { cause: removeError });
        removedObjects += paths.length;
      }

      const { error: deleteError } = await admin
        .from("letter_submission_intents")
        .delete()
        .eq("id", intent.id)
        .eq("status", "uploading");
      if (deleteError) throw new Error("Could not remove expired upload intent.", { cause: deleteError });
      removedIntents += 1;
    }

    return Response.json({ removedIntents, removedObjects }, { headers: noStoreHeaders });
  } catch (error) {
    console.error("Expired upload cleanup failed.", error instanceof Error ? error.name : "UnknownError");
    return jsonError("No se pudieron limpiar todas las cargas expiradas.", 500);
  }
}
