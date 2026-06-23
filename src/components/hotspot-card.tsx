'use client';

import { useState } from 'react';
import { HotspotItem } from '@/lib/types';
import TrendBadge from './trend-badge';

interface HotspotCardProps {
  hotspot: HotspotItem;
  onViewInsight: (keyword: string) => void;
}

const platformColors: Record<string, string> = {
  weibo: 'bg-red-500/20 text-red-400',
  baidu: 'bg-blue-500/20 text-blue-400',
  douyin: 'bg-pink-500/20 text-pink-400',
  xhs: 'bg-rose-500/20 text-rose-400',
};

const platformLabels: Record<string, string> = {
  weibo: '微博',
  baidu: '百度',
  douyin: '抖音',
  xhs: '小红书',
};

export default function HotspotCard({ hotspot, onViewInsight }: HotspotCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-lg font-semibold text-zinc-100">{hotspot.keyword}</h3>
            <TrendBadge trend={hotspot.overallTrend} emoji={hotspot.trendEmoji} />
          </div>

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {hotspot.sources.map((s) => (
              <span
                key={s.platform}
                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${platformColors[s.platform] || 'bg-zinc-500/20 text-zinc-400'}`}
              >
                {platformLabels[s.platform] || s.platform}
                {s.heat > 0 && ` · ${formatHeat(s.heat)}`}
              </span>
            ))}
          </div>

          {hotspot.relatedCategories.length > 0 && (
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              {hotspot.relatedCategories.map((cat) => (
                <span
                  key={cat}
                  className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400 text-xs"
                >
                  {cat}
                </span>
              ))}
            </div>
          )}

          {hotspot.insight?.summary && (
            <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
              {hotspot.insight.summary}
            </p>
          )}
        </div>

        <button
          onClick={() => {
            if (!expanded) onViewInsight(hotspot.keyword);
            setExpanded(!expanded);
          }}
          className="shrink-0 text-sm text-zinc-400 hover:text-zinc-200 transition-colors flex items-center gap-1"
        >
          {expanded ? '收起' : '查看洞察 →'}
        </button>
      </div>

      {expanded && hotspot.insight && (
        <div className="mt-4 pt-4 border-t border-zinc-800">
          {hotspot.insight.patterns.length > 0 && (
            <div className="mb-3">
              <h4 className="text-sm font-medium text-zinc-300 mb-2">爆款套路</h4>
              <ul className="space-y-1">
                {hotspot.insight.patterns.map((p, i) => (
                  <li key={i} className="text-sm text-zinc-400 flex items-start gap-2">
                    <span className="text-zinc-600 shrink-0">{i + 1}.</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {hotspot.insight.actionSuggestion && (
            <div className="mb-3">
              <h4 className="text-sm font-medium text-zinc-300 mb-2">行动建议</h4>
              <p className="text-sm text-zinc-400">{hotspot.insight.actionSuggestion}</p>
            </div>
          )}

          {hotspot.insight.topContent.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-zinc-300 mb-2">参考案例</h4>
              <div className="grid gap-2">
                {hotspot.insight.topContent.map((content, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-2 rounded-lg bg-zinc-800/50"
                  >
                    {content.coverUrl && (
                      <img
                        src={content.coverUrl}
                        alt=""
                        className="w-12 h-12 rounded object-cover shrink-0"
                        loading="lazy"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm text-zinc-300 truncate">{content.title}</p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {content.platform === 'xhs' && '小红书'}
                        {content.platform === 'douyin' && '抖音'}
                        {content.platform === 'weibo' && '微博'}
                        {' · '}
                        {formatHeat(content.engagement.likes)} 赞
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function formatHeat(num: number): string {
  if (num >= 10000) return `${(num / 10000).toFixed(1)}w`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toString();
}
