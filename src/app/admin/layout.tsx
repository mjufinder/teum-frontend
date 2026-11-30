"use client";

import { Bell, LayoutDashboard, Layers, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import TeumLoader from "@/components/layout/TeumLoader";
import { ApiError } from "@/lib/api";
import { authFetch } from "@/lib/api";
import type { UserOut } from "@/types/user";

const NAV = [
  { href: "/admin", label: "개요", icon: LayoutDashboard, exact: true },
  { href: "/admin/users", label: "유저 관리", icon: Users },
  { href: "/admin/meetings", label: "모임 관리", icon: Layers },
  { href: "/admin/notices", label: "공지 관리", icon: Bell },
];

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    authFetch<UserOut>("/api/v1/auth/me")
      .then((me) => {
        if (me.role !== "ADMIN") {
          router.replace("/");
        } else {
          setReady(true);
        }
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) router.replace("/login");
        else router.replace("/");
      });
  }, [router]);

  if (!ready) return <TeumLoader />;

  return (
    <div className="flex min-h-screen bg-ink-base">
      {/* 사이드바 */}
      <aside className="w-52 shrink-0 border-r border-ink-line flex flex-col py-8 px-4 gap-1">
        <p className="mb-4 px-3 text-[11px] font-bold tracking-widest text-ink-text-weak uppercase">
          관리자
        </p>
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-neon/10 text-neon"
                  : "text-ink-text-3 hover:bg-ink-1 hover:text-ink-text"
              }`}
            >
              <Icon className="size-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </aside>

      {/* 메인 */}
      <main className="flex-1 overflow-auto px-8 py-8">
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<TeumLoader />}>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </Suspense>
  );
}
