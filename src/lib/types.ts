export interface HotspotItem {
  id: string;
  keyword: string;
  sources: {
    platform: 'baidu' | 'weibo' | 'douyin' | 'xhs';
    heat: number;
    trend: number;
    url?: string;
  }[];
  overallTrend: 'exploding' | 'rising' | 'mild' | 'stable' | 'falling' | 'emerging';
  trendEmoji: string;
  relatedCategories: string[];
  relevanceScore: number;
  insight?: {
    summary: string;
    topContent: ContentExample[];
    patterns: string[];
    actionSuggestion: string;
  };
  updatedAt: string;
}

export interface ContentExample {
  platform: 'xhs' | 'douyin' | 'weibo';
  title: string;
  coverUrl?: string;
  engagement: {
    likes: number;
    comments: number;
    shares?: number;
  };
  url: string;
}

export interface UserConfig {
  categories: string[];
  keywords?: string[];
}

export interface WeiboHotItem {
  word: string;
  num: number;
  category: string;
  realpos: number;
  onboard_time: number;
}

export const DEFAULT_CATEGORIES = [
  '女装',
  '美妆',
  '零食',
  '数码',
  '母婴',
  '家居',
  '运动户外',
  '宠物',
];

export const TREND_RULES = [
  { min: 100, trend: 'exploding', emoji: '📈📈' },
  { min: 50, trend: 'rising', emoji: '📈' },
  { min: 20, trend: 'mild', emoji: '📈' },
  { min: -10, trend: 'stable', emoji: '→' },
  { min: -Infinity, trend: 'falling', emoji: '📉' },
] as const;

export function getTrendInfo(trendPercent: number, heat: number): { trend: HotspotItem['overallTrend']; emoji: string } {
  if (heat < 100000 && trendPercent > 0) {
    return { trend: 'emerging', emoji: '🌱' };
  }
  for (const rule of TREND_RULES) {
    if (trendPercent >= rule.min) {
      return { trend: rule.trend as HotspotItem['overallTrend'], emoji: rule.emoji };
    }
  }
  return { trend: 'stable', emoji: '→' };
}
