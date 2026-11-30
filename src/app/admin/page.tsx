"use client";

import { Bell, Layers, UserPlus, Users } from "lucide-react";
import { useEffect, useState } from "react";

import SignupChart from "@/components/admin/SignupChart";
import { ApiError } from "@/lib/api";
import { getAdminStats, getDailySignups } from "@/lib/admin";
import type { AdminStats, DailySignup } from "@/types/admin";

interface StatCardProps {
  label: string;
  value: number | null;
  icon: React.ElementType;
  sub?: string;
}

function StatCard({ label, value, icon: Icon, sub }: StatCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-[12px] border border-ink-line bg-ink-1 px-5 py-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-ink-text-3">{label}</span>
        <Icon className="size-4 text-ink-text-weak" />
      </div>
      <div className="flex items-end justify-between gap-2">
        <span className="text-3xl font-bold tabular-nums text-ink-text">
          {value === null ? "—" : value.toLocaleString()}
        </span>
        {sub && <span className="mb-0.5 text-xs text-ink-text-weak">{sub}</span>}
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [signups, setSignups] = useState<DailySignup[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .catch((e) => setError(e instanceof ApiError ? e.message : "통계를 불러오지 못했어요."));
    getDailySignups(14)
      .then(setSignups)
      .catch(() => {});
  }, []);

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div className="border-b border-ink-line pb-4">
        <h1 className="text-xl font-bold tracking-[-0.02em] text-ink-text">대시보드</h1>
        <p className="mt-1 text-sm text-ink-text-3">틈 서비스 현황</p>
      </div>

      {error && (
        <div className="rounded-[8px] border border-live/30 bg-live/5 px-4 py-2.5 text-sm text-live">
          {error}
        </div>
      )}

      {/* 통계 카드 */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="전체 유저" value={stats?.total_users ?? null} icon={Users} />
        <StatCard label="오늘 가입" value={stats?.new_users_today ?? null} icon={UserPlus} sub="신규" />
        <StatCard label="전체 공지" value={stats?.total_notices ?? null} icon={Bell} />
        <StatCard label="전체 모임" value={stats?.total_meetings ?? null} icon={Layers} />
      </div>

      {/* 일별 가입자 차트 */}
      {signups ? (
        <SignupChart data={signups} />
      ) : (
        <div className="h-48 animate-pulse rounded-[12px] bg-ink-1 border border-ink-line" />
      )}
    </div>
  );
}
