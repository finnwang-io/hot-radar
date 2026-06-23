'use client';

import { HotspotItem } from '@/lib/types';

interface TrendBadgeProps {
  trend: HotspotItem['overallTrend'];
  emoji: string;
}

const trendStyles: Record<string, string> = {
  exploding: 'bg-red-500/20 text-red-400 border-red-500/30',
  rising: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  mild: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  stable: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
  falling: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  emerging: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
};

export default function TrendBadge({ trend, emoji }: TrendBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${trendStyles[trend] || trendStyles.stable}`}
    >
      <span>{emoji}</span>
      <span className="capitalize">{trend}</span>
    </span>
  );
}
