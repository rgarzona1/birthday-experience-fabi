import { NextRequest } from "next/server";
import { z } from "zod";

import { adminSession, authClient, consumePrivateAccessLimit } from "@/lib/private-access";
import { hasSameOrigin, jsonError, noStoreHeaders, PayloadTooLargeError, readJsonLimited } from "@/lib/submission-security";

const schema = z.object({ email: z.email().max(254), password: z.string().min(1).max(256) }).strict();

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
  if (!parsed.success) return jsonError("Ingresa un correo y una contraseña válidos.", 400);

  try {
    const allowedId = process.env.ADMIN_USER_ID;
    if (!allowedId) throw new Error("Administrator is not configured.");
    if (!await consumePrivateAccessLimit(request, "admin")) {
      return jsonError("Demasiados intentos. Espera unos minutos.", 429);
    }
    const { data, error } = await authClient().auth.signInWithPassword(parsed.data);
    if (error) {
      if (error.status === 400 || error.status === 401 || error.status === 403) {
        return jsonError("Las credenciales no son válidas.", 401);
      }
      if (error.status === 429) return jsonError("Demasiados intentos. Espera unos minutos.", 429);
      throw new Error("Administrator authentication failed.", { cause: error });
    }
    if (!data.session || data.user.id !== allowedId) return jsonError("Las credenciales no son válidas.", 401);
    const session = await adminSession();
    session.accessToken = data.session.access_token;
    await session.save();
    return Response.json({ authenticated: true }, { headers: noStoreHeaders });
  } catch (error) {
    console.error("Administrator login failed.", error instanceof Error ? error.name : "UnknownError");
    return jsonError("No se pudo verificar el acceso. Intenta nuevamente.", 503);
  }
}
