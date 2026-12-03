import React from 'react';
import {
  BookHeart,
  CalendarHeart,
  ReceiptText,
  Stamp,
  Ticket,
  type LucideIcon,
} from 'lucide-react';

export type TabId = 'stamps' | 'coop' | 'milestones' | 'rewards' | 'receipts';

interface LeftIndexTabsProps {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
  pendingVoucherCount?: number;
  claimableMilestoneCount?: number;
}

const TABS: {
  id: TabId;
  label: string;
  Icon: LucideIcon;
}[] = [
  { id: 'stamps', label: '集點卡', Icon: Stamp },
  { id: 'coop', label: '共同冊', Icon: BookHeart },
  { id: 'milestones', label: '里程碑', Icon: CalendarHeart },
  { id: 'rewards', label: '兌換單', Icon: Ticket },
  { id: 'receipts', label: '收據本', Icon: ReceiptText },
];

export const LeftIndexTabs: React.FC<LeftIndexTabsProps> = ({
  activeTab,
  onSelect,
  pendingVoucherCount = 0,
  claimableMilestoneCount = 0,
}) => {
  return (
    <nav
      aria-label="主功能頁籤"
      className="flex flex-col items-end pt-14 gap-2 w-[44px] shrink-0 select-none"
    >
      {TABS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        const showRewardBadge = id === 'rewards' && pendingVoucherCount > 0;
        const showMilestoneBadge = id === 'milestones' && claimableMilestoneCount > 0;

        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            aria-current={isActive ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-1.5 py-3.5 rounded-l-[10px] cursor-pointer focus:outline-none ${
              isActive ? 'index-tab-active' : 'index-tab-inactive'
            }`}
          >
            <Icon
              size={15}
              strokeWidth={isActive ? 2 : 1.6}
              className={
                isActive
                  ? id === 'milestones'
                    ? 'text-[var(--accent-gold)]'
                    : 'text-[var(--accent-terracotta)]'
                  : 'text-[var(--ink-secondary)]'
              }
            />
            <span
              className={`vertical-rl text-[12px] leading-none ${
                isActive ? 'font-serif-tc font-semibold' : 'font-medium'
              }`}
            >
              {label}
            </span>

            {showRewardBadge && (
              <span
                title={`有 ${pendingVoucherCount} 張待核銷票券`}
                className="absolute top-2 right-1.5 w-2 h-2 rounded-full bg-[var(--accent-terracotta)] ring-2 ring-[var(--bg-paper)]"
              />
            )}

            {showMilestoneBadge && (
              <span
                title={`有 ${claimableMilestoneCount} 項里程碑專屬兌換可領取`}
                className="absolute top-2 right-1.5 w-2 h-2 rounded-full bg-[var(--accent-gold)] ring-2 ring-[var(--bg-paper)]"
              />
            )}
          </button>
        );
      })}
    </nav>
  );
};
