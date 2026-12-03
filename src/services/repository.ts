import type {
  AppState,
  CoopCard,
  Milestone,
  PersonalCard,
  PersonalStamp,
  RewardItem,
  RoleId,
  Voucher,
} from '../types';

/**
 * 所有 UI 元件僅呼叫此介面，不直接操作 localStorage 或雲端 DB SDK。
 * Phase 2 接上 Supabase / Firebase 時，僅需替換實作此介面的 Adapter 即可。
 */
export interface IDataRepository {
  getState(): Promise<AppState>;
  subscribe(callback: (state: AppState) => void): () => void;
  createPersonalCard(
    card: Omit<PersonalCard, 'id' | 'createdAt'>
  ): Promise<PersonalCard>;
  renamePersonalCard(
    cardId: string,
    title: string,
    subtitle?: string,
    targetReward?: string
  ): Promise<void>;
  deletePersonalCard(cardId: string): Promise<void>;
  claimPersonalCardReward(cardId: string): Promise<Voucher>;
  addPersonalStamp(
    stamp: Omit<PersonalStamp, 'id' | 'createdAt'>
  ): Promise<PersonalStamp>;
  createCoopCard(card: Omit<CoopCard, 'id' | 'stamps'>): Promise<CoopCard>;
  deleteCoopCard(cardId: string): Promise<void>;
  addCoopStamp(
    cardId: string,
    stamp: Omit<CoopCard['stamps'][0], 'id'>
  ): Promise<void>;
  upsertReward(reward: RewardItem): Promise<void>;
  redeemReward(rewardId: string, holderRole: RoleId): Promise<Voucher>;
  updateVoucherStatus(
    voucherId: string,
    status: Voucher['status']
  ): Promise<void>;
  updateCafeName(name: string): Promise<void>;
  updateProfileName(role: RoleId, name: string): Promise<void>;
  updateProfilePin(role: RoleId, pin: string): Promise<void>;
  updateCoupleStartDate(date: string): Promise<void>;
  createMilestone(
    milestone: Omit<Milestone, 'id' | 'createdAt'>
  ): Promise<Milestone>;
  deleteMilestone(milestoneId: string): Promise<void>;
  claimMilestoneReward(
    milestoneId: string,
    holderRole: RoleId
  ): Promise<Voucher>;
  resetDemoData(): Promise<void>;
}
