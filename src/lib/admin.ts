import { authFetch } from "@/lib/api";
import type { AdminStats, AdminUser, AdminUserListOut } from "@/types/admin";

const BASE = "/api/v1/admin";

export const ADMIN_PAGE_SIZE = 20;

export function getAdminStats() {
  return authFetch<AdminStats>(`${BASE}/stats`);
}

export function getAdminUsers(page = 1, q?: string) {
  const params = new URLSearchParams({ page: String(page), page_size: String(ADMIN_PAGE_SIZE) });
  if (q) params.set("q", q);
  return authFetch<AdminUserListOut>(`${BASE}/users?${params}`);
}

export function updateUserRole(userId: number, role: "USER" | "ADMIN") {
  return authFetch<AdminUser>(`${BASE}/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}
