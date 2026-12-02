export function normalizeSupabaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    return parsed.origin;
  } catch {
    return trimmed.replace(/\/+$/, "");
  }
}

export function getSupabaseConfig() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const url = normalizeSupabaseUrl(rawUrl);
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

  const isValidUrl =
    url.startsWith("https://") && !url.includes("your-project-id.supabase.co");
  const isValidKey =
    anonKey.length > 20 && !anonKey.includes("your-supabase-anon-key");

  return {
    url,
    anonKey,
    isConfigured: isValidUrl && isValidKey,
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().isConfigured;
}
