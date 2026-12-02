import { NextRequest, NextResponse } from "next/server";
import { createClient, getCurrentUserWithProfile } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const path = request.nextUrl.searchParams.get("path");
  if (!path) {
    return NextResponse.json({ error: "Parameter path wajib diisi" }, { status: 400 });
  }

  const supabase = await createClient();
  const { user, profile } = await getCurrentUserWithProfile();

  if (!supabase || !user || !profile) {
    return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
  }

  const isOwner =
    path.startsWith(`${user.id}/`) || path.startsWith(`results/${user.id}/`);

  if (profile.role !== "admin" && !isOwner) {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  const { data, error } = await supabase.storage
    .from("private-documents")
    .createSignedUrl(path, 300);

  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { error: "Gagal membuat tautan dokumen" },
      { status: 500 }
    );
  }

  return NextResponse.json({ url: data.signedUrl });
}
