import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ComplaintStatus, LetterStatus, OrgCategory, UmkmStatus } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string | null | undefined, withTime = false): string {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(date);
}

export function formatWhatsAppUrl(phone: string | null | undefined, message?: string): string {
  if (!phone) return "#";
  let cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("0")) {
    cleaned = "62" + cleaned.slice(1);
  } else if (!cleaned.startsWith("62")) {
    cleaned = "62" + cleaned;
  }
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${cleaned}${query}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function generateTicketCode(prefix: "SRT" | "ADU"): string {
  const now = new Date();
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${ym}-${rand}`;
}

export const ORG_CATEGORY_LABELS: Record<OrgCategory, string> = {
  rw: "Pengurus RW",
  rt: "Ketua RT",
  karang_taruna: "Karang Taruna",
  pkk: "PKK",
  posyandu: "Posyandu",
  dkm: "DKM / Masjid",
  security: "Tim Security",
};

export const LETTER_STATUS_META: Record<
  LetterStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Menunggu Verifikasi",
    className: "bg-amber-100 text-amber-800 border-amber-200",
  },
  processing: {
    label: "Sedang Diproses",
    className: "bg-blue-100 text-blue-800 border-blue-200",
  },
  ready: {
    label: "Siap Diambil / Unduh",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  completed: {
    label: "Selesai",
    className: "bg-slate-100 text-slate-800 border-slate-200",
  },
  rejected: {
    label: "Ditolak",
    className: "bg-rose-100 text-rose-800 border-rose-200",
  },
};

export const COMPLAINT_STATUS_META: Record<
  ComplaintStatus,
  { label: string; className: string }
> = {
  open: {
    label: "Diterima",
    className: "bg-amber-100 text-amber-800 border-amber-200",
  },
  in_progress: {
    label: "Dalam Penanganan",
    className: "bg-blue-100 text-blue-800 border-blue-200",
  },
  resolved: {
    label: "Selesai",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  rejected: {
    label: "Ditolak / Tidak Valid",
    className: "bg-rose-100 text-rose-800 border-rose-200",
  },
};

export const UMKM_STATUS_META: Record<
  UmkmStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Menunggu Moderasi",
    className: "bg-amber-100 text-amber-800 border-amber-200",
  },
  approved: {
    label: "Tayang",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  rejected: {
    label: "Ditolak",
    className: "bg-rose-100 text-rose-800 border-rose-200",
  },
};
