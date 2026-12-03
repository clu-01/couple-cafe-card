export type RoleId = 'A' | 'B';

export type StampIconId =
  | 'coffee'
  | 'hand-heart'
  | 'award'
  | 'star'
  | 'heart'
  | 'flower'
  | 'sparkles'
  | 'smile'
  // Legacy icons kept for backward compatibility
  | 'croissant'
  | 'cake'
  | 'cup-soda';

export type StampCategoryId = 'thanks' | 'good_baby' | 'love' | 'joy';

export type PersonalCardType = 'daily' | 'reward';

export interface Profile {
  id: RoleId;
  name: string;
  nickname: string;
  avatarColor: string;
  points: number;
  pin?: string; // 4 位數專屬密碼，保護不被隨意切換進入視角
}

export interface PersonalCard {
  id: string;
  ownerRole: RoleId;      // 持卡人（集點目標對象）
  cardType: PersonalCardType; // 'daily' 日常集點 (+1pt) | 'reward' 集滿直換專屬獎勵
  title: string;          // 集點卡自訂名稱
  subtitle?: string;      // 事件說明（日常集點用）
  targetReward?: string;  // 預先寫好的集滿專屬獎勵（reward 卡用）
  totalSlots: number;     // 5, 8, 10
  accentColor: string;
  createdAt: string;
  completedAt?: string;
  claimedAt?: string;     // reward 卡集滿後領取票券時間
  voucherCode?: string;   // reward 卡開立的票券編號
}

export interface PersonalStamp {
  id: string;
  cardId: string;         // 所屬集點卡 ID
  fromRole: RoleId;       // 蓋章者
  toRole: RoleId;         // 獲點者
  stampIcon: StampIconId; // 印章樣式 ID
  stampColor?: string;    // 印泥分類色
  stampLabel?: string;    // 印章類別短標（如 感謝 / 好寶寶 / 愛你）
  rotation: number;       // 隨機旋轉角度 (-8 ~ 8)
  note: string;           // 感謝短句
  date: string;           // YYYY-MM-DD
  createdAt: string;      // ISO timestamp
}

export interface CoopStamp {
  id: string;
  addedBy: RoleId;
  stampIcon: StampIconId;
  stampColor?: string;
  stampLabel?: string;
  rotation: number;
  note: string;
  date: string;
}

export interface CoopCard {
  id: string;
  title: string;
  targetReward: string;
  totalSlots: number;    // 如 5, 8, 10
  accentColor: string;
  stamps: CoopStamp[];
  completedAt?: string;
}

export interface RewardItem {
  id: string;
  providerRole: RoleId;  // 由誰提供此獎勵
  title: string;
  description: string;
  cost: number;
  active: boolean;
}

export interface Voucher {
  id: string;
  code: string;          // 票券編號，如 NO-2026-001 / MS-2026-001 / CD-2026-001
  rewardTitle: string;
  providerRole: RoleId;  // 負責履約與核銷的人
  holderRole: RoleId;    // 持有票券的人
  cost: number;
  source?: 'menu' | 'milestone' | 'card_reward';
  status: 'active' | 'pending_redeem' | 'used';
  createdAt: string;
  usedAt?: string;
}

export type MilestoneType = 'anniversary' | 'completed_cards';

export interface Milestone {
  id: string;
  type: MilestoneType;
  title: string;             // 如：交往滿一週年、集滿 3 張集點卡
  targetDate?: string;       // YYYY-MM-DD（紀念日型）
  targetCount?: number;      // 目標張數（集卡成就型）
  rewardTitle: string;       // 專屬兌換項目名稱
  rewardDescription: string; // 專屬兌換說明
  claimedAt?: string;        // 已領取時間
  voucherCode?: string;      // 已開立的專屬票券編號
  createdAt: string;
}

export type ReceiptCategory =
  | 'personal_stamp'
  | 'coop_stamp'
  | 'redeem'
  | 'voucher_used'
  | 'milestone_claim';

export interface ReceiptEvent {
  id: string;
  category: ReceiptCategory;
  actorRole: RoleId;
  targetRole?: RoleId;
  title: string;
  detail: string;
  pointsDelta?: number;
  createdAt: string;
}

export interface AppState {
  cafeName: string;
  coupleStartDate?: string; // YYYY-MM-DD，兩人紀念日起始日
  profiles: Record<RoleId, Profile>;
  personalCards: PersonalCard[];
  personalStamps: PersonalStamp[];
  coopCards: CoopCard[];
  milestones: Milestone[];
  rewards: RewardItem[];
  vouchers: Voucher[];
  receipts: ReceiptEvent[];
  voucherSequence: number;
}
