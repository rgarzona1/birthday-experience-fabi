import { isRecipient } from "@/lib/private-access";
import { listPrivateLetters, parseOffset } from "@/lib/private-letters";
import { jsonError, noStoreHeaders } from "@/lib/submission-security";

export async function GET(request: Request) {
  const offset = parseOffset(request);
  if (offset === null) return jsonError("Página no válida.", 400);
  try {
    if (!await isRecipient()) return jsonError("No autorizado.", 401);
    return Response.json(await listPrivateLetters(offset, false), { headers: noStoreHeaders });
  } catch (error) {
    console.error("Could not load recipient letters.", error instanceof Error ? error.name : "UnknownError");
    return jsonError("No se pudieron cargar los recuerdos.", 503);
  }
}
