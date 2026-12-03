import React, { useState } from 'react';
import {
  Check,
  Cloud,
  CloudOff,
  Copy,
  KeyRound,
  RefreshCw,
  Share2,
  X,
} from 'lucide-react';
import type { Profile, RoleId } from '../types';

interface PairingModalProps {
  supabaseReady: boolean;
  activeRoomCode: string | null;
  initialRoomCode?: string;
  currentRole: RoleId;
  profiles: Record<RoleId, Profile>;
  syncError?: string | null;
  onJoinRoom: (roomCode: string, role: RoleId) => void;
  onLeaveRoom: () => void;
  onClose: () => void;
}

function generateRoomCode(): string {
  const words = ['CAFE', 'NOUS', 'LOVE', 'LATTE', 'MOCHA', 'WARM'];
  const word = words[Math.floor(Math.random() * words.length)];
  const num = String(Math.floor(1000 + Math.random() * 9000));
  return `${word}-${num}`;
}

export const PairingModal: React.FC<PairingModalProps> = ({
  supabaseReady,
  activeRoomCode,
  initialRoomCode = '',
  currentRole,
  profiles,
  syncError,
  onJoinRoom,
  onLeaveRoom,
  onClose,
}) => {
  const [roomInput, setRoomInput] = useState(
    activeRoomCode || initialRoomCode || ''
  );
  const [selectedRole, setSelectedRole] = useState<RoleId>(currentRole);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const normalizedRoom = roomInput.trim().toUpperCase();
  const needsPinToSwitch =
    Boolean(activeRoomCode) &&
    activeRoomCode === normalizedRoom &&
    selectedRole !== currentRole;

  const inviteUrl = normalizedRoom
    ? `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(
        normalizedRoom
      )}`
    : '';

  const handleCopyInvite = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!normalizedRoom) return;
    if (needsPinToSwitch) {
      const expectedPin =
        profiles[selectedRole].pin || (selectedRole === 'A' ? '1111' : '2222');
      if (pinInput.trim() !== expectedPin) {
        setPinError(`密碼錯誤，無法進入 ${profiles[selectedRole].name} 的頁面`);
        return;
      }
    }
    setPinError(null);
    onJoinRoom(normalizedRoom, selectedRole);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(58,43,33,0.45)] backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-[390px] rounded-2xl cardstock border border-[var(--border-subtle)] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-5 pt-5 pb-3 border-b border-dashed border-[var(--border-subtle)]">
          <div className="flex items-center gap-2">
            {supabaseReady && activeRoomCode ? (
              <Cloud size={18} className="text-[var(--accent-sage)] shrink-0" />
            ) : (
              <KeyRound size={18} className="text-[var(--accent-terracotta)] shrink-0" />
            )}
            <div>
              <h2 className="font-serif-tc text-[17px] font-semibold text-[var(--ink-primary)]">
                雙人雲端配對與同步
              </h2>
              <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5">
                {supabaseReady && activeRoomCode
                  ? `已連線至房間 ${activeRoomCode}（即時同步中）`
                  : supabaseReady
                    ? '輸入相同的私密卡冊代碼，兩支手機即時同步'
                    : '目前為單機本地模式，填入 Supabase 金鑰即可開啟雲端同步'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉"
            className="p-1 rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {syncError && (
            <div className="rounded-xl bg-[#FDF0E6] border border-[var(--accent-terracotta)]/40 px-3.5 py-2.5 text-[12px] text-[var(--accent-terracotta)]">
              {syncError}
            </div>
          )}

          {!supabaseReady ? (
            <div className="space-y-3">
              <div className="rounded-xl bg-[#F6EFE2] border border-[var(--border-subtle)] p-3.5 text-[12px] text-[var(--ink-primary)] space-y-2 leading-relaxed">
                <p className="font-serif-tc font-semibold text-[13px] flex items-center gap-1.5">
                  <CloudOff size={14} className="text-[var(--accent-terracotta)]" />
                  尚未偵測到 Supabase 連線設定
                </p>
                <ol className="list-decimal list-inside space-y-1 text-[var(--ink-secondary)]">
                  <li>
                    在 Supabase 建立免費專案，於 SQL Editor 執行{' '}
                    <code className="font-mono-num text-[11px] text-[var(--ink-primary)]">
                      supabase/schema.sql
                    </code>
                  </li>
                  <li>
                    在專案根目錄建立{' '}
                    <code className="font-mono-num text-[11px] text-[var(--ink-primary)]">
                      .env.local
                    </code>{' '}
                    並填入{' '}
                    <code className="font-mono-num text-[11px] text-[var(--ink-primary)]">
                      VITE_SUPABASE_URL
                    </code>{' '}
                    與{' '}
                    <code className="font-mono-num text-[11px] text-[var(--ink-primary)]">
                      VITE_SUPABASE_ANON_KEY
                    </code>
                  </li>
                  <li>重新啟動開發伺服器（或部署至 Vercel）即可直接配對！</li>
                </ol>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-paper)] text-[12px] font-medium cursor-pointer"
                >
                  我知道了（先用本地模式）
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Room Code Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[12px] font-medium text-[var(--ink-secondary)]">
                    私密卡冊代碼（兩人輸入同一組）
                  </label>
                  <button
                    type="button"
                    onClick={() => setRoomInput(generateRoomCode())}
                    className="inline-flex items-center gap-1 text-[11px] text-[var(--accent-terracotta)] hover:underline cursor-pointer"
                  >
                    <RefreshCw size={11} />
                    隨機產生
                  </button>
                </div>
                <input
                  type="text"
                  required
                  maxLength={24}
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                  placeholder="例如：NOUS-520"
                  className="font-mono-num uppercase tracking-wider w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2.5 text-[14px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-sage)]"
                />
              </div>

              {/* Role Picker */}
              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  這支手機的身份
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['A', 'B'] as const).map((r) => {
                    const isSelected = selectedRole === r;
                    const prof = profiles[r];
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          setSelectedRole(r);
                          setPinInput('');
                          setPinError(null);
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#FFFDF8] shadow-xs'
                            : 'bg-[#FAF5EB] border-[var(--border-subtle)] text-[var(--ink-secondary)]'
                        }`}
                        style={
                          isSelected
                            ? { borderColor: prof.avatarColor }
                            : undefined
                        }
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: prof.avatarColor }}
                          />
                          <span className="text-[13px] font-semibold text-[var(--ink-primary)]">
                            {prof.name}
                          </span>
                        </div>
                        <p className="font-mono-num text-[10px] text-[var(--ink-secondary)] mt-0.5">
                          ROLE {r}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Require PIN when switching to the other role */}
              {needsPinToSwitch && (
                <div>
                  <label className="block text-[12px] font-medium text-[var(--accent-terracotta)] mb-1">
                    切換至「{profiles[selectedRole].name}」需輸入專屬密碼
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={8}
                    required
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      setPinError(null);
                    }}
                    placeholder="輸入 4 位數專屬密碼"
                    className="font-mono-num tracking-[0.25em] w-full rounded-xl border border-[var(--accent-terracotta)]/50 bg-[#FFFDF8] px-3.5 py-2 text-[14px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                  />
                  {pinError && (
                    <p className="text-[11px] text-[var(--accent-terracotta)] mt-1">
                      {pinError}
                    </p>
                  )}
                </div>
              )}

              {/* Invite Link Share Box */}
              {normalizedRoom && (
                <div className="rounded-xl bg-[#F6EFE2] border border-dashed border-[var(--border-subtle)] p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ink-secondary)]">
                      <Share2 size={12} />
                      分享給另一半的快速連結
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyInvite}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-terracotta)] hover:underline cursor-pointer"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      {copied ? '已複製' : '複製連結'}
                    </button>
                  </div>
                  <p className="font-mono-num text-[10px] text-[var(--ink-secondary)] break-all select-all">
                    {inviteUrl}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                {activeRoomCode ? (
                  <button
                    type="button"
                    onClick={onLeaveRoom}
                    className="px-3 py-2 rounded-xl text-[12px] text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
                  >
                    切回本地模式
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 rounded-xl text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-[13px] font-medium bg-[var(--accent-sage)] text-white hover:opacity-90 cursor-pointer"
                  >
                    {activeRoomCode === normalizedRoom
                      ? '更新身份'
                      : '連線進入卡冊'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
