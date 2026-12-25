import { NextRequest } from "next/server";

import { adminSession } from "@/lib/private-access";
import { hasSameOrigin, jsonError, noStoreHeaders } from "@/lib/submission-security";

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) return jsonError("Solicitud no permitida.", 403);
  try {
    const session = await adminSession();
    session.destroy();
    return Response.json({ signedOut: true }, { headers: noStoreHeaders });
  } catch (error) {
    console.error("Administrator logout failed.", error instanceof Error ? error.name : "UnknownError");
    return jsonError("No se pudo cerrar la sesión.", 503);
  }
}
