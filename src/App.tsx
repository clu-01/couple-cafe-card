import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Cloud,
  CloudOff,
  Coffee,
  Lock,
  PenLine,
  X,
} from 'lucide-react';
import type { AppState, RoleId } from './types';
import type { IDataRepository } from './services/repository';
import { localRepository } from './services/localAdapter';
import {
  createSupabaseRepository,
  isSupabaseConfigured,
} from './services/cloudAdapter';
import { LeftIndexTabs, type TabId } from './components/LeftIndexTabs';
import { StampGrid } from './components/StampGrid';
import { CoopCardList } from './components/CoopCardList';
import {
  MilestoneList,
  isMilestoneUnlocked,
} from './components/MilestoneList';
import {
  RewardMenu,
  type RewardSubTab,
} from './components/RewardMenu';
import { ReceiptLog } from './components/ReceiptLog';
import { PairingModal } from './components/PairingModal';

const PAIRING_STORAGE_KEY = 'maison_de_nous_pairing_v1';

interface SavedPairing {
  roomCode: string | null;
  role: RoleId;
}

function loadSavedPairing(): SavedPairing {
  try {
    const raw = window.localStorage.getItem(PAIRING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedPairing;
      if (parsed && (parsed.role === 'A' || parsed.role === 'B')) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return { roomCode: null, role: 'A' };
}

function savePairing(pairing: SavedPairing): void {
  try {
    window.localStorage.setItem(PAIRING_STORAGE_KEY, JSON.stringify(pairing));
  } catch {
    // ignore
  }
}

export const App: React.FC = () => {
  const supabaseReady = isSupabaseConfigured();

  const initialPairing = useMemo(() => loadSavedPairing(), []);
  const urlRoomParam = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('room')?.trim().toUpperCase() || '';
  }, []);

  const [roomCode, setRoomCode] = useState<string | null>(
    supabaseReady ? initialPairing.roomCode : null
  );
  const [currentRole, setCurrentRole] = useState<RoleId>(initialPairing.role);
  const [activeTab, setActiveTab] = useState<TabId>('stamps');
  const [rewardInitialSubTab, setRewardInitialSubTab] =
    useState<RewardSubTab>('menu');

  const [state, setState] = useState<AppState | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Pairing modal auto-opens if user arrived via ?room=CODE invite link
  const [isPairingOpen, setIsPairingOpen] = useState<boolean>(
    Boolean(urlRoomParam && urlRoomParam !== initialPairing.roomCode)
  );

  // Identity / Naming & Personal PIN modal state
  const [isNamingOpen, setIsNamingOpen] = useState(false);
  const [draftCafeName, setDraftCafeName] = useState('');
  const [draftNameA, setDraftNameA] = useState('');
  const [draftNameB, setDraftNameB] = useState('');
  const [draftMyPin, setDraftMyPin] = useState('');

  // Role Switch PIN verification modal state
  const [pinPromptRole, setPinPromptRole] = useState<RoleId | null>(null);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  // Active repository swaps cleanly between LocalStorage (Phase 1) and Supabase Realtime (Phase 2)
  const repository: IDataRepository = useMemo(() => {
    if (supabaseReady && roomCode) {
      return createSupabaseRepository(roomCode);
    }
    return localRepository;
  }, [supabaseReady, roomCode]);

  useEffect(() => {
    let mounted = true;
    setSyncError(null);

    repository
      .getState()
      .then((initial) => {
        if (mounted) setState(initial);
      })
      .catch((err: unknown) => {
        if (mounted) {
          setSyncError(
            err instanceof Error ? err.message : '雲端連線失敗，已暫時顯示本地資料'
          );
          localRepository.getState().then((fallback) => {
            if (mounted) setState(fallback);
          });
        }
      });

    const unsubscribe = repository.subscribe((next) => {
      if (mounted) setState(next);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [repository]);

  useEffect(() => {
    if (state?.cafeName) {
      document.title = `${state.cafeName} — 情侶咖啡廳集點卡`;
    }
  }, [state?.cafeName]);

  if (!state) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[var(--ink-secondary)] font-serif-tc text-sm">
        正在沖煮今日咖啡卡冊...
      </div>
    );
  }

  const activeProfile = state.profiles[currentRole];
  const pendingVoucherCount = state.vouchers.filter(
    (v) => v.providerRole === currentRole && v.status === 'pending_redeem'
  ).length;

  const completedPersonalCardsCount = state.personalCards.filter((card) => {
    const count = state.personalStamps.filter((s) => s.cardId === card.id).length;
    return count >= card.totalSlots;
  }).length;
  const completedCoopCardsCount = state.coopCards.filter(
    (c) => c.stamps.length >= c.totalSlots
  ).length;
  const totalCompletedCardsCount =
    completedPersonalCardsCount + completedCoopCardsCount;

  const claimableMilestoneCount = state.milestones.filter(
    (m) => !m.claimedAt && isMilestoneUnlocked(m, totalCompletedCardsCount)
  ).length;

  const requestSwitchRole = () => {
    const target: RoleId = currentRole === 'A' ? 'B' : 'A';
    setPinPromptRole(target);
    setPinEntry('');
    setPinError(null);
  };

  const handleConfirmSwitchPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinPromptRole) return;
    const expectedPin =
      state.profiles[pinPromptRole].pin ||
      (pinPromptRole === 'A' ? '1111' : '2222');
    if (pinEntry.trim() !== expectedPin) {
      setPinError(
        `密碼錯誤，無法進入「${state.profiles[pinPromptRole].name}」的頁面`
      );
      return;
    }
    setCurrentRole(pinPromptRole);
    savePairing({ roomCode, role: pinPromptRole });
    setPinPromptRole(null);
    setPinEntry('');
    setPinError(null);
  };

  const handleJoinRoom = (nextRoom: string, role: RoleId) => {
    const clean = nextRoom.trim().toUpperCase();
    setRoomCode(clean);
    setCurrentRole(role);
    savePairing({ roomCode: clean, role });
    setIsPairingOpen(false);
    // Clean ?room= query param from address bar
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const handleLeaveRoom = () => {
    setRoomCode(null);
    savePairing({ roomCode: null, role: currentRole });
    setIsPairingOpen(false);
  };

  const openNamingModal = () => {
    setDraftCafeName(state.cafeName);
    setDraftNameA(state.profiles.A.name);
    setDraftNameB(state.profiles.B.name);
    setDraftMyPin(
      state.profiles[currentRole].pin || (currentRole === 'A' ? '1111' : '2222')
    );
    setIsNamingOpen(true);
  };

  const handleSaveNaming = async (e: React.FormEvent) => {
    e.preventDefault();
    if (draftCafeName.trim()) {
      await repository.updateCafeName(draftCafeName.trim());
    }
    if (draftNameA.trim()) {
      await repository.updateProfileName('A', draftNameA.trim());
    }
    if (draftNameB.trim()) {
      await repository.updateProfileName('B', draftNameB.trim());
    }
    if (draftMyPin.trim().length >= 4) {
      await repository.updateProfilePin(currentRole, draftMyPin.trim());
    }
    setIsNamingOpen(false);
  };

  return (
    <div className="min-h-screen w-full py-3 px-2 sm:py-6 sm:px-4 flex justify-center items-start">
      {/* Dual-column Notebook Shell: [44px Left Rail] + [flex-1 Main Paper], max-w 480px */}
      <div className="w-full max-w-[480px] flex items-stretch min-h-[calc(100vh-1.5rem)] sm:min-h-[780px]">
        {/* Left Protruding Index Tabs */}
        <LeftIndexTabs
          activeTab={activeTab}
          onSelect={(tab) => {
            if (tab === 'rewards') setRewardInitialSubTab('menu');
            setActiveTab(tab);
          }}
          pendingVoucherCount={pendingVoucherCount}
          claimableMilestoneCount={claimableMilestoneCount}
        />

        {/* Right Main Paper Sheet */}
        <main className="relative flex-1 min-w-0 paper-surface border border-[var(--border-subtle)] rounded-r-2xl rounded-tl-xl flex flex-col overflow-hidden">
          {/* Global Top Bar */}
          <header className="px-4 pt-3.5 pb-3 border-b border-dashed border-[var(--border-subtle)] bg-[var(--bg-paper)]/85 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={openNamingModal}
              title="點擊修改咖啡廳店名與兩人暱稱"
              className="group min-w-0 text-left focus:outline-none cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <Coffee
                  size={15}
                  className="text-[var(--accent-terracotta)] shrink-0"
                  strokeWidth={2}
                />
                <h1 className="font-serif-tc text-[16px] font-bold tracking-tight text-[var(--ink-primary)] truncate group-hover:text-[var(--accent-terracotta)] transition-colors">
                  {state.cafeName}
                </h1>
                <PenLine
                  size={12}
                  className="text-[var(--ink-secondary)]/65 group-hover:text-[var(--accent-terracotta)] shrink-0 transition-colors"
                />
              </div>
              <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5 flex items-center gap-1.5">
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ backgroundColor: activeProfile.avatarColor }}
                />
                <span className="truncate">
                  持卡人：
                  <strong className="text-[var(--ink-primary)] font-medium underline decoration-dotted decoration-[var(--border-subtle)] underline-offset-2 group-hover:decoration-[var(--accent-terracotta)]">
                    {activeProfile.name}
                  </strong>
                </span>
              </p>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Phase 2 Cloud Pairing Status Pill */}
              <button
                type="button"
                onClick={() => setIsPairingOpen(true)}
                title="雙人雲端配對與同步設定"
                className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-xl border text-[10px] font-medium transition-all cursor-pointer ${
                  supabaseReady && roomCode
                    ? 'bg-[#EEF3EE] border-[var(--accent-sage)]/45 text-[var(--accent-sage)]'
                    : 'bg-[var(--bg-desk)]/85 border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {supabaseReady && roomCode ? (
                  <>
                    <Cloud size={12} />
                    <span className="font-mono-num max-w-[64px] truncate">
                      {roomCode}
                    </span>
                  </>
                ) : (
                  <>
                    <CloudOff size={12} />
                    <span>{supabaseReady ? '配對' : '本地'}</span>
                  </>
                )}
              </button>

              {/* Locked Role Badge (requires PIN to switch to partner's view) */}
              <button
                type="button"
                onClick={requestSwitchRole}
                title="已鎖定目前角色；切換至對方視角需輸入對方密碼"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--bg-desk)]/85 border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--ink-primary)] hover:border-[var(--accent-terracotta)]/60 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Lock size={11} className="text-[var(--ink-secondary)]" />
                <span
                  className="font-mono-num px-1.5 py-0.5 rounded text-[10px] text-white"
                  style={{ backgroundColor: activeProfile.avatarColor }}
                >
                  {currentRole}
                </span>
              </button>
            </div>
          </header>

          {/* Main Tab Content Area */}
          <div className="flex-1 p-4 overflow-y-auto">
            {activeTab === 'stamps' && (
              <StampGrid
                currentRole={currentRole}
                profiles={state.profiles}
                personalCards={state.personalCards}
                personalStamps={state.personalStamps}
                onCreateCard={(card) => repository.createPersonalCard(card)}
                onRenameCard={(cardId, title, subtitle, targetReward) =>
                  repository.renamePersonalCard(cardId, title, subtitle, targetReward)
                }
                onDeleteCard={(cardId) => repository.deletePersonalCard(cardId)}
                onClaimCardReward={(cardId) =>
                  repository.claimPersonalCardReward(cardId)
                }
                onGoToMyVouchers={() => {
                  setRewardInitialSubTab('my_vouchers');
                  setActiveTab('rewards');
                }}
                onAddStamp={(stamp) => repository.addPersonalStamp(stamp)}
              />
            )}

            {activeTab === 'coop' && (
              <CoopCardList
                currentRole={currentRole}
                profiles={state.profiles}
                coopCards={state.coopCards}
                onCreateCard={(card) => repository.createCoopCard(card)}
                onDeleteCard={(cardId) => repository.deleteCoopCard(cardId)}
                onAddStamp={(cardId, stamp) => repository.addCoopStamp(cardId, stamp)}
              />
            )}

            {activeTab === 'milestones' && (
              <MilestoneList
                currentRole={currentRole}
                coupleStartDate={state.coupleStartDate}
                completedCardsCount={totalCompletedCardsCount}
                milestones={state.milestones}
                onUpdateStartDate={(date) => repository.updateCoupleStartDate(date)}
                onCreateMilestone={(ms) => repository.createMilestone(ms)}
                onDeleteMilestone={(msId) => repository.deleteMilestone(msId)}
                onClaimReward={(msId, holder) =>
                  repository.claimMilestoneReward(msId, holder)
                }
                onGoToVouchers={() => {
                  setRewardInitialSubTab('my_vouchers');
                  setActiveTab('rewards');
                }}
              />
            )}

            {activeTab === 'rewards' && (
              <RewardMenu
                currentRole={currentRole}
                profiles={state.profiles}
                rewards={state.rewards}
                vouchers={state.vouchers}
                initialSubTab={rewardInitialSubTab}
                onUpsertReward={(reward) => repository.upsertReward(reward)}
                onRedeemReward={(rewardId, holder) =>
                  repository.redeemReward(rewardId, holder)
                }
                onUpdateVoucherStatus={(voucherId, status) =>
                  repository.updateVoucherStatus(voucherId, status)
                }
              />
            )}

            {activeTab === 'receipts' && (
              <ReceiptLog
                cafeName={state.cafeName}
                profiles={state.profiles}
                receipts={state.receipts}
                onResetDemo={() => repository.resetDemoData()}
              />
            )}
          </div>
        </main>
      </div>

      {/* Phase 2 Cloud Pairing Modal */}
      {isPairingOpen && (
        <PairingModal
          supabaseReady={supabaseReady}
          activeRoomCode={roomCode}
          initialRoomCode={urlRoomParam}
          currentRole={currentRole}
          profiles={state.profiles}
          syncError={syncError}
          onJoinRoom={handleJoinRoom}
          onLeaveRoom={handleLeaveRoom}
          onClose={() => setIsPairingOpen(false)}
        />
      )}

      {/* Cafe & Personal Naming Modal */}
      {isNamingOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(58,43,33,0.42)] backdrop-blur-[2px] p-4"
          onClick={() => setIsNamingOpen(false)}
        >
          <div
            className="animate-modal-in w-full max-w-[360px] rounded-2xl cardstock border border-[var(--border-subtle)] shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between px-5 pt-5 pb-3 border-b border-dashed border-[var(--border-subtle)]">
              <div>
                <h2 className="font-serif-tc text-[17px] font-semibold text-[var(--ink-primary)]">
                  卡冊與持卡人命名
                </h2>
                <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5">
                  自訂你們專屬的咖啡廳店名與兩人暱稱
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsNamingOpen(false)}
                aria-label="關閉"
                className="p-1 rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveNaming} className="p-5 space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                  咖啡廳／卡冊店名
                </label>
                <input
                  type="text"
                  required
                  maxLength={28}
                  value={draftCafeName}
                  onChange={(e) => setDraftCafeName(e.target.value)}
                  placeholder="例如：Maison de Nous、兩人的小咖啡館"
                  className="font-serif-tc w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2.5 text-[14px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: state.profiles.A.avatarColor }}
                    />
                    角色 A 名稱
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={12}
                    value={draftNameA}
                    onChange={(e) => setDraftNameA(e.target.value)}
                    placeholder="輸入暱稱"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3 py-2 text-[13px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: state.profiles.B.avatarColor }}
                    />
                    角色 B 名稱
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={12}
                    value={draftNameB}
                    onChange={(e) => setDraftNameB(e.target.value)}
                    placeholder="輸入暱稱"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3 py-2 text-[13px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-sage)]"
                  />
                </div>
              </div>

              {/* Current Role's Own PIN Setting */}
              <div className="pt-2 border-t border-dashed border-[var(--border-subtle)]">
                <label className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-secondary)] mb-1">
                  <Lock size={12} className="text-[var(--accent-terracotta)]" />
                  我的專屬保護密碼（僅限 {activeProfile.name} 修改）
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  minLength={4}
                  maxLength={8}
                  required
                  value={draftMyPin}
                  onChange={(e) => setDraftMyPin(e.target.value)}
                  placeholder="輸入 4~8 位密碼"
                  className="font-mono-num tracking-[0.25em] w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2 text-[14px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                />
                <p className="text-[10px] text-[var(--ink-secondary)] mt-1">
                  預設密碼：角色 A 為 1111、角色 B 為 2222。對方需輸入此密碼才能切入你的頁面。
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsNamingOpen(false)}
                  className="px-4 py-2 rounded-xl text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-[13px] font-medium bg-[var(--accent-terracotta)] text-white inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
                >
                  <Check size={14} />
                  儲存命名
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Role Switch PIN Verification Modal */}
      {pinPromptRole && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(58,43,33,0.45)] backdrop-blur-[2px] p-4"
          onClick={() => setPinPromptRole(null)}
        >
          <div
            className="animate-modal-in w-full max-w-[340px] rounded-2xl cardstock border border-[var(--border-subtle)] shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between px-5 pt-5 pb-3 border-b border-dashed border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <Lock size={16} className="text-[var(--accent-terracotta)]" />
                <h2 className="font-serif-tc text-[16px] font-semibold text-[var(--ink-primary)]">
                  輸入「{state.profiles[pinPromptRole].name}」的密碼
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPinPromptRole(null)}
                aria-label="關閉"
                className="p-1 rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleConfirmSwitchPin} className="p-5 space-y-4">
              <p className="text-[12px] text-[var(--ink-secondary)] leading-relaxed">
                為保護雙方各自頁面，切換至{' '}
                <strong className="text-[var(--ink-primary)]">
                  {state.profiles[pinPromptRole].name}（角色 {pinPromptRole}）
                </strong>{' '}
                需輸入對方的專屬密碼。
              </p>

              <div>
                <input
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  maxLength={8}
                  required
                  value={pinEntry}
                  onChange={(e) => {
                    setPinEntry(e.target.value);
                    setPinError(null);
                  }}
                  placeholder="輸入 4 位數密碼"
                  className="font-mono-num text-center tracking-[0.35em] w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2.5 text-[16px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                />
                {pinError && (
                  <p className="text-[11px] text-[var(--accent-terracotta)] mt-1.5 text-center">
                    {pinError}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPinPromptRole(null)}
                  className="px-4 py-2 rounded-xl text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-[13px] font-medium bg-[var(--accent-terracotta)] text-white hover:opacity-90 cursor-pointer"
                >
                  解鎖切換
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
