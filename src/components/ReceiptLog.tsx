import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { Profile, ReceiptCategory, ReceiptEvent, RoleId } from '../types';

interface ReceiptLogProps {
  cafeName: string;
  profiles: Record<RoleId, Profile>;
  receipts: ReceiptEvent[];
  onResetDemo: () => Promise<void>;
}

type FilterKey = 'all' | 'personal' | 'coop' | 'redeem';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'personal', label: '互給點數' },
  { key: 'coop', label: '共同回憶' },
  { key: 'redeem', label: '兌換紀錄' },
];

function matchesFilter(category: ReceiptCategory, filter: FilterKey): boolean {
  if (filter === 'all') return true;
  if (filter === 'personal') return category === 'personal_stamp';
  if (filter === 'coop') return category === 'coop_stamp';
  if (filter === 'redeem') {
    return (
      category === 'redeem' ||
      category === 'voucher_used' ||
      category === 'milestone_claim'
    );
  }
  return true;
}

function formatReceiptTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${y}/${m}/${day} ${hh}:${mm}`;
}

export const ReceiptLog: React.FC<ReceiptLogProps> = ({
  cafeName,
  profiles,
  receipts,
  onResetDemo,
}) => {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [confirmReset, setConfirmReset] = useState(false);

  const filteredReceipts = useMemo(
    () => receipts.filter((r) => matchesFilter(r.category, filter)),
    [receipts, filter]
  );

  return (
    <div className="space-y-4">
      {/* Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
                  : 'bg-[var(--bg-desk)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Thermal Paper Receipt */}
      <div className="drop-shadow-[0_4px_12px_rgba(58,43,33,0.1)]">
        <div className="receipt-serrated-top" />
        <div className="receipt-paper px-5 py-4 text-[var(--ink-primary)]">
          {/* Receipt Header */}
          <div className="text-center pb-3.5 border-b border-dashed border-[var(--ink-secondary)]/35">
            <p className="font-serif-tc text-[16px] font-bold tracking-wide">
              {cafeName}
            </p>
            <p className="font-mono-num text-[10px] tracking-[0.18em] text-[var(--ink-secondary)] mt-0.5">
              MEMORIES &amp; POINTS RECEIPT
            </p>
            <div className="mt-2.5 flex items-center justify-center gap-4 font-mono-num text-[11px] text-[var(--ink-secondary)]">
              <span>
                {profiles.A.name}: <strong className="text-[var(--ink-primary)]">{profiles.A.points}pt</strong>
              </span>
              <span>·</span>
              <span>
                {profiles.B.name}: <strong className="text-[var(--ink-primary)]">{profiles.B.points}pt</strong>
              </span>
            </div>
          </div>

          {/* Receipt Line Items */}
          {filteredReceipts.length === 0 ? (
            <p className="font-mono-num text-center text-[12px] text-[var(--ink-secondary)] py-8">
              --- 尚無符合條件的紀錄 ---
            </p>
          ) : (
            <ul className="divide-y divide-dashed divide-[var(--ink-secondary)]/25">
              {filteredReceipts.map((item) => (
                <li key={item.id} className="py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-[var(--ink-primary)] leading-snug">
                        {item.title}
                      </p>
                      <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                    {typeof item.pointsDelta === 'number' && (
                      <span
                        className={`font-mono-num text-[12px] font-semibold shrink-0 ${
                          item.pointsDelta > 0
                            ? 'text-[var(--accent-sage)]'
                            : 'text-[var(--accent-terracotta)]'
                        }`}
                      >
                        {item.pointsDelta > 0
                          ? `+${item.pointsDelta}`
                          : item.pointsDelta}{' '}
                        PT
                      </span>
                    )}
                  </div>
                  <p className="font-mono-num text-[10px] text-[var(--ink-secondary)]/85 mt-1">
                    {formatReceiptTime(item.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {/* Receipt Footer */}
          <div className="mt-2 pt-3.5 border-t border-dashed border-[var(--ink-secondary)]/35 text-center space-y-1">
            <p className="font-mono-num text-[10px] tracking-[0.14em] text-[var(--ink-secondary)]">
              TOTAL ENTRIES: {String(filteredReceipts.length).padStart(3, '0')}
            </p>
            <p className="font-serif-tc text-[11px] text-[var(--ink-secondary)]">
              謝謝你把日常小事，都存成值得收藏的紀念
            </p>
          </div>
        </div>
        <div className="receipt-serrated-bottom" />
      </div>

      {/* Phase 1 Demo Reset Utility */}
      <div className="flex justify-center pt-1">
        {confirmReset ? (
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#FAF6EE] border border-[var(--border-subtle)] px-3 py-1.5 text-[11px]">
            <span className="text-[var(--ink-secondary)]">確定重設回初始範例資料？</span>
            <button
              type="button"
              onClick={async () => {
                await onResetDemo();
                setConfirmReset(false);
              }}
              className="font-medium text-[var(--accent-terracotta)] hover:underline cursor-pointer"
            >
              確定重設
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="text-[var(--ink-secondary)] hover:underline cursor-pointer"
            >
              取消
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <RotateCcw size={12} />
            重設 Phase 1 範例資料
          </button>
        )}
      </div>
    </div>
  );
};
