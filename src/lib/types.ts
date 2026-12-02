export type UserRole = "warga" | "admin";

export interface Profile {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  rt_number: string | null;
  house_address: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface RwSettings {
  id: number;
  rw_name: string;
  kelurahan: string;
  kecamatan: string;
  kota: string;
  tagline: string;
  vision: string;
  mission: string;
  history: string;
  rules_summary: string;
  rules_pdf_url: string | null;
  secretariat_address: string;
  map_embed_url: string | null;
  official_whatsapp: string | null;
  official_email: string | null;
  logo_url: string | null;
  rt_list: string[];
  updated_at: string;
}

export type OrgCategory =
  | "rw"
  | "rt"
  | "karang_taruna"
  | "pkk"
  | "posyandu"
  | "dkm"
  | "security";

export interface OrganizationMember {
  id: string;
  category: OrgCategory;
  name: string;
  position: string;
  rt_scope: string | null;
  period: string | null;
  phone: string | null;
  photo_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  category: string;
  phone: string;
  whatsapp: string | null;
  description: string | null;
  is_24h: boolean;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type PostType = "berita" | "pengumuman" | "agenda";

export interface Post {
  id: string;
  type: PostType;
  category: string;
  title: string;
  slug: string;
  content: string;
  cover_url: string | null;
  event_date: string | null;
  event_location: string | null;
  is_pinned: boolean;
  is_published: boolean;
  author_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface LetterType {
  id: string;
  name: string;
  description: string | null;
  requirements: string[];
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export type LetterStatus =
  | "pending"
  | "processing"
  | "ready"
  | "completed"
  | "rejected";

export interface LetterRequest {
  id: string;
  ticket_code: string;
  user_id: string;
  letter_type_id: string;
  applicant_name: string;
  applicant_phone: string;
  rt_number: string;
  address: string;
  purpose: string;
  attachment_paths: string[];
  status: LetterStatus;
  admin_note: string | null;
  result_file_path: string | null;
  processed_by: string | null;
  created_at: string;
  updated_at: string;
  letter_types?: { name: string } | null;
}

export type ComplaintStatus = "open" | "in_progress" | "resolved" | "rejected";

export interface Complaint {
  id: string;
  ticket_code: string;
  user_id: string;
  category: string;
  title: string;
  description: string;
  location: string;
  rt_number: string | null;
  photo_url: string | null;
  is_anonymous: boolean;
  is_public: boolean;
  status: ComplaintStatus;
  admin_response: string | null;
  resolution_photo_url: string | null;
  processed_by: string | null;
  created_at: string;
  updated_at: string;
  reporter_name?: string | null;
}

export type FinanceType = "income" | "expense";

export interface FinanceTransaction {
  id: string;
  type: FinanceType;
  category: string;
  amount: number;
  transaction_date: string;
  description: string;
  receipt_url: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export type UmkmStatus = "pending" | "approved" | "rejected";

export interface UmkmListing {
  id: string;
  user_id: string | null;
  business_name: string;
  category: string;
  description: string;
  price_range: string | null;
  owner_name: string;
  whatsapp: string;
  rt_number: string;
  address: string | null;
  photo_url: string | null;
  status: UmkmStatus;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  actor_name: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

export interface GalleryPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  image_urls: string[];
  activity_date: string | null;
  is_published: boolean;
  author_id: string | null;
  created_at: string;
  updated_at: string;
}
