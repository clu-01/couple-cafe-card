import {
  createClient,
  type RealtimeChannel,
  type SupabaseClient,
} from '@supabase/supabase-js';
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
import type { IDataRepository } from './repository';
import { createSeedState, generateId, migrateState } from './localAdapter';

const TABLE_NAME = 'couple_notebooks';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as
  | string
  | undefined;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    SUPABASE_URL &&
      SUPABASE_ANON_KEY &&
      !SUPABASE_URL.includes('your-project-id') &&
      !SUPABASE_ANON_KEY.includes('your-supabase-anon-key')
  );
}

let sharedClient: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error('尚未設定 VITE_SUPABASE_URL 與 VITE_SUPABASE_ANON_KEY');
  }
  if (!sharedClient) {
    sharedClient = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!, {
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    });
  }
  return sharedClient;
}

export class SupabaseRepository implements IDataRepository {
  private roomCode: string;
  private client: SupabaseClient;
  private state: AppState;
  private initialized = false;
  private listeners = new Set<(state: AppState) => void>();
  private channel: RealtimeChannel | null = null;

  constructor(roomCode: string) {
    this.roomCode = roomCode.trim().toUpperCase();
    this.client = getSupabaseClient();
    this.state = createSeedState();
  }

  private notify(): void {
    const snapshot = structuredClone(this.state);
    this.listeners.forEach((cb) => cb(snapshot));
  }

  private async persist(nextState: AppState): Promise<void> {
    this.state = nextState;
    this.notify();

    const { error } = await this.client.from(TABLE_NAME).upsert(
      {
        room_code: this.roomCode,
        state: nextState,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'room_code' }
    );

    if (error) {
      console.error('[SupabaseRepository] persist error:', error);
      throw new Error(`雲端同步失敗：${error.message}`);
    }
  }

  async getState(): Promise<AppState> {
    if (this.initialized) {
      return structuredClone(this.state);
    }

    const { data, error } = await this.client
      .from(TABLE_NAME)
      .select('state')
      .eq('room_code', this.roomCode)
      .maybeSingle();

    if (error) {
      console.error('[SupabaseRepository] getState error:', error);
      throw new Error(`讀取雲端卡冊失敗：${error.message}`);
    }

    if (data && data.state) {
      const { state, migrated } = migrateState(data.state as AppState);
      this.state = state;
      this.initialized = true;
      if (migrated) {
        await this.persist(state);
      }
      return structuredClone(this.state);
    }

    // First time creating this room code in Supabase
    const seed = createSeedState();
    this.initialized = true;
    await this.persist(seed);
    return structuredClone(this.state);
  }

  subscribe(callback: (state: AppState) => void): () => void {
    this.listeners.add(callback);

    if (!this.channel) {
      this.channel = this.client
        .channel(`couple_notebook_${this.roomCode}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: TABLE_NAME,
            filter: `room_code=eq.${this.roomCode}`,
          },
          (payload) => {
            const nextRaw = (payload.new as { state?: AppState } | null)?.state;
            if (nextRaw && nextRaw.profiles) {
              const { state } = migrateState(nextRaw);
              this.state = state;
              this.initialized = true;
              this.notify();
            }
          }
        )
        .subscribe();
    }

    return () => {
      this.listeners.delete(callback);
      if (this.listeners.size === 0 && this.channel) {
        this.client.removeChannel(this.channel);
        this.channel = null;
      }
    };
  }

  async createPersonalCard(
    card: Omit<PersonalCard, 'id' | 'createdAt'>
  ): Promise<PersonalCard> {
    const now = new Date().toISOString();
    const newCard: PersonalCard = {
      ...card,
      id: generateId('pc'),
      createdAt: now,
    };
    const next = structuredClone(this.state);
    next.personalCards.unshift(newCard);
    await this.persist(next);
    return newCard;
  }

  async renamePersonalCard(
    cardId: string,
    title: string,
    subtitle?: string,
    targetReward?: string
  ): Promise<void> {
    const trimmed = title.trim();
    if (!trimmed) return;
    const next = structuredClone(this.state);
    const card = next.personalCards.find((c) => c.id === cardId);
    if (!card) return;
    card.title = trimmed;
    if (subtitle !== undefined) {
      card.subtitle = subtitle.trim() || undefined;
    }
    if (targetReward !== undefined) {
      card.targetReward = targetReward.trim() || undefined;
    }
    await this.persist(next);
  }

  async deletePersonalCard(cardId: string): Promise<void> {
    const next = structuredClone(this.state);
    next.personalCards = next.personalCards.filter((c) => c.id !== cardId);
    next.personalStamps = next.personalStamps.filter((s) => s.cardId !== cardId);
    await this.persist(next);
  }

  async claimPersonalCardReward(cardId: string): Promise<Voucher> {
    const now = new Date().toISOString();
    const next = structuredClone(this.state);
    const card = next.personalCards.find((c) => c.id === cardId);
    if (!card || card.cardType !== 'reward') {
      throw new Error('找不到此集滿直換集點卡');
    }
    if (card.claimedAt) {
      throw new Error('此張集點卡的獎勵已經領取過了');
    }
    const stampCount = next.personalStamps.filter(
      (s) => s.cardId === card.id
    ).length;
    if (stampCount < card.totalSlots) {
      throw new Error('尚未集滿所有格子喔！');
    }

    const holderRole = card.ownerRole;
    const providerRole: RoleId = holderRole === 'A' ? 'B' : 'A';
    next.voucherSequence += 1;
    const year = new Date().getFullYear();
    const seq = String(next.voucherSequence).padStart(3, '0');
    const code = `CD-${year}-${seq}`;
    const rewardTitle = card.targetReward || `${card.title} 達成獎勵`;

    const voucher: Voucher = {
      id: generateId('vc'),
      code,
      rewardTitle,
      providerRole,
      holderRole,
      cost: 0,
      source: 'card_reward',
      status: 'active',
      createdAt: now,
    };

    card.claimedAt = now;
    card.voucherCode = code;
    next.vouchers.unshift(voucher);

    const holderName = next.profiles[holderRole].name;
    next.receipts.unshift({
      id: generateId('rc'),
      category: 'redeem',
      actorRole: holderRole,
      targetRole: providerRole,
      title: `${holderName} 領取集點卡獎勵「${rewardTitle}」`,
      detail: `來自「${card.title}」集滿直換 · 票券編號 ${code}`,
      createdAt: now,
    });

    await this.persist(next);
    return voucher;
  }

  async addPersonalStamp(
    stamp: Omit<PersonalStamp, 'id' | 'createdAt'>
  ): Promise<PersonalStamp> {
    const now = new Date().toISOString();
    const newStamp: PersonalStamp = {
      ...stamp,
      id: generateId('ps'),
      createdAt: now,
    };

    const next = structuredClone(this.state);
    const card = next.personalCards.find((c) => c.id === stamp.cardId);
    const isDailyCard = !card || card.cardType !== 'reward';
    if (card) {
      const existingCount = next.personalStamps.filter(
        (s) => s.cardId === card.id
      ).length;
      if (existingCount >= card.totalSlots) {
        return newStamp;
      }
      if (existingCount + 1 >= card.totalSlots && !card.completedAt) {
        card.completedAt = now;
      }
    }

    next.personalStamps.push(newStamp);
    if (isDailyCard) {
      next.profiles[stamp.toRole].points += 1;
    }

    const fromName = next.profiles[stamp.fromRole].name;
    const toName = next.profiles[stamp.toRole].name;
    const cardLabel = card ? `「${card.title}」` : '';
    const justCompleted = card && card.completedAt === now;
    next.receipts.unshift({
      id: generateId('rc'),
      category: 'personal_stamp',
      actorRole: stamp.fromRole,
      targetRole: stamp.toRole,
      title: justCompleted
        ? `${toName} 達成集點卡${cardLabel}`
        : `${fromName} 蓋章送給 ${toName}${cardLabel}`,
      detail: stamp.note || '附上一枚溫暖的手蓋印章',
      pointsDelta: isDailyCard ? 1 : undefined,
      createdAt: now,
    });

    await this.persist(next);
    return newStamp;
  }

  async createCoopCard(
    card: Omit<CoopCard, 'id' | 'stamps'>
  ): Promise<CoopCard> {
    const newCard: CoopCard = {
      ...card,
      id: generateId('coop'),
      stamps: [],
    };
    const next = structuredClone(this.state);
    next.coopCards.unshift(newCard);
    await this.persist(next);
    return newCard;
  }

  async deleteCoopCard(cardId: string): Promise<void> {
    const next = structuredClone(this.state);
    next.coopCards = next.coopCards.filter((c) => c.id !== cardId);
    await this.persist(next);
  }

  async addCoopStamp(
    cardId: string,
    stamp: Omit<CoopCard['stamps'][0], 'id'>
  ): Promise<void> {
    const now = new Date().toISOString();
    const next = structuredClone(this.state);
    const card = next.coopCards.find((c) => c.id === cardId);
    if (!card || card.stamps.length >= card.totalSlots) return;

    card.stamps.push({
      ...stamp,
      id: generateId('cs'),
    });

    const justCompleted = card.stamps.length >= card.totalSlots;
    if (justCompleted && !card.completedAt) {
      card.completedAt = now;
    }

    const actorName = next.profiles[stamp.addedBy].name;
    next.receipts.unshift({
      id: generateId('rc'),
      category: 'coop_stamp',
      actorRole: stamp.addedBy,
      title: justCompleted
        ? `共同冊集滿解鎖：${card.title}`
        : `${actorName} 於「${card.title}」蓋章`,
      detail:
        stamp.note || `第 ${card.stamps.length} / ${card.totalSlots} 格回憶`,
      createdAt: now,
    });

    await this.persist(next);
  }

  async upsertReward(reward: RewardItem): Promise<void> {
    const next = structuredClone(this.state);
    const idx = next.rewards.findIndex((r) => r.id === reward.id);
    if (idx >= 0) {
      next.rewards[idx] = reward;
    } else {
      next.rewards.unshift({
        ...reward,
        id: reward.id || generateId('rw'),
      });
    }
    await this.persist(next);
  }

  async redeemReward(rewardId: string, holderRole: RoleId): Promise<Voucher> {
    const now = new Date().toISOString();
    const next = structuredClone(this.state);
    const reward = next.rewards.find((r) => r.id === rewardId);
    if (!reward) {
      throw new Error('找不到此獎勵項目');
    }
    const holder = next.profiles[holderRole];
    if (holder.points < reward.cost) {
      throw new Error('點數不足，再多累積幾枚印章吧！');
    }

    holder.points -= reward.cost;
    next.voucherSequence += 1;
    const year = new Date().getFullYear();
    const seq = String(next.voucherSequence).padStart(3, '0');
    const code = `NO-${year}-${seq}`;

    const voucher: Voucher = {
      id: generateId('vc'),
      code,
      rewardTitle: reward.title,
      providerRole: reward.providerRole,
      holderRole,
      cost: reward.cost,
      source: 'menu',
      status: 'active',
      createdAt: now,
    };

    next.vouchers.unshift(voucher);
    next.receipts.unshift({
      id: generateId('rc'),
      category: 'redeem',
      actorRole: holderRole,
      targetRole: reward.providerRole,
      title: `${holder.name} 兌換「${reward.title}」`,
      detail: `票券編號 ${code}`,
      pointsDelta: -reward.cost,
      createdAt: now,
    });

    await this.persist(next);
    return voucher;
  }

  async updateVoucherStatus(
    voucherId: string,
    status: Voucher['status']
  ): Promise<void> {
    const now = new Date().toISOString();
    const next = structuredClone(this.state);
    const voucher = next.vouchers.find((v) => v.id === voucherId);
    if (!voucher) return;

    voucher.status = status;
    if (status === 'used') {
      voucher.usedAt = now;
      const providerName = next.profiles[voucher.providerRole].name;
      next.receipts.unshift({
        id: generateId('rc'),
        category: 'voucher_used',
        actorRole: voucher.providerRole,
        targetRole: voucher.holderRole,
        title: `${providerName} 核銷「${voucher.rewardTitle}」`,
        detail: `票券編號 ${voucher.code} 已蓋上 USED 章`,
        createdAt: now,
      });
    }

    await this.persist(next);
  }

  async updateCafeName(name: string): Promise<void> {
    const trimmed = name.trim();
    if (!trimmed) return;
    const next = structuredClone(this.state);
    next.cafeName = trimmed;
    await this.persist(next);
  }

  async updateProfileName(role: RoleId, name: string): Promise<void> {
    const trimmed = name.trim();
    if (!trimmed) return;
    const next = structuredClone(this.state);
    next.profiles[role].name = trimmed;
    await this.persist(next);
  }

  async updateProfilePin(role: RoleId, pin: string): Promise<void> {
    const clean = pin.trim();
    if (!clean) return;
    const next = structuredClone(this.state);
    next.profiles[role].pin = clean;
    await this.persist(next);
  }

  async updateCoupleStartDate(date: string): Promise<void> {
    if (!date) return;
    const next = structuredClone(this.state);
    next.coupleStartDate = date;
    await this.persist(next);
  }

  async createMilestone(
    milestone: Omit<Milestone, 'id' | 'createdAt'>
  ): Promise<Milestone> {
    const now = new Date().toISOString();
    const newMilestone: Milestone = {
      ...milestone,
      id: generateId('ms'),
      createdAt: now,
    };
    const next = structuredClone(this.state);
    next.milestones.unshift(newMilestone);
    await this.persist(next);
    return newMilestone;
  }

  async deleteMilestone(milestoneId: string): Promise<void> {
    const next = structuredClone(this.state);
    next.milestones = next.milestones.filter((m) => m.id !== milestoneId);
    await this.persist(next);
  }

  async claimMilestoneReward(
    milestoneId: string,
    holderRole: RoleId
  ): Promise<Voucher> {
    const now = new Date().toISOString();
    const next = structuredClone(this.state);
    const milestone = next.milestones.find((m) => m.id === milestoneId);
    if (!milestone) {
      throw new Error('找不到此里程碑');
    }
    if (milestone.claimedAt) {
      throw new Error('此里程碑專屬兌換項目已領取過了');
    }

    const providerRole: RoleId = holderRole === 'A' ? 'B' : 'A';
    next.voucherSequence += 1;
    const year = new Date().getFullYear();
    const seq = String(next.voucherSequence).padStart(3, '0');
    const code = `MS-${year}-${seq}`;

    const voucher: Voucher = {
      id: generateId('vc'),
      code,
      rewardTitle: milestone.rewardTitle,
      providerRole,
      holderRole,
      cost: 0,
      source: 'milestone',
      status: 'active',
      createdAt: now,
    };

    milestone.claimedAt = now;
    milestone.voucherCode = code;
    next.vouchers.unshift(voucher);

    const holderName = next.profiles[holderRole].name;
    next.receipts.unshift({
      id: generateId('rc'),
      category: 'milestone_claim',
      actorRole: holderRole,
      targetRole: providerRole,
      title: `${holderName} 解鎖里程碑「${milestone.title}」`,
      detail: `已開立專屬兌換券：${milestone.rewardTitle}（${code}）`,
      createdAt: now,
    });

    await this.persist(next);
    return voucher;
  }

  async resetDemoData(): Promise<void> {
    const seed = createSeedState();
    await this.persist(seed);
  }
}

export function createSupabaseRepository(roomCode: string): IDataRepository {
  return new SupabaseRepository(roomCode);
}
