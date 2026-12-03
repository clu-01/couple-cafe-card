import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Check,
  Gift,
  PenLine,
  Plus,
  Sparkles,
  Stamp,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import type {
  PersonalCard,
  PersonalCardType,
  PersonalStamp,
  Profile,
  RoleId,
  StampIconId,
  Voucher,
} from '../types';
import { StampIcon } from './StampIcon';
import { StampModal } from './StampModal';

interface StampGridProps {
  currentRole: RoleId;
  profiles: Record<RoleId, Profile>;
  personalCards: PersonalCard[];
  personalStamps: PersonalStamp[];
  onCreateCard: (card: Omit<PersonalCard, 'id' | 'createdAt'>) => Promise<PersonalCard>;
  onRenameCard: (
    cardId: string,
    title: string,
    subtitle?: string,
    targetReward?: string
  ) => Promise<void>;
  onDeleteCard: (cardId: string) => Promise<void>;
  onClaimCardReward: (cardId: string) => Promise<Voucher>;
  onGoToMyVouchers: () => void;
  onAddStamp: (payload: {
    cardId: string;
    fromRole: RoleId;
    toRole: RoleId;
    stampIcon: StampIconId;
    stampColor: string;
    stampLabel: string;
    note: string;
    date: string;
    rotation: number;
  }) => Promise<PersonalStamp>;
}

const ACCENT_PALETTE = [
  { label: '焦糖磚紅', value: '#B36243' },
  { label: '復古鼠尾草', value: '#637462' },
  { label: '焦糖金', value: '#BA8E5B' },
  { label: '乾燥玫瑰', value: '#B85D6F' },
];

export const StampGrid: React.FC<StampGridProps> = ({
  currentRole,
  profiles,
  personalCards,
  personalStamps,
  onCreateCard,
  onRenameCard,
  onDeleteCard,
  onClaimCardReward,
  onGoToMyVouchers,
  onAddStamp,
}) => {
  const partnerRole: RoleId = currentRole === 'A' ? 'B' : 'A';
  const [viewMode, setViewMode] = useState<'mine' | 'partner'>('partner');
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [isStampModalOpen, setIsStampModalOpen] = useState(false);
  const [selectedStamp, setSelectedStamp] = useState<PersonalStamp | null>(null);
  const [freshStampId, setFreshStampId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Create card modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newCardType, setNewCardType] = useState<PersonalCardType>('daily');
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newTargetReward, setNewTargetReward] = useState('');
  const [newTotalSlots, setNewTotalSlots] = useState<number>(10);
  const [newAccentColor, setNewAccentColor] = useState<string>('#B36243');

  // Rename / Delete card modal state
  const [renamingCard, setRenamingCard] = useState<PersonalCard | null>(null);
  const [renameTitle, setRenameTitle] = useState('');
  const [renameSubtitle, setRenameSubtitle] = useState('');
  const [renameTargetReward, setRenameTargetReward] = useState('');
  const [deletingCard, setDeletingCard] = useState<PersonalCard | null>(null);

  const ownerRole: RoleId = viewMode === 'mine' ? currentRole : partnerRole;
  const ownerProfile = profiles[ownerRole];
  const canStamp = viewMode === 'partner';

  const ownerCards = useMemo(
    () => personalCards.filter((c) => c.ownerRole === ownerRole),
    [personalCards, ownerRole]
  );

  useEffect(() => {
    if (ownerCards.length === 0) {
      setSelectedCardId(null);
      return;
    }
    if (!selectedCardId || !ownerCards.some((c) => c.id === selectedCardId)) {
      setSelectedCardId(ownerCards[0].id);
    }
  }, [ownerCards, selectedCardId]);

  const activeCard = useMemo(
    () => ownerCards.find((c) => c.id === selectedCardId) ?? ownerCards[0] ?? null,
    [ownerCards, selectedCardId]
  );

  const activeCardStamps = useMemo(() => {
    if (!activeCard) return [];
    return personalStamps
      .filter((s) => s.cardId === activeCard.id)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [personalStamps, activeCard]);

  const isCompleted = activeCard
    ? activeCardStamps.length >= activeCard.totalSlots
    : false;
  const isRewardCard = activeCard?.cardType === 'reward';

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3000);
  };

  const handleSwitchView = (mode: 'mine' | 'partner') => {
    setViewMode(mode);
    setSelectedCardId(null);
  };

  const openCreateModal = () => {
    setNewCardType('daily');
    setNewTitle('');
    setNewSubtitle('');
    setNewTargetReward('');
    setNewTotalSlots(10);
    setNewAccentColor(ownerProfile.avatarColor || '#B36243');
    setIsCreateOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    if (newCardType === 'reward' && !newTargetReward.trim()) return;
    const created = await onCreateCard({
      ownerRole,
      cardType: newCardType,
      title: newTitle.trim(),
      subtitle: newCardType === 'daily' ? newSubtitle.trim() || undefined : undefined,
      targetReward:
        newCardType === 'reward' ? newTargetReward.trim() : undefined,
      totalSlots: newTotalSlots,
      accentColor: newAccentColor,
    });
    setSelectedCardId(created.id);
    setIsCreateOpen(false);
  };

  const openRenameModal = (card: PersonalCard) => {
    setRenamingCard(card);
    setRenameTitle(card.title);
    setRenameSubtitle(card.subtitle ?? '');
    setRenameTargetReward(card.targetReward ?? '');
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingCard || !renameTitle.trim()) return;
    await onRenameCard(
      renamingCard.id,
      renameTitle.trim(),
      renamingCard.cardType === 'daily' ? renameSubtitle : undefined,
      renamingCard.cardType === 'reward' ? renameTargetReward : undefined
    );
    setRenamingCard(null);
  };

  const handleConfirmStamp = async (payload: {
    stampIcon: StampIconId;
    stampColor: string;
    stampLabel: string;
    note: string;
    date: string;
    rotation: number;
  }) => {
    if (!activeCard) return;
    setIsStampModalOpen(false);
    const created = await onAddStamp({
      cardId: activeCard.id,
      fromRole: currentRole,
      toRole: partnerRole,
      ...payload,
    });
    setFreshStampId(created.id);
    window.setTimeout(() => setFreshStampId(null), 900);
  };

  const handleClaimCardReward = async () => {
    if (!activeCard) return;
    try {
      const voucher = await onClaimCardReward(activeCard.id);
      showToast(`已領取「${voucher.rewardTitle}」票券（${voucher.code}）！`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : '領取失敗');
    }
  };

  const colsClass = activeCard?.totalSlots === 8 ? 'grid-cols-4' : 'grid-cols-5';
  const activeAccent = activeCard?.accentColor || ownerProfile.avatarColor;

  return (
    <div className="space-y-3.5">
      {/* Sub-toggle: My Card / Partner's Card + Points */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-xl bg-[var(--bg-desk)] p-1 border border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => handleSwitchView('mine')}
            className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
              viewMode === 'mine'
                ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            我的卡（{profiles[currentRole].name}）
          </button>
          <button
            type="button"
            onClick={() => handleSwitchView('partner')}
            className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
              viewMode === 'partner'
                ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            對方的卡（{profiles[partnerRole].name}）
          </button>
        </div>

        {/* Points badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF2E8] border border-[var(--border-subtle)]">
          <span className="text-[11px] text-[var(--ink-secondary)]">餘額</span>
          <span className="font-mono-num text-[13px] font-semibold text-[var(--accent-terracotta)]">
            {ownerProfile.points}
          </span>
          <span className="text-[11px] text-[var(--ink-secondary)]">pt</span>
        </div>
      </div>

      {/* Inline Toast */}
      {toastMsg && (
        <div className="rounded-xl bg-[var(--ink-primary)] text-[var(--bg-paper)] px-3.5 py-2.5 text-[12px] flex items-center justify-between gap-2 shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles size={14} className="text-[var(--accent-gold)] shrink-0" />
            <span className="truncate">{toastMsg}</span>
          </div>
          <button
            type="button"
            onClick={onGoToMyVouchers}
            className="text-[11px] font-medium text-[var(--accent-gold)] underline underline-offset-2 shrink-0 cursor-pointer"
          >
            前往票根
          </button>
        </div>
      )}

      {/* Named Cards Switcher Strip + Create New Stamp Card Button */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {ownerCards.map((card) => {
          const count = personalStamps.filter((s) => s.cardId === card.id).length;
          const done = count >= card.totalSlots;
          const selected = activeCard?.id === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setSelectedCardId(card.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] border whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                selected
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)] border-[var(--ink-primary)] shadow-xs'
                  : 'bg-[#FAF5EB] text-[var(--ink-secondary)] border-[var(--border-subtle)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {done ? (
                <Award size={11} className="text-[var(--accent-gold)]" />
              ) : card.cardType === 'reward' ? (
                <Gift
                  size={11}
                  className={
                    selected ? 'text-[var(--accent-gold)]' : 'text-[var(--accent-terracotta)]'
                  }
                />
              ) : null}
              <span className="max-w-[115px] truncate font-medium">{card.title}</span>
              <span
                className={`font-mono-num text-[10px] ${
                  selected ? 'opacity-80' : 'text-[var(--ink-secondary)]/80'
                }`}
              >
                {count}/{card.totalSlots}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-medium border border-dashed border-[var(--accent-terracotta)]/65 bg-[#FDF6EE] text-[var(--accent-terracotta)] hover:bg-[#FAF0E3] whitespace-nowrap transition-colors cursor-pointer shrink-0"
        >
          <Plus size={12} />
          新增集點卡
        </button>
      </div>

      {/* Physical Stamp Card Container */}
      {activeCard ? (
        <section className="relative rounded-2xl border border-[var(--border-subtle)] cardstock p-4 overflow-hidden">
          <div
            className="absolute top-0 left-0 right-0 h-[3px]"
            style={{ backgroundColor: activeAccent }}
          />

          {/* Completed Stamp Badge */}
          {isCompleted && (
            <div
              className="pointer-events-none absolute top-4 right-4 border-2 rounded-md px-2 py-0.5 font-serif-tc text-[11px] font-bold tracking-widest rotate-[-10deg] opacity-90"
              style={{
                borderColor: 'var(--accent-gold)',
                color: 'var(--accent-gold)',
                backgroundColor: 'rgba(252, 248, 239, 0.92)',
              }}
            >
              已達成
            </div>
          )}

          {/* Card Header with Editable Card Title & Delete Button */}
          <div className="pb-3 mb-3.5 border-b border-dashed border-[var(--border-subtle)] pr-14">
            {!isCompleted && (
              <button
                type="button"
                onClick={() => setDeletingCard(activeCard)}
                title="刪除此集點卡"
                aria-label="刪除此集點卡"
                className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-[var(--ink-secondary)]/60 hover:text-[var(--accent-terracotta)] hover:bg-[#FAF0E8] transition-colors cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            )}
            <div className="flex items-center flex-wrap gap-1.5">
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded ${
                  isRewardCard
                    ? 'bg-[#FAF0DC] text-[var(--accent-gold)] border border-[var(--accent-gold)]/35'
                    : 'bg-[var(--bg-desk)] text-[var(--ink-secondary)]'
                }`}
              >
                {isRewardCard ? (
                  <>
                    <Gift size={10} />
                    集滿直換獎勵卡
                  </>
                ) : (
                  <>
                    <Stamp size={10} />
                    日常集點 · 每格 +1pt
                  </>
                )}
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-gold)]">
                  <Award size={12} />
                  已集滿
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => openRenameModal(activeCard)}
              title="點擊修改這張集點卡的名稱或獎勵"
              className="group mt-1.5 flex items-center gap-1.5 text-left focus:outline-none cursor-pointer"
            >
              <h2 className="font-serif-tc text-[17px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-terracotta)] transition-colors">
                {activeCard.title}
              </h2>
              <PenLine
                size={13}
                className="text-[var(--ink-secondary)]/60 group-hover:text-[var(--accent-terracotta)] shrink-0 transition-colors"
              />
            </button>

            {/* Daily subtitle OR Reward banner */}
            {isRewardCard ? (
              <div className="mt-2.5 px-3 py-2 rounded-xl bg-[#F8F0E0] border border-dashed border-[var(--accent-gold)]/45 flex items-center gap-2 text-[12px]">
                <Gift size={14} className="text-[var(--accent-gold)] shrink-0" />
                <span className="text-[var(--ink-secondary)] shrink-0">集滿直換：</span>
                <span className="text-[var(--ink-primary)] font-medium truncate">
                  {activeCard.targetReward || '專屬達成獎勵'}
                </span>
              </div>
            ) : (
              <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5">
                {activeCard.subtitle
                  ? activeCard.subtitle
                  : canStamp && !isCompleted
                    ? '點擊空白印格，為對方蓋上一枚印章（+1 點）'
                    : '點擊已蓋章的格子，查看當時留下的紙條'}
              </p>
            )}
          </div>

          {/* Stamp Slots Grid */}
          <div className={`grid ${colsClass} gap-2.5 py-1`}>
            {Array.from({ length: activeCard.totalSlots }).map((_, idx) => {
              const stamp = activeCardStamps[idx];
              const isNextSlot =
                idx === activeCardStamps.length && canStamp && !isCompleted;
              const isFresh = stamp && stamp.id === freshStampId;

              if (stamp) {
                const inkColor = stamp.stampColor || activeAccent;
                return (
                  <button
                    key={stamp.id}
                    type="button"
                    onClick={() => setSelectedStamp(stamp)}
                    title={`${stamp.date}：${stamp.note}`}
                    className="group relative aspect-square rounded-full border border-dashed border-[var(--border-subtle)] bg-[#F7F0E2]/70 flex items-center justify-center hover:border-[var(--accent-terracotta)]/50 transition-colors cursor-pointer"
                  >
                    <div
                      className={`stamp-ink w-[86%] h-[86%] rounded-full border-[1.8px] flex flex-col items-center justify-center ${
                        isFresh ? 'animate-stamp-drop' : ''
                      }`}
                      style={
                        {
                          '--stamp-rot': `${stamp.rotation}deg`,
                          transform: isFresh
                            ? undefined
                            : `rotate(${stamp.rotation}deg)`,
                          borderColor: inkColor,
                          color: inkColor,
                          backgroundColor: `${inkColor}0E`,
                        } as React.CSSProperties
                      }
                    >
                      <StampIcon id={stamp.stampIcon} size={18} strokeWidth={1.85} />
                      <span className="font-mono-num text-[8px] leading-none mt-0.5 opacity-85">
                        {stamp.date.slice(5).replace('-', '/')}
                      </span>
                    </div>
                  </button>
                );
              }

              return (
                <button
                  key={`empty-${idx}`}
                  type="button"
                  disabled={!canStamp || isCompleted}
                  onClick={() => canStamp && !isCompleted && setIsStampModalOpen(true)}
                  className={`relative aspect-square rounded-full border border-dashed flex flex-col items-center justify-center transition-all ${
                    isNextSlot
                      ? 'bg-[#FDF6EE] hover:scale-[1.04] cursor-pointer shadow-xs'
                      : canStamp && !isCompleted
                        ? 'border-[var(--border-subtle)] text-[var(--ink-secondary)]/55 hover:border-[var(--accent-terracotta)]/50 hover:text-[var(--accent-terracotta)] cursor-pointer'
                        : 'border-[var(--border-subtle)]/80 text-[var(--ink-secondary)]/35 cursor-default'
                  }`}
                  style={
                    isNextSlot
                      ? { borderColor: activeAccent, color: activeAccent }
                      : undefined
                  }
                >
                  {isNextSlot ? (
                    <Plus size={16} strokeWidth={2} />
                  ) : (
                    <span className="font-mono-num text-[11px]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Direct Reward Claim Strip for Completed Reward Card */}
          {isRewardCard && isCompleted && (
            <div className="mt-4 pt-3 border-t border-dashed border-[var(--border-subtle)]">
              {activeCard.claimedAt ? (
                <div className="flex items-center justify-between text-[12px] bg-[#F8F0E0] rounded-xl px-3.5 py-2.5 border border-[var(--accent-gold)]/35">
                  <span className="inline-flex items-center gap-1.5 font-mono-num text-[var(--accent-gold)] font-medium">
                    <Ticket size={13} />
                    已領取票券：{activeCard.voucherCode}
                  </span>
                  <button
                    type="button"
                    onClick={onGoToMyVouchers}
                    className="text-[11px] font-medium text-[var(--ink-primary)] underline decoration-dotted underline-offset-2 cursor-pointer"
                  >
                    前往我的票根 →
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleClaimCardReward}
                  className="w-full py-2.5 px-4 rounded-xl bg-[var(--accent-gold)] text-white text-[13px] font-medium flex items-center justify-center gap-1.5 shadow-xs hover:opacity-95 cursor-pointer"
                >
                  <Gift size={15} />
                  已集滿！直接領取「{activeCard.targetReward}」兌換券
                </button>
              )}
            </div>
          )}

          {/* Card Footer */}
          <div className="mt-3.5 pt-3 border-t border-dashed border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
            <span className="font-mono-num">
              PROGRESS: {activeCardStamps.length} / {activeCard.totalSlots}
            </span>
            <button
              type="button"
              onClick={() => setDeletingCard(activeCard)}
              className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-secondary)]/75 hover:text-[var(--accent-terracotta)] cursor-pointer"
            >
              <Trash2 size={11} />
              刪除卡片
            </button>
          </div>
        </section>
      ) : (
        <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] cardstock p-8 text-center space-y-3">
          <p className="text-[13px] text-[var(--ink-secondary)]">
            {ownerProfile.name} 目前還沒有集點卡
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] text-white text-[12px] font-medium cursor-pointer"
          >
            <Plus size={14} />
            建立第一張集點卡
          </button>
        </div>
      )}

      {/* Primary Action CTA when viewing partner's active incomplete card */}
      {activeCard && canStamp && !isCompleted && (
        <button
          type="button"
          onClick={() => setIsStampModalOpen(true)}
          className="w-full py-3 px-4 rounded-xl text-white text-[13px] font-medium flex items-center justify-center gap-2 shadow-xs hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
          style={{ backgroundColor: activeAccent }}
        >
          <Sparkles size={15} />
          在「{activeCard.title}」幫 {ownerProfile.name} 蓋章
          {isRewardCard ? '' : '（+1 點）'}
        </button>
      )}

      {/* Recent notes preview strip */}
      {activeCard && activeCardStamps.length > 0 && (
        <div className="rounded-xl bg-[#F6EFE2] border border-[var(--border-subtle)] p-3.5">
          <p className="text-[11px] font-medium text-[var(--ink-secondary)] mb-2">
            這張卡最近一枚紙條
          </p>
          {(() => {
            const latest = activeCardStamps[activeCardStamps.length - 1];
            const inkColor = latest.stampColor || activeAccent;
            return (
              <div className="flex items-start gap-2.5">
                <div
                  className="stamp-ink w-8 h-8 rounded-full border flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    borderColor: inkColor,
                    color: inkColor,
                  }}
                >
                  <StampIcon id={latest.stampIcon} size={15} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-[var(--ink-primary)] leading-relaxed">
                    「{latest.note}」
                  </p>
                  <p className="font-mono-num text-[11px] text-[var(--ink-secondary)] mt-1">
                    {latest.date} · by {profiles[latest.fromRole].name}
                    {latest.stampLabel ? ` · ${latest.stampLabel}` : ''}
                  </p>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Create New Stamp Card Modal */}
      {isCreateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(58,43,33,0.42)] backdrop-blur-[2px] p-4"
          onClick={() => setIsCreateOpen(false)}
        >
          <div
            className="animate-modal-in w-full max-w-[385px] rounded-2xl cardstock border border-[var(--border-subtle)] shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between px-5 pt-5 pb-3 border-b border-dashed border-[var(--border-subtle)]">
              <div>
                <h3 className="font-serif-tc text-[17px] font-semibold text-[var(--ink-primary)]">
                  為 {ownerProfile.name} 建立新集點卡
                </h3>
                <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5">
                  選擇「日常集點」或「集滿直換專屬獎勵」
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                aria-label="關閉"
                className="p-1 rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4">
              {/* Card Mode Selector */}
              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  集點卡類型
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewCardType('daily')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      newCardType === 'daily'
                        ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)] border-[var(--ink-primary)]'
                        : 'bg-[#FFFDF8] text-[var(--ink-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[12px] font-semibold">
                      <Stamp size={13} />
                      日常集點卡
                    </div>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        newCardType === 'daily' ? 'opacity-80' : 'text-[var(--ink-secondary)]'
                      }`}
                    >
                      每格 +1 pt，於菜單兌換
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewCardType('reward')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      newCardType === 'reward'
                        ? 'bg-[var(--accent-gold)] text-white border-[var(--accent-gold)]'
                        : 'bg-[#FFFDF8] text-[var(--ink-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[12px] font-semibold">
                      <Gift size={13} />
                      集滿直換獎勵
                    </div>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        newCardType === 'reward' ? 'opacity-90' : 'text-[var(--ink-secondary)]'
                      }`}
                    >
                      寫好獎勵，集滿直接領券
                    </p>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  集點卡名稱
                </label>
                <input
                  type="text"
                  required
                  maxLength={24}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={
                    newCardType === 'reward'
                      ? '例如：早起運動 5 次、不熬夜挑戰'
                      : '例如：日常感謝集點卡、暖心小事紀錄'
                  }
                  className="font-serif-tc w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2.5 text-[14px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                />
              </div>

              {newCardType === 'reward' ? (
                <div>
                  <label className="block text-[12px] font-medium text-[var(--accent-gold)] mb-1.5">
                    集滿直接兌換的獎勵（必填）
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={newTargetReward}
                    onChange={(e) => setNewTargetReward(e.target.value)}
                    placeholder="例如：一起去吃預約制甜點、買那雙想很久的球鞋"
                    className="w-full rounded-xl border border-[var(--accent-gold)]/50 bg-[#FFFDF8] px-3.5 py-2.5 text-[13px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-gold)]"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                    卡片副標語（選填）
                  </label>
                  <input
                    type="text"
                    maxLength={50}
                    value={newSubtitle}
                    onChange={(e) => setNewSubtitle(e.target.value)}
                    placeholder="寫一句關於這張集點卡的小註解..."
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2 text-[13px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                    目標格數
                  </label>
                  <div className="flex gap-1.5">
                    {[5, 8, 10].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setNewTotalSlots(n)}
                        className={`flex-1 py-2 rounded-xl font-mono-num text-[12px] border transition-all cursor-pointer ${
                          newTotalSlots === n
                            ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)] border-[var(--ink-primary)]'
                            : 'bg-[#FFFDF8] text-[var(--ink-secondary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {n} 格
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                    卡片主題色
                  </label>
                  <div className="flex items-center gap-2 pt-1.5">
                    {ACCENT_PALETTE.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        title={c.label}
                        onClick={() => setNewAccentColor(c.value)}
                        className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                          newAccentColor === c.value
                            ? 'scale-110 ring-2 ring-offset-2 ring-[var(--ink-primary)]'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c.value }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 rounded-xl text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-[13px] font-medium text-white cursor-pointer hover:opacity-90"
                  style={{ backgroundColor: newAccentColor }}
                >
                  建立集點卡
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rename Existing Stamp Card Modal */}
      {renamingCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(58,43,33,0.42)] backdrop-blur-[2px] p-4"
          onClick={() => setRenamingCard(null)}
        >
          <div
            className="animate-modal-in w-full max-w-[360px] rounded-2xl cardstock border border-[var(--border-subtle)] shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-dashed border-[var(--border-subtle)]">
              <h3 className="font-serif-tc text-[16px] font-semibold text-[var(--ink-primary)]">
                修改集點卡資訊
              </h3>
              <button
                type="button"
                onClick={() => setRenamingCard(null)}
                aria-label="關閉"
                className="p-1 rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleRenameSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  集點卡名稱
                </label>
                <input
                  type="text"
                  required
                  maxLength={24}
                  value={renameTitle}
                  onChange={(e) => setRenameTitle(e.target.value)}
                  className="font-serif-tc w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2.5 text-[14px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                />
              </div>

              {renamingCard.cardType === 'reward' ? (
                <div>
                  <label className="block text-[12px] font-medium text-[var(--accent-gold)] mb-1.5">
                    集滿直接兌換的獎勵
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={renameTargetReward}
                    onChange={(e) => setRenameTargetReward(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2 text-[13px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-gold)]"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                    卡片副標語（選填）
                  </label>
                  <input
                    type="text"
                    maxLength={50}
                    value={renameSubtitle}
                    onChange={(e) => setRenameSubtitle(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2 text-[13px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRenamingCard(null)}
                  className="px-4 py-2 rounded-xl text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-[13px] font-medium bg-[var(--accent-terracotta)] text-white inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
                >
                  <Check size={14} />
                  儲存修改
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stamp creation modal */}
      {activeCard && isStampModalOpen && (
        <StampModal
          title={activeCard.title}
          subtitle={`送給 ${ownerProfile.name} 的第 ${
            activeCardStamps.length + 1
          } / ${activeCard.totalSlots} 枚印章${
            isRewardCard ? '（集滿即可直換獎勵）' : '（對方將獲得 +1 點）'
          }`}
          onClose={() => setIsStampModalOpen(false)}
          onConfirm={handleConfirmStamp}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(58,43,33,0.45)] backdrop-blur-[2px] p-4"
          onClick={() => setDeletingCard(null)}
        >
          <div
            className="animate-modal-in w-full max-w-[330px] rounded-2xl cardstock border border-[var(--border-subtle)] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif-tc text-[16px] font-semibold text-[var(--ink-primary)]">
              確定刪除這張集點卡？
            </h3>
            <p className="text-[12px] text-[var(--ink-secondary)] mt-2 leading-relaxed">
              將刪除「<strong className="text-[var(--ink-primary)]">{deletingCard.title}</strong>」與這張卡上的印章紀錄（已累積的點數餘額不會受影響）。
            </p>
            <div className="flex justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={() => setDeletingCard(null)}
                className="px-4 py-2 rounded-xl text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = deletingCard.id;
                  setDeletingCard(null);
                  await onDeleteCard(id);
                  setSelectedCardId(null);
                  showToast('已刪除集點卡');
                }}
                className="px-4 py-2 rounded-xl text-[13px] font-medium bg-[var(--accent-terracotta)] text-white hover:opacity-90 cursor-pointer"
              >
                確認刪除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View note card modal */}
      {selectedStamp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(58,43,33,0.4)] backdrop-blur-[2px] p-4"
          onClick={() => setSelectedStamp(null)}
        >
          <div
            className="animate-modal-in w-full max-w-[340px] rounded-2xl cardstock border border-[var(--border-subtle)] p-5 shadow-xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedStamp(null)}
              aria-label="關閉"
              className="absolute top-3.5 right-3.5 p-1 rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 pb-3 border-b border-dashed border-[var(--border-subtle)]">
              <div
                className="stamp-ink w-12 h-12 rounded-full border-2 flex items-center justify-center shrink-0"
                style={{
                  borderColor: selectedStamp.stampColor || activeAccent,
                  color: selectedStamp.stampColor || activeAccent,
                  transform: `rotate(${selectedStamp.rotation}deg)`,
                }}
              >
                <StampIcon id={selectedStamp.stampIcon} size={22} />
              </div>
              <div>
                <p className="font-serif-tc text-[15px] font-semibold text-[var(--ink-primary)]">
                  來自 {profiles[selectedStamp.fromRole].name} 的
                  {selectedStamp.stampLabel ? `${selectedStamp.stampLabel}` : ''}紙條
                </p>
                <p className="font-mono-num text-[11px] text-[var(--ink-secondary)] mt-0.5">
                  {selectedStamp.date}
                </p>
              </div>
            </div>

            <p className="text-[14px] text-[var(--ink-primary)] leading-7 py-4">
              「{selectedStamp.note}」
            </p>

            <div className="flex items-center justify-between pt-2 border-t border-dashed border-[var(--border-subtle)] text-[11px] text-[var(--ink-secondary)]">
              <span>To {profiles[selectedStamp.toRole].name}</span>
              <span
                className="font-mono-num font-medium"
                style={{ color: selectedStamp.stampColor || activeAccent }}
              >
                {isRewardCard ? 'REWARD CARD' : '+1 POINT'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
