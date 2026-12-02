import { createClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/config";
import {
  DEMO_COMPLAINTS,
  DEMO_EMERGENCY_CONTACTS,
  DEMO_FINANCE,
  DEMO_GALLERY_POSTS,
  DEMO_LETTER_TYPES,
  DEMO_ORG_MEMBERS,
  DEMO_POSTS,
  DEMO_RW_SETTINGS,
  DEMO_UMKM,
} from "./demo-data";
import type {
  Complaint,
  EmergencyContact,
  FinanceTransaction,
  GalleryPost,
  LetterType,
  OrganizationMember,
  Post,
  RwSettings,
  UmkmListing,
} from "./types";

export async function getRwSettings(): Promise<RwSettings> {
  if (!isSupabaseConfigured()) return DEMO_RW_SETTINGS;
  const supabase = await createClient();
  if (!supabase) return DEMO_RW_SETTINGS;

  const { data } = await supabase
    .from("rw_settings")
    .select("*")
    .eq("id", 1)
    .single();

  return (data as RwSettings | null) ?? DEMO_RW_SETTINGS;
}

export async function getOrganizationMembers(
  includeInactive = false
): Promise<OrganizationMember[]> {
  if (!isSupabaseConfigured()) return DEMO_ORG_MEMBERS;
  const supabase = await createClient();
  if (!supabase) return DEMO_ORG_MEMBERS;

  let query = supabase
    .from("organization_members")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data } = await query;
  return (data as OrganizationMember[] | null) ?? [];
}

export async function getEmergencyContacts(
  includeInactive = false
): Promise<EmergencyContact[]> {
  if (!isSupabaseConfigured()) return DEMO_EMERGENCY_CONTACTS;
  const supabase = await createClient();
  if (!supabase) return DEMO_EMERGENCY_CONTACTS;

  let query = supabase
    .from("emergency_contacts")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data } = await query;
  return (data as EmergencyContact[] | null) ?? [];
}

export async function getPosts(includeDrafts = false): Promise<Post[]> {
  if (!isSupabaseConfigured()) return DEMO_POSTS;
  const supabase = await createClient();
  if (!supabase) return DEMO_POSTS;

  let query = supabase
    .from("posts")
    .select("*")
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false });

  if (!includeDrafts) {
    query = query.eq("is_published", true);
  }

  const { data } = await query;
  return (data as Post[] | null) ?? [];
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  if (!isSupabaseConfigured()) {
    return DEMO_POSTS.find((p) => p.slug === slug) ?? null;
  }
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .single();

  return (data as Post | null) ?? null;
}

export async function getLetterTypes(
  includeInactive = false
): Promise<LetterType[]> {
  if (!isSupabaseConfigured()) return DEMO_LETTER_TYPES;
  const supabase = await createClient();
  if (!supabase) return DEMO_LETTER_TYPES;

  let query = supabase
    .from("letter_types")
    .select("*")
    .order("display_order", { ascending: true });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data } = await query;
  return (data as LetterType[] | null) ?? [];
}

export async function getFinanceTransactions(): Promise<FinanceTransaction[]> {
  if (!isSupabaseConfigured()) return DEMO_FINANCE;
  const supabase = await createClient();
  if (!supabase) return DEMO_FINANCE;

  const { data } = await supabase
    .from("finance_transactions")
    .select("*")
    .order("transaction_date", { ascending: false })
    .order("created_at", { ascending: false });

  return (data as FinanceTransaction[] | null) ?? [];
}

export async function getPublicUmkmListings(): Promise<UmkmListing[]> {
  if (!isSupabaseConfigured()) return DEMO_UMKM;
  const supabase = await createClient();
  if (!supabase) return DEMO_UMKM;

  const { data } = await supabase
    .from("umkm_listings")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  return (data as UmkmListing[] | null) ?? [];
}

export async function getPublicComplaints(): Promise<Complaint[]> {
  if (!isSupabaseConfigured()) return DEMO_COMPLAINTS;
  const supabase = await createClient();
  if (!supabase) return DEMO_COMPLAINTS;

  const { data } = await supabase
    .from("complaints")
    .select("*")
    .eq("is_public", true)
    .order("created_at", { ascending: false })
    .limit(30);

  if (!data) return [];

  return data.map((row) => ({
    ...(row as Complaint),
    reporter_name: row.is_anonymous
      ? "Warga (Anonim)"
      : `Warga RT ${row.rt_number ?? "-"}`,
  }));
}

export async function getGalleryPosts(
  includeDrafts = false
): Promise<GalleryPost[]> {
  if (!isSupabaseConfigured()) return DEMO_GALLERY_POSTS;
  const supabase = await createClient();
  if (!supabase) return DEMO_GALLERY_POSTS;

  let query = supabase
    .from("gallery_posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (!includeDrafts) {
    query = query.eq("is_published", true);
  }

  const { data } = await query;
  return (data as GalleryPost[] | null) ?? [];
}

export async function getGalleryPostBySlug(
  slug: string
): Promise<GalleryPost | null> {
  if (!isSupabaseConfigured()) {
    return DEMO_GALLERY_POSTS.find((g) => g.slug === slug) ?? null;
  }
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("gallery_posts")
    .select("*")
    .eq("slug", slug)
    .single();

  return (data as GalleryPost | null) ?? null;
}
