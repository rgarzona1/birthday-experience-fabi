import { NextRequest } from "next/server";
import { z } from "zod";

import { consumePrivateAccessLimit, isRevealed, passwordVersion, recipientPasswordHash, recipientSession, verifyRecipientPassword } from "@/lib/private-access";
import { hasSameOrigin, jsonError, noStoreHeaders, PayloadTooLargeError, readJsonLimited } from "@/lib/submission-security";

const schema = z.object({ password: z.string().min(1).max(256) }).strict();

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
  if (!parsed.success) return jsonError("Ingresa una contraseña válida.", 400);
  if (!isRevealed()) return jsonError("El álbum todavía no está disponible.", 403);

  try {
    if (!await consumePrivateAccessLimit(request, "recipient")) {
      return jsonError("Demasiados intentos. Espera unos minutos.", 429);
    }
    const hash = await recipientPasswordHash();
    if (!hash) return jsonError("El acceso al álbum todavía no está configurado.", 503);
    if (!await verifyRecipientPassword(parsed.data.password, hash)) {
      return jsonError("La contraseña no es correcta.", 401);
    }
    const session = await recipientSession();
    session.passwordVersion = passwordVersion(hash);
    await session.save();
    return Response.json({ authenticated: true }, { headers: noStoreHeaders });
  } catch (error) {
    console.error("Recipient login failed.", error instanceof Error ? error.name : "UnknownError");
    return jsonError("No se pudo verificar el acceso. Intenta nuevamente.", 503);
  }
}
