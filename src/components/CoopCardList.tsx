import React, { useState } from 'react';
import { Award, Gift, Plus, Trash2, X } from 'lucide-react';
import type { CoopCard, CoopStamp, Profile, RoleId, StampIconId } from '../types';
import { StampIcon } from './StampIcon';
import { StampModal } from './StampModal';

interface CoopCardListProps {
  currentRole: RoleId;
  profiles: Record<RoleId, Profile>;
  coopCards: CoopCard[];
  onCreateCard: (card: Omit<CoopCard, 'id' | 'stamps'>) => Promise<CoopCard>;
  onDeleteCard: (cardId: string) => Promise<void>;
  onAddStamp: (
    cardId: string,
    stamp: Omit<CoopStamp, 'id'>
  ) => Promise<void>;
}

const ACCENT_PALETTE = [
  { label: '焦糖磚紅', value: '#B86B4B' },
  { label: '鼠尾草綠', value: '#6E7F6E' },
  { label: '焦糖金', value: '#C49A6C' },
  { label: '深焙拿鐵', value: '#6D5242' },
];

export const CoopCardList: React.FC<CoopCardListProps> = ({
  currentRole,
  profiles,
  coopCards,
  onCreateCard,
  onDeleteCard,
  onAddStamp,
}) => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [stampingCard, setStampingCard] = useState<CoopCard | null>(null);
  const [deletingCard, setDeletingCard] = useState<CoopCard | null>(null);
  const [viewingNote, setViewingNote] = useState<{
    card: CoopCard;
    stamp: CoopStamp;
  } | null>(null);
  const [freshStampKey, setFreshStampKey] = useState<string | null>(null);

  // Create form state
  const [title, setTitle] = useState('');
  const [targetReward, setTargetReward] = useState('');
  const [totalSlots, setTotalSlots] = useState<number>(8);
  const [accentColor, setAccentColor] = useState<string>('#B86B4B');

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onCreateCard({
      title: title.trim(),
      targetReward: targetReward.trim() || '一起慶祝這個專屬時刻 ✨',
      totalSlots,
      accentColor,
    });
    setTitle('');
    setTargetReward('');
    setTotalSlots(8);
    setAccentColor('#B86B4B');
    setIsCreateOpen(false);
  };

  const handleConfirmStamp = async (payload: {
    stampIcon: StampIconId;
    stampColor: string;
    stampLabel: string;
    note: string;
    date: string;
    rotation: number;
  }) => {
    if (!stampingCard) return;
    const cardId = stampingCard.id;
    const nextSlotIdx = stampingCard.stamps.length;
    setStampingCard(null);
    await onAddStamp(cardId, {
      addedBy: currentRole,
      ...payload,
    });
    setFreshStampKey(`${cardId}_${nextSlotIdx}`);
    window.setTimeout(() => setFreshStampKey(null), 900);
  };

  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-serif-tc text-[17px] font-semibold text-[var(--ink-primary)]">
            共同回憶卡冊
          </h2>
          <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5">
            兩人一起收集的約會與生活里程碑
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-paper)] text-[12px] font-medium hover:opacity-90 transition-opacity cursor-pointer shrink-0"
        >
          <Plus size={14} />
          新增主題卡
        </button>
      </div>

      {/* Cards List */}
      {coopCards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] cardstock p-8 text-center space-y-3">
          <p className="text-[13px] text-[var(--ink-secondary)]">
            還沒有共同回憶主題卡，一起建立第一張專屬約會卡吧 ☕
          </p>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-paper)] text-[12px] font-medium cursor-pointer"
          >
            <Plus size={14} />
            新增第一張主題卡
          </button>
        </div>
      ) : (
      <div className="space-y-4">
        {coopCards.map((card) => {
          const isCompleted = card.stamps.length >= card.totalSlots;
          const colsClass = card.totalSlots === 8 ? 'grid-cols-4' : 'grid-cols-5';

          return (
            <article
              key={card.id}
              className="relative rounded-2xl border border-[var(--border-subtle)] cardstock p-4 overflow-hidden"
            >
              {/* Top subtle accent stripe */}
              <div
                className="absolute top-0 left-0 right-0 h-[3px]"
                style={{ backgroundColor: card.accentColor }}
              />

              {/* Delete button */}
              {!isCompleted && (
                <button
                  type="button"
                  onClick={() => setDeletingCard(card)}
                  title="刪除此主題卡"
                  aria-label="刪除此主題卡"
                  className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-[var(--ink-secondary)]/60 hover:text-[var(--accent-terracotta)] hover:bg-[#FAF0E8] transition-colors cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              )}

              {/* Completed Stamp Badge */}
              {isCompleted && (
                <div
                  className="pointer-events-none absolute top-3.5 right-3.5 border-2 rounded-md px-2 py-0.5 font-serif-tc text-[11px] font-bold tracking-widest rotate-[-10deg] opacity-90"
                  style={{
                    borderColor: 'var(--accent-gold)',
                    color: 'var(--accent-gold)',
                    backgroundColor: 'rgba(255, 253, 249, 0.92)',
                  }}
                >
                  已達成
                </div>
              )}

              {/* Card Title & Progress */}
              <div className="pr-14">
                <h3 className="font-serif-tc text-[16px] font-semibold text-[var(--ink-primary)]">
                  {card.title}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className="font-mono-num text-[11px] font-semibold"
                    style={{ color: card.accentColor }}
                  >
                    {card.stamps.length} / {card.totalSlots}
                  </span>
                  <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-desk)] overflow-hidden max-w-[120px]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(
                          100,
                          (card.stamps.length / card.totalSlots) * 100
                        )}%`,
                        backgroundColor: card.accentColor,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Target Reward Banner */}
              <div className="mt-3 px-3 py-2 rounded-xl bg-[#FAF5EC] border border-dashed border-[var(--border-subtle)] flex items-center gap-2 text-[12px]">
                {isCompleted ? (
                  <Award size={14} className="text-[var(--accent-gold)] shrink-0" />
                ) : (
                  <Gift size={14} style={{ color: card.accentColor }} className="shrink-0" />
                )}
                <span className="text-[var(--ink-secondary)] shrink-0">
                  {isCompleted ? '已解鎖獎勵：' : '集滿獎勵：'}
                </span>
                <span className="text-[var(--ink-primary)] font-medium truncate">
                  {card.targetReward}
                </span>
              </div>

              {/* Stamp Slots Grid */}
              <div className={`grid ${colsClass} gap-2.5 mt-3.5`}>
                {Array.from({ length: card.totalSlots }).map((_, idx) => {
                  const stamp = card.stamps[idx];
                  const isNext = idx === card.stamps.length && !isCompleted;
                  const isFresh = freshStampKey === `${card.id}_${idx}`;

                  if (stamp) {
                    const inkColor = stamp.stampColor || card.accentColor;
                    return (
                      <button
                        key={stamp.id}
                        type="button"
                        onClick={() => setViewingNote({ card, stamp })}
                        className="aspect-square rounded-full border border-dashed border-[var(--border-subtle)] bg-[#FAF5EC]/70 flex items-center justify-center hover:border-[var(--ink-secondary)]/50 transition-colors cursor-pointer"
                      >
                        <div
                          className={`stamp-ink w-[85%] h-[85%] rounded-full border-[1.7px] flex flex-col items-center justify-center ${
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
                          <StampIcon id={stamp.stampIcon} size={16} strokeWidth={1.85} />
                          <span className="font-mono-num text-[8px] leading-none mt-0.5 opacity-85">
                            {stamp.date.slice(5).replace('-', '/')}
                          </span>
                        </div>
                      </button>
                    );
                  }

                  return (
                    <button
                      key={`coop-empty-${idx}`}
                      type="button"
                      disabled={isCompleted}
                      onClick={() => !isCompleted && setStampingCard(card)}
                      className={`aspect-square rounded-full border border-dashed flex items-center justify-center transition-all ${
                        isNext
                          ? 'bg-[#FDF6EE] hover:scale-[1.04] cursor-pointer'
                          : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]/45 hover:border-[var(--ink-secondary)]/70 cursor-pointer'
                      }`}
                      style={
                        isNext
                          ? { borderColor: card.accentColor, color: card.accentColor }
                          : undefined
                      }
                    >
                      {isNext ? (
                        <Plus size={15} strokeWidth={2} />
                      ) : (
                        <span className="font-mono-num text-[10px]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {isCompleted && (
                <div className="mt-3 pt-2.5 border-t border-dashed border-[var(--border-subtle)] flex justify-end">
                  <button
                    type="button"
                    onClick={() => setDeletingCard(card)}
                    className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-secondary)]/75 hover:text-[var(--accent-terracotta)] cursor-pointer"
                  >
                    <Trash2 size={11} />
                    刪除卡片
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
      )}

      {/* Delete Coop Card Confirmation Modal */}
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
              確定刪除這張共同主題卡？
            </h3>
            <p className="text-[12px] text-[var(--ink-secondary)] mt-2 leading-relaxed">
              將移除「<strong className="text-[var(--ink-primary)]">{deletingCard.title}</strong>」與卡上的共同印章紀錄。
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
                }}
                className="px-4 py-2 rounded-xl text-[13px] font-medium bg-[var(--accent-terracotta)] text-white hover:opacity-90 cursor-pointer"
              >
                確認刪除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create New Coop Card Modal */}
      {isCreateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(62,47,38,0.42)] backdrop-blur-[2px] p-4"
          onClick={() => setIsCreateOpen(false)}
        >
          <div
            className="animate-modal-in w-full max-w-[380px] rounded-2xl bg-[var(--bg-paper)] border border-[var(--border-subtle)] shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-dashed border-[var(--border-subtle)]">
              <h3 className="font-serif-tc text-[17px] font-semibold text-[var(--ink-primary)]">
                新增共同回憶主題卡
              </h3>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="p-1 rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  主題名稱
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：一起看 8 場午夜電影、探訪 10 家拉麵店"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-white/80 px-3.5 py-2.5 text-[13px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  集滿共同獎勵
                </label>
                <input
                  type="text"
                  value={targetReward}
                  onChange={(e) => setTargetReward(e.target.value)}
                  placeholder="例如：訂一間一直想吃的私廚晚餐"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-white/80 px-3.5 py-2.5 text-[13px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                    總格數
                  </label>
                  <div className="flex gap-1.5">
                    {[5, 8, 10].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setTotalSlots(n)}
                        className={`flex-1 py-2 rounded-xl font-mono-num text-[12px] border transition-all cursor-pointer ${
                          totalSlots === n
                            ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                            : 'bg-white/70 text-[var(--ink-secondary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {n} 格
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                    印泥主題色
                  </label>
                  <div className="flex items-center gap-2 pt-1.5">
                    {ACCENT_PALETTE.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        title={c.label}
                        onClick={() => setAccentColor(c.value)}
                        className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                          accentColor === c.value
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
                  style={{ backgroundColor: accentColor }}
                >
                  建立主題卡
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stamp Modal for Coop Card */}
      {stampingCard && (
        <StampModal
          title={stampingCard.title}
          subtitle={`由 ${profiles[currentRole].name} 記錄第 ${
            stampingCard.stamps.length + 1
          } / ${stampingCard.totalSlots} 格共同回憶`}
          placeholder="記下今天去了哪裡、吃了什麼、或最喜歡的瞬間..."
          submitLabel="蓋章記錄回憶"
          onClose={() => setStampingCard(null)}
          onConfirm={handleConfirmStamp}
        />
      )}

      {/* View Coop Stamp Note Modal */}
      {viewingNote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(62,47,38,0.4)] backdrop-blur-[2px] p-4"
          onClick={() => setViewingNote(null)}
        >
          <div
            className="animate-modal-in w-full max-w-[340px] rounded-2xl bg-[var(--bg-paper)] border border-[var(--border-subtle)] p-5 shadow-xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setViewingNote(null)}
              aria-label="關閉"
              className="absolute top-3.5 right-3.5 p-1 rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 pb-3 border-b border-dashed border-[var(--border-subtle)]">
              <div
                className="w-11 h-11 rounded-full border-2 flex items-center justify-center shrink-0"
                style={{
                  borderColor: viewingNote.card.accentColor,
                  color: viewingNote.card.accentColor,
                  transform: `rotate(${viewingNote.stamp.rotation}deg)`,
                }}
              >
                <StampIcon id={viewingNote.stamp.stampIcon} size={20} />
              </div>
              <div className="min-w-0">
                <p className="font-serif-tc text-[15px] font-semibold text-[var(--ink-primary)] truncate">
                  {viewingNote.card.title}
                </p>
                <p className="font-mono-num text-[11px] text-[var(--ink-secondary)] mt-0.5">
                  {viewingNote.stamp.date} · by {profiles[viewingNote.stamp.addedBy].name}
                </p>
              </div>
            </div>

            <p className="text-[14px] text-[var(--ink-primary)] leading-7 py-4">
              「{viewingNote.stamp.note}」
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
