import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Coffee,
  Edit3,
  Plus,
  Scissors,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import type { Profile, RewardItem, RoleId, Voucher } from '../types';

export type RewardSubTab = 'menu' | 'my_vouchers' | 'to_approve';

interface RewardMenuProps {
  currentRole: RoleId;
  profiles: Record<RoleId, Profile>;
  rewards: RewardItem[];
  vouchers: Voucher[];
  initialSubTab?: RewardSubTab;
  onUpsertReward: (reward: RewardItem) => Promise<void>;
  onRedeemReward: (rewardId: string, holderRole: RoleId) => Promise<Voucher>;
  onUpdateVoucherStatus: (
    voucherId: string,
    status: Voucher['status']
  ) => Promise<void>;
}

export const RewardMenu: React.FC<RewardMenuProps> = ({
  currentRole,
  profiles,
  rewards,
  vouchers,
  initialSubTab = 'menu',
  onUpsertReward,
  onRedeemReward,
  onUpdateVoucherStatus,
}) => {
  const partnerRole: RoleId = currentRole === 'A' ? 'B' : 'A';
  const myProfile = profiles[currentRole];
  const partnerProfile = profiles[partnerRole];

  const [subTab, setSubTab] = useState<RewardSubTab>(initialSubTab);
  const [isManageMenuOpen, setIsManageMenuOpen] = useState(false);
  const [editingReward, setEditingReward] = useState<RewardItem | null>(null);
  const [confirmRedeemItem, setConfirmRedeemItem] = useState<RewardItem | null>(null);
  const [justUsedId, setJustUsedId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Reward editor form state
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCost, setFormCost] = useState(3);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  // Partner's active menu items (what currentRole can redeem)
  const partnerActiveRewards = useMemo(
    () => rewards.filter((r) => r.providerRole === partnerRole && r.active),
    [rewards, partnerRole]
  );

  // My offered rewards (for editing)
  const myOfferedRewards = useMemo(
    () => rewards.filter((r) => r.providerRole === currentRole),
    [rewards, currentRole]
  );

  // My held vouchers (Tab 2)
  const myVouchers = useMemo(
    () => vouchers.filter((v) => v.holderRole === currentRole),
    [vouchers, currentRole]
  );

  // Partner's vouchers awaiting my tear-off (Tab 3 - pending)
  const pendingForMeToApprove = useMemo(
    () =>
      vouchers.filter(
        (v) => v.providerRole === currentRole && v.status === 'pending_redeem'
      ),
    [vouchers, currentRole]
  );

  // Partner's vouchers I already fulfilled (Tab 3 - history)
  const fulfilledByMe = useMemo(
    () =>
      vouchers.filter(
        (v) => v.providerRole === currentRole && v.status === 'used'
      ),
    [vouchers, currentRole]
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  const handleRedeemConfirm = async () => {
    if (!confirmRedeemItem) return;
    try {
      const voucher = await onRedeemReward(confirmRedeemItem.id, currentRole);
      setConfirmRedeemItem(null);
      setSubTab('my_vouchers');
      showToast(`兌換成功！已開立票券 ${voucher.code}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : '兌換失敗');
    }
  };

  const handleRequestRedeem = async (voucher: Voucher) => {
    await onUpdateVoucherStatus(voucher.id, 'pending_redeem');
    showToast(`已送出核銷申請，切換至「${partnerProfile.name}」的「待我核銷」即可撕票！`);
  };

  const handleConfirmTearOff = async (voucher: Voucher) => {
    await onUpdateVoucherStatus(voucher.id, 'used');
    setJustUsedId(voucher.id);
    showToast(`已為 ${voucher.code} 蓋上 USED 印章`);
    window.setTimeout(() => setJustUsedId(null), 1000);
  };

  const openEditorForNew = () => {
    setEditingReward({
      id: '',
      providerRole: currentRole,
      title: '',
      description: '',
      cost: 3,
      active: true,
    });
    setFormTitle('');
    setFormDesc('');
    setFormCost(3);
  };

  const openEditorForExisting = (item: RewardItem) => {
    setEditingReward(item);
    setFormTitle(item.title);
    setFormDesc(item.description);
    setFormCost(item.cost);
  };

  const handleSaveReward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReward || !formTitle.trim()) return;
    await onUpsertReward({
      ...editingReward,
      providerRole: currentRole,
      title: formTitle.trim(),
      description: formDesc.trim() || '由我親手為你兌現的專屬時光。',
      cost: Math.max(1, Number(formCost) || 1),
    });
    setEditingReward(null);
    showToast('已更新我提供的菜單項目');
  };

  const handleToggleRewardActive = async (item: RewardItem) => {
    await onUpsertReward({
      ...item,
      active: !item.active,
    });
  };

  const renderSourceBadge = (source?: Voucher['source']) => {
    if (source === 'milestone') {
      return (
        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#FAF0DC] text-[var(--accent-gold)] border border-[var(--accent-gold)]/35">
          里程碑專屬
        </span>
      );
    }
    if (source === 'card_reward') {
      return (
        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#FAF0E8] text-[var(--accent-terracotta)] border border-[var(--accent-terracotta)]/30">
          集滿直換
        </span>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      {/* 3 Separate Sub-tabs: 手沖菜單 / 我的票根 / 待我核銷 */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-3 rounded-xl bg-[var(--bg-desk)] p-1 border border-[var(--border-subtle)] gap-1">
          <button
            type="button"
            onClick={() => setSubTab('menu')}
            className={`inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
              subTab === 'menu'
                ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Coffee size={13} />
            手沖菜單
          </button>

          <button
            type="button"
            onClick={() => setSubTab('my_vouchers')}
            className={`inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
              subTab === 'my_vouchers'
                ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Ticket size={13} />
            我的票根
          </button>

          <button
            type="button"
            onClick={() => setSubTab('to_approve')}
            className={`relative inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
              subTab === 'to_approve'
                ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Scissors size={13} />
            待我核銷
            {pendingForMeToApprove.length > 0 && (
              <span className="ml-0.5 px-1.5 rounded-full bg-[var(--accent-terracotta)] text-white font-mono-num text-[10px] leading-4">
                {pendingForMeToApprove.length}
              </span>
            )}
          </button>
        </div>

        {/* Points summary strip */}
        <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#FAF2E8] border border-[var(--border-subtle)] text-[11px]">
          <span className="text-[var(--ink-secondary)]">
            {myProfile.name} 目前可用點數
          </span>
          <span className="font-mono-num text-[13px] font-semibold text-[var(--accent-terracotta)]">
            {myProfile.points} pt
          </span>
        </div>
      </div>

      {/* Inline Toast */}
      {toastMsg && (
        <div className="rounded-xl bg-[var(--ink-primary)] text-[var(--bg-paper)] px-3.5 py-2.5 text-[12px] flex items-center gap-2 shadow-sm">
          <Sparkles size={14} className="text-[var(--accent-gold)] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* SUB-TAB 1: POUR-OVER MENU */}
      {subTab === 'menu' && (
        <div className="space-y-3.5">
          <section className="rounded-2xl border border-[var(--border-subtle)] cardstock p-4">
            <div className="text-center pb-3.5 mb-3.5 border-b border-dashed border-[var(--border-subtle)]">
              <p className="font-mono-num text-[10px] tracking-[0.22em] uppercase text-[var(--ink-secondary)]">
                SPECIALTY REWARD MENU
              </p>
              <h2 className="font-serif-tc text-[18px] font-semibold text-[var(--ink-primary)] mt-1">
                {partnerProfile.name} 的今日手沖菜單
              </h2>
              <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5">
                用日常累積的感謝點數，點選一份專屬心意
              </p>
            </div>

            {partnerActiveRewards.length === 0 ? (
              <p className="text-center text-[13px] text-[var(--ink-secondary)] py-6">
                {partnerProfile.name} 還沒上架獎勵項目喔 ☕
              </p>
            ) : (
              <div className="divide-y divide-dashed divide-[var(--border-subtle)]">
                {partnerActiveRewards.map((item) => {
                  const canAfford = myProfile.points >= item.cost;
                  return (
                    <div
                      key={item.id}
                      className="py-3.5 first:pt-1 last:pb-1 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif-tc text-[15px] font-semibold text-[var(--ink-primary)]">
                          {item.title}
                        </h3>
                        <p className="text-[12px] text-[var(--ink-secondary)] mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className="font-mono-num text-[13px] font-semibold text-[var(--accent-terracotta)]">
                          {item.cost} pt
                        </span>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => setConfirmRedeemItem(item)}
                          className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-all ${
                            canAfford
                              ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)] hover:opacity-90 cursor-pointer'
                              : 'bg-[var(--bg-desk)] text-[var(--ink-secondary)]/60 cursor-not-allowed'
                          }`}
                        >
                          {canAfford ? '兌換' : '點數不足'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <button
            type="button"
            onClick={() => setIsManageMenuOpen(true)}
            className="w-full py-2.5 px-4 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[#FAF6EE] text-[var(--ink-primary)] text-[12px] font-medium flex items-center justify-center gap-1.5 hover:border-[var(--accent-terracotta)]/60 transition-colors cursor-pointer"
          >
            <Edit3 size={14} className="text-[var(--accent-terracotta)]" />
            編輯我提供的菜單（目前上架 {myOfferedRewards.filter((r) => r.active).length} 項）
          </button>
        </div>
      )}

      {/* SUB-TAB 2: MY VOUCHERS ONLY */}
      {subTab === 'my_vouchers' && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-tc text-[15px] font-semibold text-[var(--ink-primary)]">
              {myProfile.name} 持有的兌換票根
            </h3>
            <span className="font-mono-num text-[11px] text-[var(--ink-secondary)]">
              共 {myVouchers.length} 張
            </span>
          </div>

          {myVouchers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[#FAF6EE]/60 p-6 text-center text-[13px] text-[var(--ink-secondary)]">
              還沒有兌換票券，去「手沖菜單」或「里程碑」領取一份獎勵吧 ☕
            </div>
          ) : (
            myVouchers.map((voucher) => {
              const isUsed = voucher.status === 'used';
              const isPending = voucher.status === 'pending_redeem';

              return (
                <div
                  key={voucher.id}
                  className={`relative rounded-2xl border border-[var(--border-subtle)] cardstock p-4 overflow-hidden transition-all ${
                    isUsed ? 'saturate-[0.35] opacity-75' : ''
                  }`}
                >
                  {/* Ticket Semicircle Notches */}
                  <span className="absolute -left-2.5 top-[48px] w-5 h-5 rounded-full bg-[var(--bg-paper)] border-r border-[var(--border-subtle)]" />
                  <span className="absolute -right-2.5 top-[48px] w-5 h-5 rounded-full bg-[var(--bg-paper)] border-l border-[var(--border-subtle)]" />

                  {/* USED Stamp */}
                  {isUsed && (
                    <div className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 border-[2.5px] border-[var(--accent-terracotta)] text-[var(--accent-terracotta)] px-3 py-1 rounded-md font-mono-num text-[14px] font-bold tracking-[0.2em] -rotate-[14deg] opacity-90">
                      USED
                    </div>
                  )}

                  {/* Top strip */}
                  <div className="flex items-center justify-between pb-3 border-b border-dashed border-[var(--border-subtle)]">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono-num text-[11px] font-medium text-[var(--ink-secondary)]">
                        {voucher.code}
                      </span>
                      {renderSourceBadge(voucher.source)}
                    </div>
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                        isUsed
                          ? 'bg-[var(--bg-desk)] text-[var(--ink-secondary)]'
                          : isPending
                            ? 'bg-[#FDF0E6] text-[var(--accent-terracotta)]'
                            : 'bg-[#EEF3EE] text-[var(--accent-sage)]'
                      }`}
                    >
                      {isUsed
                        ? '已核銷使用'
                        : isPending
                          ? '等待對方撕票'
                          : '可使用'}
                    </span>
                  </div>

                  {/* Ticket body */}
                  <div className="pt-3 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="font-serif-tc text-[15px] font-semibold text-[var(--ink-primary)]">
                        {voucher.rewardTitle}
                      </h4>
                      <p className="text-[11px] text-[var(--ink-secondary)] mt-1">
                        履約人：{profiles[voucher.providerRole].name} ·{' '}
                        <span className="font-mono-num">
                          {voucher.source === 'milestone'
                            ? '里程碑禮遇'
                            : voucher.source === 'card_reward'
                              ? '集滿直換'
                              : `${voucher.cost} pt`}
                        </span>
                      </p>
                      {isUsed && voucher.usedAt && (
                        <p className="font-mono-num text-[10px] text-[var(--ink-secondary)] mt-1">
                          核銷於 {voucher.usedAt.slice(0, 10)}
                        </p>
                      )}
                    </div>

                    {!isUsed && (
                      <div className="shrink-0">
                        {isPending ? (
                          <button
                            type="button"
                            onClick={() => onUpdateVoucherStatus(voucher.id, 'active')}
                            className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-[11px] text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
                          >
                            取消申請
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleRequestRedeem(voucher)}
                            className="px-3.5 py-1.5 rounded-xl bg-[var(--accent-sage)] text-white text-[12px] font-medium hover:opacity-90 cursor-pointer"
                          >
                            申請核銷
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </section>
      )}

      {/* SUB-TAB 3: PARTNER VOUCHERS TO APPROVE (TEAR-OFF) */}
      {subTab === 'to_approve' && (
        <div className="space-y-4">
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[14px] font-serif-tc font-semibold text-[var(--ink-primary)]">
                <Scissors size={14} className="text-[var(--accent-terracotta)]" />
                <span>{partnerProfile.name} 申請核銷的票根</span>
              </div>
              <span className="font-mono-num text-[11px] text-[var(--accent-terracotta)] font-medium">
                {pendingForMeToApprove.length} 張待撕票
              </span>
            </div>

            {pendingForMeToApprove.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[#FAF6EE]/60 p-6 text-center text-[13px] text-[var(--ink-secondary)]">
                目前沒有 {partnerProfile.name} 等待你撕票的票券 ☕
              </div>
            ) : (
              pendingForMeToApprove.map((voucher) => (
                <div
                  key={voucher.id}
                  className="relative rounded-2xl border border-[var(--accent-terracotta)]/55 bg-[#FFF7EF] p-4 shadow-xs"
                >
                  <span className="absolute -left-2.5 top-[48px] w-5 h-5 rounded-full bg-[var(--bg-paper)] border-r border-[var(--accent-terracotta)]/45" />
                  <span className="absolute -right-2.5 top-[48px] w-5 h-5 rounded-full bg-[var(--bg-paper)] border-l border-[var(--accent-terracotta)]/45" />

                  <div className="flex items-center justify-between pb-3 border-b border-dashed border-[var(--border-subtle)]">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono-num text-[11px] text-[var(--ink-secondary)]">
                        {voucher.code}
                      </span>
                      {renderSourceBadge(voucher.source)}
                    </div>
                    <span className="font-mono-num text-[10px] text-[var(--accent-terracotta)] font-semibold">
                      PENDING TEAR-OFF
                    </span>
                  </div>

                  <div className="pt-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-serif-tc text-[15px] font-semibold text-[var(--ink-primary)]">
                        {voucher.rewardTitle}
                      </h3>
                      <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5">
                        持票人：{profiles[voucher.holderRole].name} ·{' '}
                        {voucher.source === 'milestone'
                          ? '里程碑禮遇'
                          : voucher.source === 'card_reward'
                            ? '集滿直換'
                            : `${voucher.cost} pt`}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleConfirmTearOff(voucher)}
                      className="px-3.5 py-2 rounded-xl bg-[var(--accent-terracotta)] text-white text-[12px] font-medium flex items-center gap-1.5 shadow-xs hover:opacity-90 cursor-pointer shrink-0"
                    >
                      <Scissors size={13} />
                      確認撕票
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>

          {/* Previously fulfilled vouchers by me */}
          {fulfilledByMe.length > 0 && (
            <section className="space-y-2.5 pt-2 border-t border-dashed border-[var(--border-subtle)]">
              <h4 className="text-[12px] font-medium text-[var(--ink-secondary)]">
                我已核銷履約的票根紀錄（{fulfilledByMe.length}）
              </h4>
              {fulfilledByMe.map((voucher) => {
                const isJustUsed = voucher.id === justUsedId;
                return (
                  <div
                    key={voucher.id}
                    className="relative rounded-2xl border border-[var(--border-subtle)] cardstock p-3.5 saturate-[0.35] opacity-75 overflow-hidden"
                  >
                    <div
                      className={`pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 border-[2px] border-[var(--accent-terracotta)] text-[var(--accent-terracotta)] px-2.5 py-0.5 rounded font-mono-num text-[12px] font-bold tracking-[0.18em] ${
                        isJustUsed ? 'animate-used-slam' : '-rotate-[14deg] opacity-85'
                      }`}
                    >
                      USED
                    </div>
                    <p className="font-mono-num text-[10px] text-[var(--ink-secondary)]">
                      {voucher.code} · {voucher.usedAt?.slice(0, 10)}
                    </p>
                    <p className="font-serif-tc text-[14px] font-semibold text-[var(--ink-primary)] mt-0.5 pr-16">
                      {voucher.rewardTitle}
                    </p>
                  </div>
                );
              })}
            </section>
          )}
        </div>
      )}

      {/* Confirm Redeem Modal */}
      {confirmRedeemItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(58,43,33,0.42)] backdrop-blur-[2px] p-4"
          onClick={() => setConfirmRedeemItem(null)}
        >
          <div
            className="animate-modal-in w-full max-w-[340px] rounded-2xl cardstock border border-[var(--border-subtle)] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif-tc text-[17px] font-semibold text-[var(--ink-primary)]">
              確認兌換這份心意？
            </h3>
            <p className="text-[13px] text-[var(--ink-secondary)] mt-2 leading-relaxed">
              將扣除{' '}
              <span className="font-mono-num font-semibold text-[var(--accent-terracotta)]">
                {confirmRedeemItem.cost} pt
              </span>
              ，並開立「{confirmRedeemItem.title}」電子兌換票根。
            </p>
            <div className="flex justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={() => setConfirmRedeemItem(null)}
                className="px-4 py-2 rounded-xl text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
              >
                再想想
              </button>
              <button
                type="button"
                onClick={handleRedeemConfirm}
                className="px-5 py-2 rounded-xl text-[13px] font-medium bg-[var(--accent-terracotta)] text-white hover:opacity-90 cursor-pointer"
              >
                確認兌換
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manage My Offered Menu Modal */}
      {isManageMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(58,43,33,0.42)] backdrop-blur-[2px] p-4"
          onClick={() => {
            setIsManageMenuOpen(false);
            setEditingReward(null);
          }}
        >
          <div
            className="animate-modal-in w-full max-w-[390px] max-h-[82vh] flex flex-col rounded-2xl cardstock border border-[var(--border-subtle)] shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-dashed border-[var(--border-subtle)]">
              <div>
                <h3 className="font-serif-tc text-[17px] font-semibold text-[var(--ink-primary)]">
                  {myProfile.name} 提供的獎勵菜單
                </h3>
                <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5">
                  這些項目會顯示在 {partnerProfile.name} 的手沖菜單中
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsManageMenuOpen(false);
                  setEditingReward(null);
                }}
                className="p-1 rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3">
              {editingReward ? (
                <form onSubmit={handleSaveReward} className="space-y-3.5">
                  <div>
                    <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1">
                      獎勵品項名稱
                    </label>
                    <input
                      type="text"
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="例如：週末早餐送到床邊"
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--accent-terracotta)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1">
                      詳細說明
                    </label>
                    <textarea
                      rows={2}
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      placeholder="寫下履約細節，讓對方更期待..."
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--accent-terracotta)] resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1">
                      所需點數（pt）
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={formCost}
                      onChange={(e) => setFormCost(Number(e.target.value))}
                      className="font-mono-num w-28 rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--accent-terracotta)]"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditingReward(null)}
                      className="px-3.5 py-1.5 rounded-xl text-[12px] text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
                    >
                      返回列表
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl text-[12px] font-medium bg-[var(--accent-terracotta)] text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check size={14} />
                      儲存品項
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={openEditorForNew}
                    className="w-full py-2.5 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-paper)] text-[12px] font-medium flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer"
                  >
                    <Plus size={14} />
                    新增一項獎勵
                  </button>

                  <div className="space-y-2.5">
                    {myOfferedRewards.map((item) => (
                      <div
                        key={item.id}
                        className={`rounded-xl border border-[var(--border-subtle)] p-3 flex items-start justify-between gap-2 ${
                          item.active ? 'bg-[#FFFDF8]' : 'bg-[var(--bg-desk)]/60 opacity-70'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-serif-tc text-[14px] font-semibold text-[var(--ink-primary)] truncate">
                              {item.title}
                            </span>
                            <span className="font-mono-num text-[11px] text-[var(--accent-terracotta)] font-medium shrink-0">
                              {item.cost} pt
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5 line-clamp-2">
                            {item.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditorForExisting(item)}
                            className="px-2 py-1 rounded-lg border border-[var(--border-subtle)] text-[11px] text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
                          >
                            編輯
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleRewardActive(item)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                              item.active
                                ? 'bg-[#EEF3EE] text-[var(--accent-sage)]'
                                : 'bg-[var(--bg-desk)] text-[var(--ink-secondary)]'
                            }`}
                          >
                            {item.active ? '上架中' : '已下架'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
