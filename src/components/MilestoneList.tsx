import React, { useMemo, useState } from 'react';
import {
  Award,
  CalendarHeart,
  Check,
  Gift,
  Lock,
  PenLine,
  Plus,
  Sparkles,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import type { Milestone, MilestoneType, RoleId, Voucher } from '../types';

interface MilestoneListProps {
  currentRole: RoleId;
  coupleStartDate?: string;
  completedCardsCount: number;
  milestones: Milestone[];
  onUpdateStartDate: (date: string) => Promise<void>;
  onCreateMilestone: (
    milestone: Omit<Milestone, 'id' | 'createdAt'>
  ) => Promise<Milestone>;
  onDeleteMilestone: (milestoneId: string) => Promise<void>;
  onClaimReward: (milestoneId: string, holderRole: RoleId) => Promise<Voucher>;
  onGoToVouchers: () => void;
}

function getTodayDateOnly(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseDateOnly(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function daysBetween(from: Date, to: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((to.getTime() - from.getTime()) / msPerDay);
}

export function isMilestoneUnlocked(
  milestone: Milestone,
  completedCardsCount: number
): boolean {
  if (milestone.type === 'completed_cards') {
    return completedCardsCount >= (milestone.targetCount ?? 1);
  }
  if (milestone.type === 'anniversary' && milestone.targetDate) {
    const today = getTodayDateOnly();
    const target = parseDateOnly(milestone.targetDate);
    return today.getTime() >= target.getTime();
  }
  return false;
}

export const MilestoneList: React.FC<MilestoneListProps> = ({
  currentRole,
  coupleStartDate,
  completedCardsCount,
  milestones,
  onUpdateStartDate,
  onCreateMilestone,
  onDeleteMilestone,
  onClaimReward,
  onGoToVouchers,
}) => {
  const [filter, setFilter] = useState<'all' | MilestoneType>('all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditingStartDate, setIsEditingStartDate] = useState(false);
  const [draftStartDate, setDraftStartDate] = useState(coupleStartDate || '');
  const [deletingMilestone, setDeletingMilestone] = useState<Milestone | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Create Milestone Form State
  const [mType, setMType] = useState<MilestoneType>('anniversary');
  const [mTitle, setMTitle] = useState('');
  const [mTargetDate, setMTargetDate] = useState('');
  const [mTargetCount, setMTargetCount] = useState<number>(3);
  const [mRewardTitle, setMRewardTitle] = useState('');
  const [mRewardDesc, setMRewardDesc] = useState('');

  const today = useMemo(() => getTodayDateOnly(), []);
  const daysTogether = useMemo(() => {
    if (!coupleStartDate) return null;
    const start = parseDateOnly(coupleStartDate);
    return Math.max(1, daysBetween(start, today) + 1);
  }, [coupleStartDate, today]);

  const filteredMilestones = useMemo(() => {
    const list =
      filter === 'all'
        ? milestones
        : milestones.filter((m) => m.type === filter);

    // Sort: claimable first, then locked in-progress, then claimed
    return [...list].sort((a, b) => {
      const aUnlocked = isMilestoneUnlocked(a, completedCardsCount);
      const bUnlocked = isMilestoneUnlocked(b, completedCardsCount);
      const aScore = a.claimedAt ? 2 : aUnlocked ? 0 : 1;
      const bScore = b.claimedAt ? 2 : bUnlocked ? 0 : 1;
      return aScore - bScore;
    });
  }, [milestones, filter, completedCardsCount]);

  const claimableCount = useMemo(
    () =>
      milestones.filter(
        (m) => !m.claimedAt && isMilestoneUnlocked(m, completedCardsCount)
      ).length,
    [milestones, completedCardsCount]
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const handleSaveStartDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftStartDate) return;
    await onUpdateStartDate(draftStartDate);
    setIsEditingStartDate(false);
    showToast('已更新我們的紀念日起始日');
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mTitle.trim() || !mRewardTitle.trim()) return;
    await onCreateMilestone({
      type: mType,
      title: mTitle.trim(),
      targetDate: mType === 'anniversary' ? mTargetDate : undefined,
      targetCount:
        mType === 'completed_cards' ? Math.max(1, Number(mTargetCount) || 1) : undefined,
      rewardTitle: mRewardTitle.trim(),
      rewardDescription:
        mRewardDesc.trim() || '達成此里程碑即可免費兌換的專屬紀念體驗。',
    });
    setMTitle('');
    setMRewardTitle('');
    setMRewardDesc('');
    setIsCreateOpen(false);
    showToast('已新增一項專屬里程碑與兌換項目！');
  };

  const handleClaim = async (milestone: Milestone) => {
    try {
      const voucher = await onClaimReward(milestone.id, currentRole);
      showToast(`已領取「${milestone.rewardTitle}」專屬票券（${voucher.code}）`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : '領取失敗');
    }
  };

  return (
    <div className="space-y-4">
      {/* Commemorative Header Card: Days Together + Completed Cards */}
      <section className="relative rounded-2xl border border-[var(--border-subtle)] cardstock p-4 overflow-hidden">
        <div
          className="absolute top-0 left-0 right-0 h-[3px]"
          style={{ backgroundColor: 'var(--accent-gold)' }}
        />

        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-mono-num text-[10px] tracking-[0.2em] uppercase text-[var(--accent-gold)] font-semibold">
              OUR MILESTONES
            </p>
            {daysTogether !== null ? (
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="font-serif-tc text-[14px] text-[var(--ink-secondary)]">
                  在一起第
                </span>
                <span className="font-mono-num text-[26px] font-bold text-[var(--ink-primary)] leading-none">
                  {daysTogether}
                </span>
                <span className="font-serif-tc text-[14px] text-[var(--ink-secondary)]">
                  天
                </span>
              </div>
            ) : (
              <p className="font-serif-tc text-[15px] font-semibold text-[var(--ink-primary)] mt-1.5">
                尚未設定紀念日起始日
              </p>
            )}

            {isEditingStartDate ? (
              <form
                onSubmit={handleSaveStartDate}
                className="mt-2 flex items-center gap-1.5"
              >
                <input
                  type="date"
                  required
                  value={draftStartDate}
                  onChange={(e) => setDraftStartDate(e.target.value)}
                  className="font-mono-num text-[11px] rounded-lg border border-[var(--border-subtle)] bg-[#FFFDF8] px-2 py-1 text-[var(--ink-primary)]"
                />
                <button
                  type="submit"
                  className="p-1 rounded-lg bg-[var(--accent-terracotta)] text-white cursor-pointer"
                  aria-label="儲存起始日"
                >
                  <Check size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingStartDate(false)}
                  className="p-1 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
                  aria-label="取消"
                >
                  <X size={12} />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDraftStartDate(coupleStartDate || '');
                  setIsEditingStartDate(true);
                }}
                className="mt-1 inline-flex items-center gap-1 font-mono-num text-[11px] text-[var(--ink-secondary)] hover:text-[var(--accent-terracotta)] cursor-pointer"
              >
                <span>
                  {coupleStartDate ? `Since ${coupleStartDate}` : '點此設定紀念日起始日'}
                </span>
                <PenLine size={10} />
              </button>
            )}
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <div className="px-2.5 py-1.5 rounded-xl bg-[#F5ECDC] border border-[var(--border-subtle)] text-right">
              <p className="text-[10px] text-[var(--ink-secondary)]">累計集滿卡片</p>
              <p className="font-mono-num text-[15px] font-bold text-[var(--ink-primary)]">
                {completedCardsCount}{' '}
                <span className="text-[11px] font-normal text-[var(--ink-secondary)]">
                  張
                </span>
              </p>
            </div>
            {claimableCount > 0 && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--accent-gold)]">
                <Sparkles size={11} />
                {claimableCount} 項專屬兌換可領取
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Toast with Quick Link to Vouchers */}
      {toastMsg && (
        <div className="rounded-xl bg-[var(--ink-primary)] text-[var(--bg-paper)] px-3.5 py-2.5 text-[12px] flex items-center justify-between gap-2 shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles size={14} className="text-[var(--accent-gold)] shrink-0" />
            <span className="truncate">{toastMsg}</span>
          </div>
          <button
            type="button"
            onClick={onGoToVouchers}
            className="text-[11px] font-medium text-[var(--accent-gold)] underline underline-offset-2 shrink-0 cursor-pointer"
          >
            查看票根
          </button>
        </div>
      )}

      {/* Filter Pills + Create Button */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(
            [
              { key: 'all', label: '全部' },
              { key: 'anniversary', label: '紀念日' },
              { key: 'completed_cards', label: '集卡成就' },
            ] as const
          ).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`px-2.5 py-1.5 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                filter === f.key
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
                  : 'bg-[var(--bg-desk)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--accent-gold)] text-white text-[12px] font-medium hover:opacity-90 transition-opacity cursor-pointer shrink-0 shadow-xs"
        >
          <Plus size={14} />
          新增里程碑
        </button>
      </div>

      {/* Milestone Cards List */}
      {filteredMilestones.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] cardstock p-8 text-center space-y-3">
          <p className="text-[13px] text-[var(--ink-secondary)]">
            還沒有建立專屬里程碑，來設定紀念日或集卡目標吧 ✨
          </p>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-gold)] text-white text-[12px] font-medium cursor-pointer"
          >
            <Plus size={14} />
            建立第一個里程碑
          </button>
        </div>
      ) : (
      <div className="space-y-3.5">
        {filteredMilestones.map((m) => {
          const unlocked = isMilestoneUnlocked(m, completedCardsCount);
          const isClaimed = Boolean(m.claimedAt);
          const isAnniv = m.type === 'anniversary';

          let statusText = '';
          let progressPct = 0;

          if (isAnniv && m.targetDate) {
            const target = parseDateOnly(m.targetDate);
            const diff = daysBetween(today, target);
            statusText =
              diff <= 0 ? `已到達紀念日（${m.targetDate}）` : `倒數 ${diff} 天（${m.targetDate}）`;
            progressPct = diff <= 0 ? 100 : Math.max(8, Math.min(92, 100 - diff));
          } else {
            const target = m.targetCount ?? 1;
            const current = Math.min(completedCardsCount, target);
            statusText = `進度 ${current} / ${target} 張`;
            progressPct = Math.min(100, (current / target) * 100);
          }

          return (
            <article
              key={m.id}
              className={`relative rounded-2xl border cardstock p-4 overflow-hidden transition-all ${
                unlocked && !isClaimed
                  ? 'border-[var(--accent-gold)]/70'
                  : 'border-[var(--border-subtle)]'
              }`}
            >
              {/* Delete button */}
              {!isClaimed && (
                <button
                  type="button"
                  onClick={() => setDeletingMilestone(m)}
                  title="刪除此里程碑"
                  aria-label="刪除此里程碑"
                  className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-[var(--ink-secondary)]/60 hover:text-[var(--accent-terracotta)] hover:bg-[#FAF0E8] transition-colors cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              )}
              {/* Claimed Stamp */}
              {isClaimed && (
                <div className="pointer-events-none absolute top-3.5 right-3.5 border-2 border-[var(--accent-gold)] text-[var(--accent-gold)] bg-[#FCF8EF]/95 px-2 py-0.5 rounded-md font-serif-tc text-[10px] font-bold tracking-widest rotate-[-10deg]">
                  已領取
                </div>
              )}

              {/* Header */}
              <div className="flex items-start gap-2.5 pr-12">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                    unlocked
                      ? 'bg-[#FAF0DC] border-[var(--accent-gold)]/50 text-[var(--accent-gold)]'
                      : 'bg-[var(--bg-desk)]/70 border-[var(--border-subtle)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {isAnniv ? <CalendarHeart size={17} /> : <Award size={17} />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[var(--bg-desk)] text-[var(--ink-secondary)]">
                      {isAnniv ? '紀念日里程' : '集卡里程'}
                    </span>
                    <span className="font-mono-num text-[11px] text-[var(--ink-secondary)]">
                      {statusText}
                    </span>
                  </div>
                  <h3 className="font-serif-tc text-[15px] font-semibold text-[var(--ink-primary)] mt-1">
                    {m.title}
                  </h3>
                </div>
              </div>

              {/* Progress bar for card milestones */}
              {!isAnniv && (
                <div className="mt-2.5 h-1.5 rounded-full bg-[var(--bg-desk)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${progressPct}%`,
                      backgroundColor: unlocked
                        ? 'var(--accent-gold)'
                        : 'var(--accent-terracotta)',
                    }}
                  />
                </div>
              )}

              {/* Exclusive Milestone Reward Box */}
              <div className="mt-3 pt-3 border-t border-dashed border-[var(--border-subtle)]">
                <div className="rounded-xl bg-[#F8F0E0] border border-[var(--accent-gold)]/35 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider text-[var(--accent-gold)] uppercase">
                      <Gift size={12} />
                      里程碑專屬兌換項目
                    </span>
                    <span className="font-mono-num text-[10px] px-1.5 py-0.5 rounded bg-[#FFFDF8] text-[var(--accent-gold)] border border-[var(--accent-gold)]/30">
                      0 PT · 專屬禮遇
                    </span>
                  </div>

                  <p className="font-serif-tc text-[14px] font-semibold text-[var(--ink-primary)] mt-1.5">
                    {m.rewardTitle}
                  </p>
                  <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5 leading-relaxed">
                    {m.rewardDescription}
                  </p>

                  {/* Claim CTA / Status */}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    {isClaimed ? (
                      <div className="w-full flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
                        <span className="inline-flex items-center gap-1 font-mono-num text-[var(--accent-gold)] font-medium">
                          <Ticket size={12} />
                          已開立票券：{m.voucherCode}
                        </span>
                        <button
                          type="button"
                          onClick={onGoToVouchers}
                          className="text-[var(--ink-primary)] underline decoration-dotted underline-offset-2 hover:text-[var(--accent-terracotta)] cursor-pointer"
                        >
                          前往票根核銷 →
                        </button>
                      </div>
                    ) : unlocked ? (
                      <button
                        type="button"
                        onClick={() => handleClaim(m)}
                        className="w-full py-2 px-3 rounded-xl bg-[var(--accent-gold)] text-white text-[12px] font-medium flex items-center justify-center gap-1.5 shadow-xs hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
                      >
                        <Sparkles size={13} />
                        已達成！領取專屬兌換券
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 text-[11px] text-[var(--ink-secondary)]/85">
                        <Lock size={12} />
                        <span>達成此里程碑後自動解鎖領取</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      )}

      {/* Delete Milestone Confirmation Modal */}
      {deletingMilestone && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(58,43,33,0.45)] backdrop-blur-[2px] p-4"
          onClick={() => setDeletingMilestone(null)}
        >
          <div
            className="animate-modal-in w-full max-w-[330px] rounded-2xl cardstock border border-[var(--border-subtle)] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif-tc text-[16px] font-semibold text-[var(--ink-primary)]">
              確定刪除這個里程碑？
            </h3>
            <p className="text-[12px] text-[var(--ink-secondary)] mt-2 leading-relaxed">
              將刪除「<strong className="text-[var(--ink-primary)]">{deletingMilestone.title}</strong>」。
            </p>
            <div className="flex justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={() => setDeletingMilestone(null)}
                className="px-4 py-2 rounded-xl text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = deletingMilestone.id;
                  setDeletingMilestone(null);
                  await onDeleteMilestone(id);
                  showToast('已刪除里程碑');
                }}
                className="px-4 py-2 rounded-xl text-[13px] font-medium bg-[var(--accent-terracotta)] text-white hover:opacity-90 cursor-pointer"
              >
                確認刪除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create New Milestone Modal */}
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
                  新增專屬里程碑
                </h3>
                <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5">
                  設定紀念日或集卡張數目標，搭配專屬兌換禮遇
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

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-3.5">
              {/* Type Selector */}
              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  里程碑類型
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMType('anniversary')}
                    className={`py-2 px-3 rounded-xl border text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      mType === 'anniversary'
                        ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)] border-[var(--ink-primary)]'
                        : 'bg-[#FFFDF8] text-[var(--ink-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <CalendarHeart size={14} />
                    紀念日日期
                  </button>
                  <button
                    type="button"
                    onClick={() => setMType('completed_cards')}
                    className={`py-2 px-3 rounded-xl border text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      mType === 'completed_cards'
                        ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)] border-[var(--ink-primary)]'
                        : 'bg-[#FFFDF8] text-[var(--ink-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <Award size={14} />
                    集滿幾張卡
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1">
                  里程碑名稱
                </label>
                <input
                  type="text"
                  required
                  maxLength={28}
                  value={mTitle}
                  onChange={(e) => setMTitle(e.target.value)}
                  placeholder={
                    mType === 'anniversary'
                      ? '例如：交往 500 天紀念日、兩週年紀念'
                      : '例如：累計集滿 5 張集點卡'
                  }
                  className="font-serif-tc w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2 text-[13px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-gold)]"
                />
              </div>

              {mType === 'anniversary' ? (
                <div>
                  <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1">
                    目標紀念日期
                  </label>
                  <input
                    type="date"
                    required
                    value={mTargetDate}
                    onChange={(e) => setMTargetDate(e.target.value)}
                    className="font-mono-num w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2 text-[13px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-gold)]"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1">
                    目標集滿張數（張）
                  </label>
                  <div className="flex items-center gap-2">
                    {[2, 3, 5, 10].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setMTargetCount(n)}
                        className={`flex-1 py-1.5 rounded-xl font-mono-num text-[12px] border cursor-pointer ${
                          mTargetCount === n
                            ? 'bg-[var(--accent-gold)] text-white border-[var(--accent-gold)]'
                            : 'bg-[#FFFDF8] text-[var(--ink-secondary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {n} 張
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Exclusive Reward Fields */}
              <div className="pt-2 border-t border-dashed border-[var(--border-subtle)] space-y-3">
                <div>
                  <label className="block text-[12px] font-medium text-[var(--accent-gold)] mb-1">
                    專屬兌換項目名稱（獨立於日常點數）
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={32}
                    value={mRewardTitle}
                    onChange={(e) => setMRewardTitle(e.target.value)}
                    placeholder="例如：海外小旅行基金、高級無菜單料理"
                    className="font-serif-tc w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2 text-[13px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-gold)]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1">
                    專屬兌換說明（選填）
                  </label>
                  <textarea
                    rows={2}
                    value={mRewardDesc}
                    onChange={(e) => setMRewardDesc(e.target.value)}
                    placeholder="寫下你們約定好的慶祝方式或特別禮物..."
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2 text-[13px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-gold)] resize-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 rounded-xl text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-[13px] font-medium bg-[var(--accent-gold)] text-white hover:opacity-90 cursor-pointer"
                >
                  建立里程碑
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
