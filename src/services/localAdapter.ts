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

const STORAGE_KEY = 'maison_de_nous_state_v1';

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

function createDefaultMilestones(): Milestone[] {
  return [
    {
      id: 'ms_1',
      type: 'completed_cards',
      title: '累計集滿 1 張集點卡',
      targetCount: 1,
      rewardTitle: '雙人精品咖啡下午茶約會',
      rewardDescription: '找一間收藏已久的預約制咖啡廳，不限預算點滿甜點與手沖。',
      createdAt: '2026-11-01T10:00:00.000Z',
    },
    {
      id: 'ms_2',
      type: 'anniversary',
      title: '交往滿一週年紀念日',
      targetDate: '2026-11-15',
      rewardTitle: '預約制燭光晚餐＋手寫紀念信',
      rewardDescription: '一起好好打扮赴約，交換一封給彼此的手寫卡片。',
      createdAt: '2026-11-01T10:05:00.000Z',
    },
    {
      id: 'ms_3',
      type: 'completed_cards',
      title: '累計集滿 3 張集點卡',
      targetCount: 3,
      rewardTitle: '週末兩天一夜秘境小旅行',
      rewardDescription: '安排一趟遠離城市的慢步調溫泉或海邊小旅行。',
      createdAt: '2026-11-01T10:10:00.000Z',
    },
    {
      id: 'ms_4',
      type: 'anniversary',
      title: '跨年倒數特別之夜',
      targetDate: '2026-12-31',
      rewardTitle: '深夜微醺紅酒與手作起司盤',
      rewardDescription: '在家點起香氛蠟燭，配著黑膠與熱紅酒迎接新的一年。',
      createdAt: '2026-11-01T10:15:00.000Z',
    },
  ];
}

export function createSeedState(): AppState {
  return {
    cafeName: 'Maison de Nous',
    coupleStartDate: '2025-11-15',
    profiles: {
      A: {
        id: 'A',
        name: 'A',
        nickname: '角色 A',
        avatarColor: '#B36243',
        points: 6,
        pin: '1111',
      },
      B: {
        id: 'B',
        name: 'B',
        nickname: '角色 B',
        avatarColor: '#637462',
        points: 8,
        pin: '2222',
      },
    },
    personalCards: [
      {
        id: 'pc_a_default',
        ownerRole: 'A',
        cardType: 'daily',
        title: '日常感謝集點卡',
        subtitle: '記下生活裡每一個被你照顧到的暖心瞬間',
        totalSlots: 10,
        accentColor: '#B36243',
        createdAt: '2026-11-20T08:00:00.000Z',
      },
      {
        id: 'pc_a_event_1',
        ownerRole: 'A',
        cardType: 'reward',
        title: '週末晨跑 5 次挑戰',
        targetReward: '一起去吃預約制早午餐 🥐',
        totalSlots: 5,
        accentColor: '#BA8E5B',
        createdAt: '2026-11-24T08:00:00.000Z',
      },
      {
        id: 'pc_b_default',
        ownerRole: 'B',
        cardType: 'daily',
        title: '日常感謝集點卡',
        subtitle: '謝謝你總是把平凡的日子過得很有儀式感',
        totalSlots: 10,
        accentColor: '#637462',
        createdAt: '2026-11-20T08:00:00.000Z',
      },
      {
        id: 'pc_b_event_1',
        ownerRole: 'B',
        cardType: 'reward',
        title: '12 點前早睡 5 次任務',
        targetReward: '送一束你最愛的小蒼蘭 💐',
        totalSlots: 5,
        accentColor: '#B85D6F',
        createdAt: '2026-11-25T22:00:00.000Z',
      },
    ],
    personalStamps: [
      {
        id: 'ps_1',
        cardId: 'pc_a_default',
        fromRole: 'B',
        toRole: 'A',
        stampIcon: 'coffee',
        rotation: -5,
        note: '今天早起幫我手沖耶加雪菲，香氣超療癒 ☕',
        date: '2026-11-22',
        createdAt: '2026-11-22T08:30:00.000Z',
      },
      {
        id: 'ps_2',
        cardId: 'pc_a_default',
        fromRole: 'B',
        toRole: 'A',
        stampIcon: 'croissant',
        rotation: 4,
        note: '下班繞路買了我最愛的鹽可頌，暖心！',
        date: '2026-11-25',
        createdAt: '2026-11-25T19:15:00.000Z',
      },
      {
        id: 'ps_3',
        cardId: 'pc_a_default',
        fromRole: 'B',
        toRole: 'A',
        stampIcon: 'heart',
        rotation: -3,
        note: '陪我慢慢走回家，還聽我碎念一整路',
        date: '2026-11-28',
        createdAt: '2026-11-28T21:40:00.000Z',
      },
      {
        id: 'ps_4',
        cardId: 'pc_a_default',
        fromRole: 'B',
        toRole: 'A',
        stampIcon: 'sparkles',
        rotation: 6,
        note: '主動把廚房收拾得亮晶晶的 ✨',
        date: '2026-12-01',
        createdAt: '2026-12-01T22:10:00.000Z',
      },
      {
        id: 'ps_5',
        cardId: 'pc_b_default',
        fromRole: 'A',
        toRole: 'B',
        stampIcon: 'cake',
        rotation: -6,
        note: '加班回家竟然有你烤好的巴斯克起司蛋糕！',
        date: '2026-11-23',
        createdAt: '2026-11-23T20:20:00.000Z',
      },
      {
        id: 'ps_6',
        cardId: 'pc_b_default',
        fromRole: 'A',
        toRole: 'B',
        stampIcon: 'heart',
        rotation: 5,
        note: '幫我挑的羊毛圍巾超保暖，今天戴出門被誇了',
        date: '2026-11-26',
        createdAt: '2026-11-26T12:05:00.000Z',
      },
      {
        id: 'ps_7',
        cardId: 'pc_b_default',
        fromRole: 'A',
        toRole: 'B',
        stampIcon: 'star',
        rotation: -2,
        note: '週末行程排得超順，完全不用動腦太幸福',
        date: '2026-11-29',
        createdAt: '2026-11-29T17:45:00.000Z',
      },
      {
        id: 'ps_8',
        cardId: 'pc_b_default',
        fromRole: 'A',
        toRole: 'B',
        stampIcon: 'flower',
        rotation: 7,
        note: '桌上換了新的小雛菊，回家心情瞬間變好',
        date: '2026-12-02',
        createdAt: '2026-12-02T18:30:00.000Z',
      },
      {
        id: 'ps_9',
        cardId: 'pc_b_event_1',
        fromRole: 'A',
        toRole: 'B',
        stampIcon: 'sparkles',
        rotation: -4,
        note: '11:45 乖乖放下手機關燈睡覺，棒！',
        date: '2026-11-30',
        createdAt: '2026-11-30T23:45:00.000Z',
      },
      {
        id: 'ps_10',
        cardId: 'pc_a_event_1',
        fromRole: 'B',
        toRole: 'A',
        stampIcon: 'star',
        rotation: 3,
        note: '週六早上七點真的出門跑完 5K！',
        date: '2026-11-29',
        createdAt: '2026-11-29T08:10:00.000Z',
      },
    ],
    coopCards: [
      {
        id: 'coop_1',
        title: '探訪 10 間巷弄咖啡廳',
        targetReward: '週末安排一趟秘境溫泉小旅行 ♨️',
        totalSlots: 10,
        accentColor: '#B86B4B',
        stamps: [
          {
            id: 'cs_1',
            addedBy: 'A',
            stampIcon: 'coffee',
            rotation: -4,
            note: '大稻埕老宅二樓，窗邊陽光配肉桂捲',
            date: '2026-11-08',
          },
          {
            id: 'cs_2',
            addedBy: 'B',
            stampIcon: 'cake',
            rotation: 5,
            note: '民生社區安靜的自家烘焙，布丁微苦超好吃',
            date: '2026-11-15',
          },
          {
            id: 'cs_3',
            addedBy: 'A',
            stampIcon: 'croissant',
            rotation: -7,
            note: '下雨天躲進永康街小店，點了兩杯熱拿鐵',
            date: '2026-11-24',
          },
          {
            id: 'cs_4',
            addedBy: 'B',
            stampIcon: 'sparkles',
            rotation: 3,
            note: '赤峰街黑膠咖啡館，一起挑了一張爵士唱片',
            date: '2026-12-01',
          },
        ],
      },
      {
        id: 'coop_2',
        title: '一起下廚 5 次',
        targetReward: '買一瓶想喝很久的自然酒開瓶慶祝 🍷',
        totalSlots: 5,
        accentColor: '#6E7F6E',
        stamps: [
          {
            id: 'cs_5',
            addedBy: 'B',
            stampIcon: 'heart',
            rotation: -5,
            note: '番茄燉牛肉，兩人切洋蔥切到流眼淚',
            date: '2026-11-10',
          },
          {
            id: 'cs_6',
            addedBy: 'A',
            stampIcon: 'star',
            rotation: 4,
            note: '明太子奶油義大利麵，大成功！',
            date: '2026-11-17',
          },
          {
            id: 'cs_7',
            addedBy: 'B',
            stampIcon: 'sparkles',
            rotation: -2,
            note: '日式漢堡排配溫泉蛋，超下飯',
            date: '2026-11-22',
          },
          {
            id: 'cs_8',
            addedBy: 'A',
            stampIcon: 'heart',
            rotation: 6,
            note: '周末早午餐：酸種麵包配滑蛋酪梨',
            date: '2026-11-27',
          },
          {
            id: 'cs_9',
            addedBy: 'B',
            stampIcon: 'cake',
            rotation: -4,
            note: '蒜香白酒蛤蜊麵，完美達成第 5 次！',
            date: '2026-12-02',
          },
        ],
        completedAt: '2026-12-02T19:30:00.000Z',
      },
    ],
    milestones: createDefaultMilestones(),
    rewards: [
      {
        id: 'rw_1',
        providerRole: 'B',
        title: '肩頸舒壓按摩 20 分鐘',
        description: '搭配精油與輕音樂，全程不滑手機專心按滿。',
        cost: 3,
        active: true,
      },
      {
        id: 'rw_2',
        providerRole: 'B',
        title: '客製甜點許願券',
        description: '指定一款想吃的烘焙點心（提拉米蘇／司康／巴斯克），週末親手做給你。',
        cost: 5,
        active: true,
      },
      {
        id: 'rw_3',
        providerRole: 'B',
        title: '電影之夜選片特權',
        description: '無條件配合你的片單，並負責準備爆米花與熱飲。',
        cost: 2,
        active: true,
      },
      {
        id: 'rw_4',
        providerRole: 'A',
        title: '週末早晨手沖咖啡送到床邊',
        description: '現磨淺焙豆手沖，附溫熱鮮奶與烤吐司。',
        cost: 2,
        active: true,
      },
      {
        id: 'rw_5',
        providerRole: 'A',
        title: '專屬司機半日接送',
        description: '逛街採買、看展或去海邊，全程專車接送＋提戰利品。',
        cost: 4,
        active: true,
      },
      {
        id: 'rw_6',
        providerRole: 'A',
        title: '全包一週洗碗與倒垃圾',
        description: '連續七天廚房收尾交給我，你只需要沙發放空。',
        cost: 6,
        active: true,
      },
    ],
    vouchers: [
      {
        id: 'vc_1',
        code: 'NO-2026-001',
        rewardTitle: '肩頸舒壓按摩 20 分鐘',
        providerRole: 'B',
        holderRole: 'A',
        cost: 3,
        status: 'active',
        createdAt: '2026-11-30T14:20:00.000Z',
      },
      {
        id: 'vc_2',
        code: 'NO-2026-002',
        rewardTitle: '週末早晨手沖咖啡送到床邊',
        providerRole: 'A',
        holderRole: 'B',
        cost: 2,
        status: 'pending_redeem',
        createdAt: '2026-12-01T10:15:00.000Z',
      },
      {
        id: 'vc_3',
        code: 'NO-2026-003',
        rewardTitle: '電影之夜選片特權',
        providerRole: 'B',
        holderRole: 'A',
        cost: 2,
        status: 'used',
        createdAt: '2026-11-20T16:00:00.000Z',
        usedAt: '2026-11-24T21:10:00.000Z',
      },
    ],
    receipts: [
      {
        id: 'rc_1',
        category: 'coop_stamp',
        actorRole: 'B',
        title: '共同冊集滿解鎖：一起下廚 5 次',
        detail: '蒜香白酒蛤蜊麵，完美達成第 5 次！',
        createdAt: '2026-12-02T19:30:00.000Z',
      },
      {
        id: 'rc_2',
        category: 'personal_stamp',
        actorRole: 'A',
        targetRole: 'B',
        title: 'A 蓋章送給 B',
        detail: '桌上換了新的小雛菊，回家心情瞬間變好',
        pointsDelta: 1,
        createdAt: '2026-12-02T18:30:00.000Z',
      },
      {
        id: 'rc_3',
        category: 'personal_stamp',
        actorRole: 'B',
        targetRole: 'A',
        title: 'B 蓋章送給 A',
        detail: '主動把廚房收拾得亮晶晶的 ✨',
        pointsDelta: 1,
        createdAt: '2026-12-01T22:10:00.000Z',
      },
      {
        id: 'rc_4',
        category: 'redeem',
        actorRole: 'B',
        targetRole: 'A',
        title: 'B 兌換「週末早晨手沖咖啡送到床邊」',
        detail: '票券編號 NO-2026-002',
        pointsDelta: -2,
        createdAt: '2026-12-01T10:15:00.000Z',
      },
      {
        id: 'rc_5',
        category: 'redeem',
        actorRole: 'A',
        targetRole: 'B',
        title: 'A 兌換「肩頸舒壓按摩 20 分鐘」',
        detail: '票券編號 NO-2026-001',
        pointsDelta: -3,
        createdAt: '2026-11-30T14:20:00.000Z',
      },
      {
        id: 'rc_6',
        category: 'voucher_used',
        actorRole: 'B',
        targetRole: 'A',
        title: 'B 核銷「電影之夜選片特權」',
        detail: '票券編號 NO-2026-003 已蓋上 USED 章',
        createdAt: '2026-11-24T21:10:00.000Z',
      },
    ],
    voucherSequence: 3,
  };
}

export function migrateState(raw: AppState): { state: AppState; migrated: boolean } {
  const parsed = structuredClone(raw);
  let migrated = false;

  if (!Array.isArray(parsed.personalCards) || parsed.personalCards.length === 0) {
    const now = new Date().toISOString();
    parsed.personalCards = [
      {
        id: 'pc_a_default',
        ownerRole: 'A',
        cardType: 'daily',
        title: '日常感謝集點卡',
        subtitle: '記下生活裡每一個被你照顧到的暖心瞬間',
        totalSlots: 10,
        accentColor: parsed.profiles.A.avatarColor || '#B36243',
        createdAt: now,
      },
      {
        id: 'pc_b_default',
        ownerRole: 'B',
        cardType: 'daily',
        title: '日常感謝集點卡',
        subtitle: '謝謝你總是把平凡的日子過得很有儀式感',
        totalSlots: 10,
        accentColor: parsed.profiles.B.avatarColor || '#637462',
        createdAt: now,
      },
    ];
    parsed.personalStamps = parsed.personalStamps.map((s) => ({
      ...s,
      cardId: s.cardId || (s.toRole === 'A' ? 'pc_a_default' : 'pc_b_default'),
    }));
    migrated = true;
  } else {
    parsed.personalCards = parsed.personalCards.map((c) => {
      if (!c.cardType) {
        migrated = true;
        return { ...c, cardType: 'daily' as const };
      }
      return c;
    });
  }

  if (!Array.isArray(parsed.milestones)) {
    parsed.milestones = createDefaultMilestones();
    parsed.coupleStartDate = parsed.coupleStartDate || '2025-11-15';
    migrated = true;
  }

  // Ensure default PINs exist for role lock
  if (parsed.profiles?.A && !parsed.profiles.A.pin) {
    parsed.profiles.A.pin = '1111';
    migrated = true;
  }
  if (parsed.profiles?.B && !parsed.profiles.B.pin) {
    parsed.profiles.B.pin = '2222';
    migrated = true;
  }

  return { state: parsed, migrated };
}

class LocalStorageRepository implements IDataRepository {
  private state: AppState;
  private listeners = new Set<(state: AppState) => void>();

  constructor() {
    this.state = this.loadFromStorage();
  }

  private loadFromStorage(): AppState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AppState;
        if (parsed && parsed.profiles && parsed.personalStamps) {
          const { state, migrated } = migrateState(parsed);
          if (migrated) {
            this.saveToStorage(state);
          }
          return state;
        }
      }
    } catch {
      // Fall back to seed state on corrupt storage
    }
    const seed = createSeedState();
    this.saveToStorage(seed);
    return seed;
  }

  private saveToStorage(nextState: AppState): void {
    this.state = nextState;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore quota errors in private browsing
    }
    this.notify();
  }

  private notify(): void {
    const snapshot = structuredClone(this.state);
    this.listeners.forEach((cb) => cb(snapshot));
  }

  async getState(): Promise<AppState> {
    return structuredClone(this.state);
  }

  subscribe(callback: (state: AppState) => void): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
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
    this.saveToStorage(next);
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
    this.saveToStorage(next);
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
    const stampCount = next.personalStamps.filter((s) => s.cardId === card.id).length;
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

    this.saveToStorage(next);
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

    this.saveToStorage(next);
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
    this.saveToStorage(next);
    return newCard;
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
      detail: stamp.note || `第 ${card.stamps.length} / ${card.totalSlots} 格回憶`,
      createdAt: now,
    });

    this.saveToStorage(next);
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
    this.saveToStorage(next);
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

    this.saveToStorage(next);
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

    this.saveToStorage(next);
  }

  async updateCafeName(name: string): Promise<void> {
    const trimmed = name.trim();
    if (!trimmed) return;
    const next = structuredClone(this.state);
    next.cafeName = trimmed;
    this.saveToStorage(next);
  }

  async updateProfileName(role: RoleId, name: string): Promise<void> {
    const trimmed = name.trim();
    if (!trimmed) return;
    const next = structuredClone(this.state);
    next.profiles[role].name = trimmed;
    this.saveToStorage(next);
  }

  async updateProfilePin(role: RoleId, pin: string): Promise<void> {
    const clean = pin.trim();
    if (!clean) return;
    const next = structuredClone(this.state);
    next.profiles[role].pin = clean;
    this.saveToStorage(next);
  }

  async updateCoupleStartDate(date: string): Promise<void> {
    if (!date) return;
    const next = structuredClone(this.state);
    next.coupleStartDate = date;
    this.saveToStorage(next);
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
    this.saveToStorage(next);
    return newMilestone;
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

    this.saveToStorage(next);
    return voucher;
  }

  async resetDemoData(): Promise<void> {
    const seed = createSeedState();
    this.saveToStorage(seed);
  }
}

export const localRepository: IDataRepository = new LocalStorageRepository();
