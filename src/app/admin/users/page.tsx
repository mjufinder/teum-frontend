"use client";

import { Search, ShieldCheck, ShieldOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError } from "@/lib/api";
import { ADMIN_PAGE_SIZE, getAdminUsers, updateUserRole } from "@/lib/admin";
import type { AdminUser } from "@/types/admin";

function RoleBadge({ role }: { role: "USER" | "ADMIN" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
        role === "ADMIN"
          ? "bg-neon/15 text-neon"
          : "bg-ink-2 text-ink-text-3"
      }`}
    >
      {role === "ADMIN" ? "관리자" : "일반"}
    </span>
  );
}

export default function AdminUsersPage() {
  const [items, setItems] = useState<AdminUser[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [inputQ, setInputQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async (nextPage: number, query: string) => {
    setError(null);
    try {
      const res = await getAdminUsers(nextPage, query || undefined);
      setItems(res.items);
      setTotal(res.total);
      setPage(res.page);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "유저 목록을 불러오지 못했어요.");
    }
  }, []);

  useEffect(() => {
    load(1, q);
  }, [load, q]);

  function handleSearch(value: string) {
    setInputQ(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setQ(value);
    }, 300);
  }

  async function handleRoleToggle(user: AdminUser) {
    const next = user.role === "ADMIN" ? "USER" : "ADMIN";
    const label = next === "ADMIN" ? "관리자로 승격" : "일반 유저로 변경";
    if (!confirm(`${user.name}(${user.email})을 ${label}할까요?`)) return;
    setBusyId(user.user_id);
    try {
      const updated = await updateUserRole(user.user_id, next);
      setItems((prev) =>
        prev ? prev.map((u) => (u.user_id === updated.user_id ? updated : u)) : prev
      );
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "역할을 변경하지 못했어요.");
    } finally {
      setBusyId(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      <div className="flex items-end justify-between gap-4 border-b border-ink-line pb-4">
        <div className="flex items-baseline gap-2">
          <h1 className="text-xl font-bold tracking-[-0.02em] text-ink-text">유저 관리</h1>
          {items && (
            <span className="text-sm font-semibold text-ink-text-weak tabular-nums">{total}</span>
          )}
        </div>

        {/* 검색 */}
        <div className="relative w-56">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-text-weak" />
          <input
            value={inputQ}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="이름·이메일 검색"
            className="h-9 w-full rounded-[8px] border border-ink-line bg-ink-1 py-2 pr-3 pl-9 text-sm text-ink-text placeholder:text-ink-text-weak transition-colors focus:border-ink-line-2 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-[8px] border border-live/30 bg-live/5 px-4 py-2.5 text-sm text-live">
          {error}
        </div>
      )}

      {/* 테이블 */}
      <div className="overflow-hidden rounded-[10px] border border-ink-line">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-line bg-ink-1 text-left text-xs font-semibold text-ink-text-3">
              <th className="px-4 py-2.5">이름</th>
              <th className="px-4 py-2.5">이메일</th>
              <th className="px-4 py-2.5">전공</th>
              <th className="px-4 py-2.5">역할</th>
              <th className="px-4 py-2.5">가입일</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-line">
            {!items
              ? [0, 1, 2, 3, 4].map((i) => (
                  <tr key={i}>
                    {[1, 2, 3, 4, 5, 6].map((j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 w-20 animate-pulse rounded bg-ink-2" />
                      </td>
                    ))}
                  </tr>
                ))
              : items.length === 0
              ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-ink-text-weak">
                    검색 결과가 없어요.
                  </td>
                </tr>
              )
              : items.map((u) => {
                  const busy = busyId === u.user_id;
                  const date = new Date(u.created_at);
                  const dateStr = `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;
                  return (
                    <tr
                      key={u.user_id}
                      className={`transition-colors hover:bg-ink-1 ${u.deleted_at ? "opacity-40" : ""}`}
                    >
                      <td className="px-4 py-3 font-medium text-ink-text">{u.name}</td>
                      <td className="px-4 py-3 text-ink-text-3">{u.email ?? "—"}</td>
                      <td className="px-4 py-3 text-ink-text-3">{u.major ?? "—"}</td>
                      <td className="px-4 py-3">
                        <RoleBadge role={u.role} />
                      </td>
                      <td className="px-4 py-3 tabular-nums text-ink-text-weak">{dateStr}</td>
                      <td className="px-4 py-3 text-right">
                        {!u.deleted_at && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleRoleToggle(u)}
                            title={u.role === "ADMIN" ? "일반으로 변경" : "관리자로 승격"}
                            className="inline-flex items-center gap-1 rounded-[6px] border border-ink-line px-2.5 py-1 text-xs font-semibold text-ink-text-3 transition-colors hover:border-ink-line-2 hover:text-ink-text disabled:opacity-40"
                          >
                            {u.role === "ADMIN" ? (
                              <><ShieldOff className="size-3.5" /> 해제</>
                            ) : (
                              <><ShieldCheck className="size-3.5" /> 승격</>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>

      {/* 페이지네이션 */}
      {items && totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => load(page - 1, q)}
            className="font-semibold text-ink-text-3 transition-colors hover:text-ink-text disabled:opacity-40"
          >
            이전
          </button>
          <span className="text-xs text-ink-text-weak tabular-nums">{page} / {totalPages}</span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => load(page + 1, q)}
            className="font-semibold text-ink-text-3 transition-colors hover:text-ink-text disabled:opacity-40"
          >
            다음
          </button>
        </div>
      )}
    </div>
  );
}
