import "server-only";

import { getSupabaseAdmin } from "@/lib/supabase/admin";

type MediaRow = { id: string; object_path: string; media_type: string; position: number };
type LetterRow = {
  id: string;
  sender_name: string;
  relationship: string | null;
  message: string;
  moderation_status: string;
  created_at: string;
  letter_media: MediaRow[];
};

export async function listPrivateLetters(offset: number, adminView: boolean) {
  const admin = getSupabaseAdmin();
  let query = admin.from("letters")
    .select("id,sender_name,relationship,message,moderation_status,created_at,letter_media(id,object_path,media_type,position)", { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(offset, offset + 19);
  if (!adminView) query = query.eq("moderation_status", "approved");
  const { data, error, count } = await query;
  if (error || count === null) throw new Error("Could not load private letters.", { cause: error });
  const letters: LetterRow[] = data;
  const result = await Promise.all(letters.map(async (letter) => {
    const visibleMedia = letter.moderation_status === "deleting" ? [] : letter.letter_media;
    const media = await Promise.all([...visibleMedia].sort((a, b) => a.position - b.position).map(async (item) => {
      const { data: signed, error: signedError } = await admin.storage.from("letter-media").createSignedUrl(item.object_path, 300);
      if (signedError || !signed?.signedUrl) throw new Error("Could not authorize private media.", { cause: signedError });
      return { id: item.id, type: item.media_type, url: signed.signedUrl };
    }));
    return {
      id: letter.id,
      senderName: letter.sender_name,
      relationship: letter.relationship,
      message: letter.message,
      status: letter.moderation_status,
      createdAt: letter.created_at,
      media,
    };
  }));
  return { letters: result, total: count, offset, pageSize: 20 };
}

export function parseOffset(request: Request) {
  const value = new URL(request.url).searchParams.get("offset") ?? "0";
  if (!/^(0|[1-9]\d{0,6})$/.test(value)) return null;
  return Number(value);
}
