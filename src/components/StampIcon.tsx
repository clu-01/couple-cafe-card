import React from 'react';
import {
  Award,
  CakeSlice,
  Coffee,
  Croissant,
  CupSoda,
  Flower2,
  HandHeart,
  Heart,
  Smile,
  Sparkles,
  Star,
} from 'lucide-react';
import type { StampCategoryId, StampIconId } from '../types';

export interface StampOptionMeta {
  id: StampIconId;
  label: string;
  category: StampCategoryId;
  categoryLabel: string;
  color: string;
  defaultNote: string;
}

export interface StampCategoryMeta {
  id: StampCategoryId;
  label: string;
  color: string;
  bgTint: string;
  options: StampOptionMeta[];
}

export const STAMP_CATEGORIES: StampCategoryMeta[] = [
  {
    id: 'thanks',
    label: '感謝',
    color: '#B36243', // 焦糖磚紅
    bgTint: '#FAF0E8',
    options: [
      {
        id: 'coffee',
        label: '謝謝款待',
        category: 'thanks',
        categoryLabel: '感謝',
        color: '#B36243',
        defaultNote: '謝謝你今天的用心照顧，暖呼呼的 ☕',
      },
      {
        id: 'hand-heart',
        label: '真心感謝',
        category: 'thanks',
        categoryLabel: '感謝',
        color: '#B36243',
        defaultNote: '有你幫忙真的輕鬆好多，謝謝你！',
      },
    ],
  },
  {
    id: 'good_baby',
    label: '好寶寶',
    color: '#BA8E5B', // 焦糖金
    bgTint: '#FAF3E3',
    options: [
      {
        id: 'award',
        label: '好寶寶獎',
        category: 'good_baby',
        categoryLabel: '好寶寶',
        color: '#BA8E5B',
        defaultNote: '今天表現一百分，頒發好寶寶印章！',
      },
      {
        id: 'star',
        label: '超棒滿分',
        category: 'good_baby',
        categoryLabel: '好寶寶',
        color: '#BA8E5B',
        defaultNote: '說到做到超厲害，給你一顆閃亮星星 ⭐',
      },
    ],
  },
  {
    id: 'love',
    label: '愛你',
    color: '#B85D6F', // 乾燥玫瑰紅
    bgTint: '#FBF0F2',
    options: [
      {
        id: 'heart',
        label: '最愛你了',
        category: 'love',
        categoryLabel: '愛你',
        color: '#B85D6F',
        defaultNote: '沒有特別理由，就是今天也特別愛你 ♥',
      },
      {
        id: 'flower',
        label: '送你小花',
        category: 'love',
        categoryLabel: '愛你',
        color: '#B85D6F',
        defaultNote: '送你一朵小花，謝謝你一直陪在我身邊 ✿',
      },
    ],
  },
  {
    id: 'joy',
    label: '小確幸',
    color: '#637462', // 復古鼠尾草綠
    bgTint: '#EEF3EE',
    options: [
      {
        id: 'sparkles',
        label: '生活閃光',
        category: 'joy',
        categoryLabel: '小確幸',
        color: '#637462',
        defaultNote: '跟你在一起的小事都閃閃發亮 ✨',
      },
      {
        id: 'smile',
        label: '今天超開心',
        category: 'joy',
        categoryLabel: '小確幸',
        color: '#637462',
        defaultNote: '今天被你逗得好開心，要把這刻存起來！',
      },
    ],
  },
];

export const ALL_STAMP_OPTIONS: StampOptionMeta[] = STAMP_CATEGORIES.flatMap(
  (c) => c.options
);

interface StampIconProps {
  id: StampIconId;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export const StampIcon: React.FC<StampIconProps> = ({
  id,
  size = 20,
  className = '',
  strokeWidth = 1.75,
}) => {
  switch (id) {
    case 'coffee':
      return <Coffee size={size} className={className} strokeWidth={strokeWidth} />;
    case 'hand-heart':
      return <HandHeart size={size} className={className} strokeWidth={strokeWidth} />;
    case 'award':
      return <Award size={size} className={className} strokeWidth={strokeWidth} />;
    case 'star':
      return <Star size={size} className={className} strokeWidth={strokeWidth} />;
    case 'heart':
      return <Heart size={size} className={className} strokeWidth={strokeWidth} />;
    case 'flower':
      return <Flower2 size={size} className={className} strokeWidth={strokeWidth} />;
    case 'sparkles':
      return <Sparkles size={size} className={className} strokeWidth={strokeWidth} />;
    case 'smile':
      return <Smile size={size} className={className} strokeWidth={strokeWidth} />;
    case 'croissant':
      return <Croissant size={size} className={className} strokeWidth={strokeWidth} />;
    case 'cake':
      return <CakeSlice size={size} className={className} strokeWidth={strokeWidth} />;
    case 'cup-soda':
      return <CupSoda size={size} className={className} strokeWidth={strokeWidth} />;
    default:
      return <Coffee size={size} className={className} strokeWidth={strokeWidth} />;
  }
};
