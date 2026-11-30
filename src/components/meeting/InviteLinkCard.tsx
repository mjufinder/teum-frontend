"use client";

import { Check, Copy, QrCode, RefreshCw, UserPlus, X } from "lucide-react";
import QRCode from "qrcode";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { useEffect, useCallback, useRef, useState } from "react";

import ConfirmDialog from "@/components/meeting/ConfirmDialog";
import { ApiError } from "@/lib/api";
import { issueInviteCode, type InviteCodeOut } from "@/lib/meetings";

interface InviteLinkCardProps {
  meetingId: string;
  meetingName: string;
  isAdmin: boolean;
  initialInviteCode?: string | null;
}

function InviteModal({
  inviteUrl,
  meetingName,
  qrDataUrl,
  onClose,
}: {
  inviteUrl: string;
  meetingName: string;
  qrDataUrl: string;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* 블러 오버레이 */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* 초대장 카드 */}
      <div
        className="relative z-10 w-full max-w-xs overflow-hidden rounded-[24px] border border-neon/20 bg-ink-1 shadow-[0_0_60px_rgba(0,255,163,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 닫기 버튼 */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 grid size-7 place-items-center rounded-full border border-ink-line bg-ink-2 text-ink-text-weak transition-colors hover:border-ink-line-2 hover:text-ink-text"
        >
          <X className="size-3.5" />
        </button>

        {/* 헤더 — 틈 브랜드 */}
        <div className="flex flex-col items-center gap-1 px-6 pt-8 pb-5">
          <span className="text-2xl font-black tracking-[-0.04em] text-neon">틈</span>
          <span className="text-[11px] font-semibold tracking-widest text-ink-text-weak uppercase">
            Invite
          </span>
        </div>

        {/* 구분선 */}
        <div className="mx-6 h-px bg-gradient-to-r from-transparent via-neon/30 to-transparent" />

        {/* QR 코드 */}
        <div className="flex flex-col items-center gap-4 px-6 py-6">
          <div className="rounded-[16px] bg-white p-3 shadow-[0_0_28px_rgba(0,255,163,0.18)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrDataUrl}
              alt="초대 QR 코드"
              width={200}
              height={200}
              className="block"
            />
          </div>

          <p className="text-center text-xs leading-relaxed text-ink-text-3">
            QR코드를 스캔하거나 아래 링크를 공유하세요
          </p>
        </div>

        {/* 모임 이름 */}
        <div className="px-6 pb-2 text-center">
          <p className="text-xs font-semibold text-neon">모임에 초대합니다</p>
          <h2 className="mt-1 text-lg font-bold leading-snug text-ink-text">{meetingName}</h2>
        </div>

        {/* 링크 + 복사 */}
        <div className="flex gap-1.5 px-6 pb-7 pt-3">
          <input
            readOnly
            value={inviteUrl}
            onFocus={(e) => e.currentTarget.select()}
            className="h-9 min-w-0 flex-1 rounded-[8px] border border-ink-line-2 bg-ink-base px-2.5 text-[11px] text-ink-text-3 focus:border-neon focus:outline-none"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-[8px] bg-neon px-2.5 text-xs font-bold text-on-neon transition-colors hover:bg-neon-2 active:scale-95"
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? "복사됨" : "복사"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function InviteLinkCard({
  meetingId,
  meetingName,
  isAdmin,
  initialInviteCode,
}: InviteLinkCardProps) {
  const router = useRouter();
  const [inviteData, setInviteData] = useState<InviteCodeOut | null>(
    initialInviteCode
      ? {
          invite_code: initialInviteCode,
          invite_path: `/join/${initialInviteCode}`,
          expires_at: "",
        }
      : null,
  );
  const [issuing, setIssuing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmReissue, setConfirmReissue] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showQr, setShowQr] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const inviteUrl =
    inviteData && typeof window !== "undefined"
      ? `${window.location.origin}/join/${inviteData.invite_code}`
      : inviteData
        ? `/join/${inviteData.invite_code}`
        : null;

  useEffect(() => {
    if (!inviteUrl || !showQr) return;
    QRCode.toDataURL(inviteUrl, {
      width: 260,
      margin: 2,
      color: { dark: "#000000", light: "#ffffff" },
    }).then(setQrDataUrl);
  }, [inviteUrl, showQr]);

  const openModal = useCallback(() => {
    if (qrDataUrl) setModalOpen(true);
  }, [qrDataUrl]);

  async function doIssue() {
    setConfirmReissue(false);
    setError(null);
    setIssuing(true);
    setQrDataUrl(null);
    try {
      const data = await issueInviteCode(meetingId);
      setInviteData(data);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        router.replace("/login");
        return;
      }
      setError(e instanceof ApiError ? e.message : "초대 링크를 만들지 못했어요.");
    } finally {
      setIssuing(false);
    }
  }

  async function handleCopy() {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("복사하지 못했어요.");
    }
  }

  if (!isAdmin) return null;

  return (
    <>
      <section className="flex flex-col gap-3 rounded-[12px] border border-ink-line bg-ink-1 p-4">
        <div className="flex items-center gap-2">
          <UserPlus className="size-4 text-neon" />
          <h2 className="text-sm font-bold text-ink-text">초대 링크</h2>
        </div>

        <p className="text-xs leading-relaxed text-ink-text-3">
          링크를 공유하면 상대방이 클릭 한 번으로 모임에 바로 참가해요.
        </p>

        {inviteUrl ? (
          <div className="flex flex-col gap-2">
            {/* 링크 복사 행 */}
            <div className="flex gap-1.5">
              <input
                readOnly
                value={inviteUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="h-8 min-w-0 flex-1 rounded-[8px] border border-ink-line-2 bg-ink-base px-2.5 text-xs text-ink-text focus:border-neon focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-[8px] bg-neon px-2.5 text-xs font-bold text-on-neon transition-colors hover:bg-neon-2"
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied ? "복사됨" : "복사"}
              </button>
            </div>

            {/* QR 토글 */}
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setShowQr((v) => !v)}
                className="inline-flex h-7 items-center gap-1.5 rounded-[6px] border border-ink-line-2 bg-ink-base px-2.5 text-[11px] font-semibold text-ink-text-2 transition-colors hover:bg-ink-2"
              >
                <QrCode className="size-3.5 text-neon" />
                {showQr ? "QR 닫기" : "QR 코드 보기"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReissue(true)}
                disabled={issuing}
                className="inline-flex h-7 items-center gap-1.5 rounded-[6px] border border-ink-line-2 bg-ink-base px-2.5 text-[11px] font-semibold text-ink-text-2 transition-colors hover:bg-ink-2 disabled:opacity-50"
              >
                <RefreshCw className="size-3" />
                재발급
              </button>
            </div>

            {/* 작은 QR 미리보기 — 클릭시 모달 */}
            {showQr && qrDataUrl && (
              <button
                type="button"
                onClick={openModal}
                title="클릭해서 초대장 보기"
                className="group relative flex justify-center rounded-[10px] border border-ink-line bg-white p-3 transition-all duration-200 hover:border-neon/40 hover:shadow-[0_0_20px_rgba(0,255,163,0.2)] active:scale-[0.98]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrDataUrl}
                  alt="초대 QR 코드"
                  width={160}
                  height={160}
                  className="transition-transform duration-200 group-hover:scale-[1.03]"
                />
                {/* hover 오버레이 힌트 */}
                <span className="absolute inset-0 flex items-end justify-center rounded-[10px] pb-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <span className="rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                    초대장 보기
                  </span>
                </span>
              </button>
            )}
            {showQr && !qrDataUrl && (
              <div className="flex h-[160px] items-center justify-center rounded-[10px] border border-ink-line bg-ink-base">
                <span className="text-xs text-ink-text-weak">QR 생성 중...</span>
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={doIssue}
            disabled={issuing}
            className="inline-flex h-8 w-fit items-center gap-1.5 rounded-[8px] bg-neon px-3 text-xs font-bold text-on-neon transition-colors hover:bg-neon-2 disabled:opacity-50"
          >
            <UserPlus className="size-3.5" />
            {issuing ? "생성 중..." : "초대 링크 만들기"}
          </button>
        )}

        {error && <p className="text-xs text-live">{error}</p>}
      </section>

      <ConfirmDialog
        open={confirmReissue}
        title="초대 링크를 새로 만들까요?"
        description="새 링크를 만들면 이전 초대 링크는 더 이상 사용할 수 없어요."
        confirmLabel="새 링크 만들기"
        busy={issuing}
        onConfirm={doIssue}
        onCancel={() => setConfirmReissue(false)}
      />

      {mounted && modalOpen && inviteUrl && qrDataUrl && (
        <InviteModal
          inviteUrl={inviteUrl}
          meetingName={meetingName}
          qrDataUrl={qrDataUrl}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}
