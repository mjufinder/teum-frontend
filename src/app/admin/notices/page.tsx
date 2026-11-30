"use client";

import { Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ApiError, apiFetch, authFetch } from "@/lib/api";

interface NoticeListItem {
  notice_id: number;
  title: string;
  created_at: string;
  updated_at: string;
}

interface NoticeListOut {
  items: NoticeListItem[];
  total: number;
  page: number;
  page_size: number;
}

const PAGE_SIZE = 20;

function formatShort(iso: string) {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  const md = `${p(d.getMonth() + 1)}.${p(d.getDate())}`;
  return d.getFullYear() === new Date().getFullYear()
    ? md
    : `${String(d.getFullYear()).slice(2)}.${md}`;
}

function isNew(iso: string) {
  return (Date.now() - new Date(iso).getTime()) / 86_400_000 < 3;
}

export default function AdminNoticesPage() {
  const [items, setItems] = useState<NoticeListItem[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async (nextPage: number) => {
    setError(null);
    try {
      const res = await apiFetch<NoticeListOut>(
        `/api/v1/notices?page=${nextPage}&page_size=${PAGE_SIZE}`
      );
      setItems(res.items);
      setTotal(res.total);
      setPage(res.page);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "공지를 불러오지 못했어요.");
    }
  }, []);

  useEffect(() => {
    load(1);
  }, [load]);

  async function handleDelete(n: NoticeListItem) {
    if (!confirm(`"${n.title}" 공지를 삭제할까요? 되돌릴 수 없어요.`)) return;
    setBusyId(n.notice_id);
    try {
      await authFetch<void>(`/api/v1/notices/${n.notice_id}`, { method: "DELETE" });
      await load(Math.min(page, Math.max(1, Math.ceil((total - 1) / PAGE_SIZE))));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "삭제하지 못했어요.");
    } finally {
      setBusyId(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <div className="flex items-end justify-between gap-4 border-b border-ink-line pb-4">
        <div className="flex items-baseline gap-2">
          <h1 className="text-xl font-bold tracking-[-0.02em] text-ink-text">공지 관리</h1>
          {items && (
            <span className="text-sm font-semibold text-ink-text-weak tabular-nums">{total}</span>
          )}
        </div>
        <Link
          href="/notices/new"
          className="inline-flex h-8 items-center gap-1 rounded-[7px] border border-ink-line bg-ink-1 px-3 text-sm font-semibold text-ink-text-2 transition-colors hover:border-ink-line-2 hover:text-ink-text"
        >
          <Plus className="size-4" />
          새 공지
        </Link>
      </div>

      {error && (
        <div className="rounded-[8px] border border-live/30 bg-live/5 px-4 py-2.5 text-sm text-live">
          {error}
        </div>
      )}

      {!items && (
        <div className="divide-y divide-ink-line overflow-hidden rounded-[8px] border border-ink-line">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between px-4 py-3">
              <div className="h-4 w-48 animate-pulse rounded bg-ink-2" />
              <div className="h-3.5 w-20 animate-pulse rounded bg-ink-2" />
            </div>
          ))}
        </div>
      )}

      {items && items.length === 0 && (
        <div className="rounded-[8px] border border-dashed border-ink-line px-6 py-14 text-center">
          <p className="text-sm font-semibold text-ink-text-2">등록된 공지가 없어요</p>
        </div>
      )}

      {items && items.length > 0 && (
        <ul className="divide-y divide-ink-line overflow-hidden rounded-[8px] border border-ink-line">
          {items.map((n) => (
            <li
              key={n.notice_id}
              className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-ink-1"
            >
              <span
                aria-hidden
                className={`size-1.5 shrink-0 rounded-full ${
                  isNew(n.created_at) ? "bg-neon" : "bg-transparent"
                }`}
              />
              <Link
                href={`/notices/${n.notice_id}`}
                className="min-w-0 flex-1 truncate text-sm font-medium text-ink-text"
              >
                {n.title}
              </Link>
              <span className="shrink-0 text-xs text-ink-text-weak tabular-nums">
                {formatShort(n.created_at)}
              </span>
              <div className="flex shrink-0 items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                <Link
                  href={`/notices/${n.notice_id}/edit`}
                  className="text-xs font-semibold text-ink-text-3 hover:text-ink-text"
                >
                  수정
                </Link>
                <button
                  type="button"
                  disabled={busyId === n.notice_id}
                  onClick={() => handleDelete(n)}
                  className="disabled:opacity-40"
                >
                  <Trash2 className="size-3.5 text-ink-text-weak hover:text-live" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {items && totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => load(page - 1)}
            className="font-semibold text-ink-text-3 transition-colors hover:text-ink-text disabled:opacity-40"
          >
            이전
          </button>
          <span className="text-xs text-ink-text-weak tabular-nums">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => load(page + 1)}
            className="font-semibold text-ink-text-3 transition-colors hover:text-ink-text disabled:opacity-40"
          >
            다음
          </button>
        </div>
      )}
    </div>
  );
}
