"use client";

import type { EmergencyContact } from "./types";

const EMERGENCY_STORAGE_KEY = "rw08_cached_emergency_contacts";

export function saveEmergencyContactsCache(contacts: EmergencyContact[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(EMERGENCY_STORAGE_KEY, JSON.stringify(contacts));
  } catch {
    // Abaikan jika storage penuh atau private mode
  }
}

export function loadEmergencyContactsCache(): EmergencyContact[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(EMERGENCY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as EmergencyContact[]) : [];
  } catch {
    return [];
  }
}
