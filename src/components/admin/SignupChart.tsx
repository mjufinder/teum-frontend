"use client";

import type { DailySignup } from "@/types/admin";

export default function SignupChart({ data }: { data: DailySignup[] }) {
  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="flex flex-col gap-3 rounded-[12px] border border-ink-line bg-ink-1 px-5 py-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-ink-text-3">일별 가입자</span>
        <span className="text-xs text-ink-text-weak">최근 14일</span>
      </div>

      {/* 바 차트 */}
      <div className="flex h-28 items-end gap-[3px]">
        {data.map((d) => {
          const heightPct = max === 0 ? 0 : (d.count / max) * 100;
          const date = new Date(d.date);
          const label = `${date.getMonth() + 1}/${date.getDate()}`;
          const isToday = d.date === new Date().toISOString().slice(0, 10);
          return (
            <div key={d.date} className="group relative flex flex-1 flex-col items-center gap-1">
              {/* 툴팁 */}
              <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[5px] bg-ink-3 px-2 py-0.5 text-[10px] font-semibold text-ink-text opacity-0 transition-opacity group-hover:opacity-100">
                {d.count}명
              </div>
              {/* 바 */}
              <div className="relative w-full flex-1 flex items-end">
                <div
                  className={`w-full rounded-t-[3px] transition-all ${
                    isToday ? "bg-neon" : "bg-ink-3 group-hover:bg-ink-line-2"
                  }`}
                  style={{ height: `${Math.max(heightPct, d.count > 0 ? 4 : 0)}%` }}
                />
              </div>
              {/* 날짜 레이블 (3개마다 표시) */}
              <span
                className={`text-[9px] tabular-nums ${
                  isToday ? "font-bold text-neon" : "text-ink-text-weak"
                }`}
              >
                {date.getDate() % 3 === 1 || isToday ? label : ""}
              </span>
            </div>
          );
        })}
      </div>

      {/* 합계 */}
      <p className="text-xs text-ink-text-weak">
        14일 합계{" "}
        <span className="font-semibold text-ink-text">
          {data.reduce((s, d) => s + d.count, 0)}명
        </span>
      </p>
    </div>
  );
}
