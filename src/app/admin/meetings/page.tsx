"use client";

import { Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError } from "@/lib/api";
import { ADMIN_PAGE_SIZE, deleteAdminMeeting, getAdminMeetings } from "@/lib/admin";
import type { AdminMeeting } from "@/types/admin";

export default function AdminMeetingsPage() {
  const [items, setItems] = useState<AdminMeeting[] | null>(null);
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
      const res = await getAdminMeetings(nextPage, query || undefined);
      setItems(res.items);
      setTotal(res.total);
      setPage(res.page);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "모임 목록을 불러오지 못했어요.");
    }
  }, []);

  useEffect(() => {
    load(1, q);
  }, [load, q]);

  function handleSearch(value: string) {
    setInputQ(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setQ(value), 300);
  }

  async function handleDelete(m: AdminMeeting) {
    if (!confirm(`"${m.name}" 모임을 삭제할까요? 되돌릴 수 없어요.`)) return;
    setBusyId(m.meeting_id);
    try {
      await deleteAdminMeeting(m.meeting_id);
      await load(Math.min(page, Math.max(1, Math.ceil((total - 1) / ADMIN_PAGE_SIZE))), q);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "삭제하지 못했어요.");
    } finally {
      setBusyId(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <div className="flex items-end justify-between gap-4 border-b border-ink-line pb-4">
        <div className="flex items-baseline gap-2">
          <h1 className="text-xl font-bold tracking-[-0.02em] text-ink-text">모임 관리</h1>
          {items && (
            <span className="text-sm font-semibold text-ink-text-weak tabular-nums">{total}</span>
          )}
        </div>
        <div className="relative w-56">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-text-weak" />
          <input
            value={inputQ}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="모임명 검색"
            className="h-9 w-full rounded-[8px] border border-ink-line bg-ink-1 py-2 pr-3 pl-9 text-sm text-ink-text placeholder:text-ink-text-weak transition-colors focus:border-ink-line-2 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-[8px] border border-live/30 bg-live/5 px-4 py-2.5 text-sm text-live">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-[10px] border border-ink-line">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-line bg-ink-1 text-left text-xs font-semibold text-ink-text-3">
              <th className="px-4 py-2.5">모임명</th>
              <th className="px-4 py-2.5">설명</th>
              <th className="px-4 py-2.5">생성일</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-line">
            {!items
              ? [0, 1, 2, 3].map((i) => (
                  <tr key={i}>
                    {[1, 2, 3, 4].map((j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 w-24 animate-pulse rounded bg-ink-2" />
                      </td>
                    ))}
                  </tr>
                ))
              : items.length === 0
              ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-sm text-ink-text-weak">
                    {q ? "검색 결과가 없어요." : "생성된 모임이 없어요."}
                  </td>
                </tr>
              )
              : items.map((m) => {
                  const date = new Date(m.created_at);
                  const dateStr = `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;
                  return (
                    <tr key={m.meeting_id} className="transition-colors hover:bg-ink-1">
                      <td className="px-4 py-3 font-medium text-ink-text">{m.name}</td>
                      <td className="max-w-[200px] truncate px-4 py-3 text-ink-text-3">
                        {m.description ?? <span className="text-ink-text-weak">—</span>}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-ink-text-weak">{dateStr}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={busyId === m.meeting_id}
                          onClick={() => handleDelete(m)}
                          title="모임 삭제"
                          className="inline-flex items-center gap-1 rounded-[6px] border border-ink-line px-2.5 py-1 text-xs font-semibold text-ink-text-weak transition-colors hover:border-live/40 hover:text-live disabled:opacity-40"
                        >
                          <Trash2 className="size-3.5" />
                          삭제
                        </button>
                      </td>
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>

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
