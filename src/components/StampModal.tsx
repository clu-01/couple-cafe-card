import React, { useState } from 'react';
import { Calendar, X } from 'lucide-react';
import type { StampCategoryId, StampIconId } from '../types';
import { STAMP_CATEGORIES, StampIcon } from './StampIcon';

interface StampModalProps {
  title: string;
  subtitle: string;
  placeholder?: string;
  submitLabel?: string;
  onClose: () => void;
  onConfirm: (payload: {
    stampIcon: StampIconId;
    stampColor: string;
    stampLabel: string;
    note: string;
    date: string;
    rotation: number;
  }) => void;
}

function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const StampModal: React.FC<StampModalProps> = ({
  title,
  subtitle,
  placeholder,
  submitLabel = '蓋下這枚印章',
  onClose,
  onConfirm,
}) => {
  const [activeCategoryId, setActiveCategoryId] =
    useState<StampCategoryId>('thanks');
  const [selectedIcon, setSelectedIcon] = useState<StampIconId>('coffee');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getTodayStr());

  const activeCategory =
    STAMP_CATEGORIES.find((c) => c.id === activeCategoryId) ?? STAMP_CATEGORIES[0];
  const selectedOption =
    activeCategory.options.find((o) => o.id === selectedIcon) ??
    activeCategory.options[0];

  const handleSelectCategory = (catId: StampCategoryId) => {
    setActiveCategoryId(catId);
    const nextCat = STAMP_CATEGORIES.find((c) => c.id === catId);
    if (nextCat && nextCat.options[0]) {
      setSelectedIcon(nextCat.options[0].id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rotation = Math.round((Math.random() * 16 - 8) * 10) / 10;
    onConfirm({
      stampIcon: selectedOption.id,
      stampColor: selectedOption.color,
      stampLabel: selectedOption.categoryLabel,
      note: note.trim() || selectedOption.defaultNote,
      date,
      rotation,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(58,43,33,0.42)] backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-[385px] rounded-2xl cardstock border border-[var(--border-subtle)] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between px-5 pt-5 pb-3 border-b border-dashed border-[var(--border-subtle)]">
          <div>
            <h3 className="font-serif-tc text-[17px] font-semibold text-[var(--ink-primary)]">
              {title}
            </h3>
            <p className="text-[12px] text-[var(--ink-secondary)] mt-0.5">
              {subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉"
            className="p-1 rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Emotion Category Selector */}
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-2">
              選擇印泥類別（決定墨水顏色）
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {STAMP_CATEGORIES.map((cat) => {
                const isSelected = cat.id === activeCategoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`py-2 px-1.5 rounded-xl border text-[12px] font-medium flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      isSelected
                        ? 'shadow-xs'
                        : 'border-[var(--border-subtle)] bg-[#FFFDF8] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                    style={
                      isSelected
                        ? {
                            borderColor: cat.color,
                            backgroundColor: cat.bgTint,
                            color: cat.color,
                          }
                        : undefined
                    }
                  >
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stamp Icon Selector inside active category */}
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
              選擇「{activeCategory.label}」印章圖案
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {activeCategory.options.map((opt) => {
                const isSelected = opt.id === selectedOption.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedIcon(opt.id)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'shadow-xs'
                        : 'border-[var(--border-subtle)] bg-[#FFFDF8] hover:bg-[var(--bg-desk)]/40'
                    }`}
                    style={
                      isSelected
                        ? {
                            borderColor: opt.color,
                            backgroundColor: activeCategory.bgTint,
                            color: opt.color,
                          }
                        : { color: 'var(--ink-secondary)' }
                    }
                  >
                    <div
                      className="stamp-ink w-9 h-9 rounded-full border-[1.7px] flex items-center justify-center shrink-0"
                      style={{ borderColor: opt.color, color: opt.color }}
                    >
                      <StampIcon id={opt.id} size={18} strokeWidth={1.9} />
                    </div>
                    <div className="text-left min-w-0">
                      <p className="text-[12px] font-semibold leading-tight text-[var(--ink-primary)]">
                        {opt.label}
                      </p>
                      <p
                        className="text-[10px] mt-0.5"
                        style={{ color: opt.color }}
                      >
                        {opt.categoryLabel}印泥
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Note input */}
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
              留下一句紙條小語
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={placeholder || selectedOption.defaultNote}
              maxLength={120}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2.5 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/60 focus:outline-none focus:border-[var(--accent-terracotta)] resize-none"
            />
          </div>

          {/* Date input */}
          <div>
            <label className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5">
              <Calendar size={13} />
              日期
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="font-mono-num w-full rounded-xl border border-[var(--border-subtle)] bg-[#FFFDF8] px-3.5 py-2 text-[13px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-desk)] cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-[13px] font-medium text-white shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: selectedOption.color }}
            >
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
