"use client";

import { createClient } from "./supabase/client";

export async function logAdminAction(params: {
  actorId: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
}) {
  try {
    const supabase = createClient();
    await supabase.from("audit_logs").insert({
      actor_id: params.actorId,
      actor_name: params.actorName,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      details: params.details ?? {},
    });
  } catch {
    // Jangan blokir alur utama jika pencatatan audit log gagal
  }
}

export async function uploadPublicAsset(
  folder: string,
  file: File
): Promise<string> {
  const supabase = createClient();
  const ext = file.name.split(".").pop() || "png";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const { error } = await supabase.storage
    .from("public-assets")
    .upload(path, file, { upsert: false });

  if (error) {
    throw new Error(`Gagal unggah file: ${error.message}`);
  }

  const { data } = supabase.storage.from("public-assets").getPublicUrl(path);
  return data.publicUrl;
}
