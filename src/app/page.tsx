'use client';

import { useState, useEffect, useCallback } from 'react';
import { HotspotItem } from '@/lib/types';
import HotspotCard from '@/components/hotspot-card';
import CategoryFilter from '@/components/category-filter';

const mockHotspots: HotspotItem[] = [
  {
    id: '1',
    keyword: '618大促',
    sources: [{ platform: 'weibo', heat: 5200000, trend: 85 }],
    overallTrend: 'rising',
    trendEmoji: '📈',
    relatedCategories: ['数码', '美妆', '零食'],
    relevanceScore: 0.95,
    insight: {
      summary: '年中大促是电商全年最重要的节点之一，全品类商家都应提前备货和布局营销。',
      topContent: [
        { platform: 'xhs', title: '618攻略｜这10个数码产品最值得买', engagement: { likes: 45000, comments: 1200 }, url: '#' },
        { platform: 'xhs', title: '618美妆清单，省钱到极致', engagement: { likes: 32000, comments: 890 }, url: '#' },
      ],
      patterns: ['提前做攻略清单', '强调比价和省钱', '限时限量制造紧迫感'],
      actionSuggestion: '提前2周开始预热，设置阶梯满减，在详情页突出"618专属价"。',
    },
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    keyword: '防晒',
    sources: [{ platform: 'weibo', heat: 2100000, trend: 120 }],
    overallTrend: 'exploding',
    trendEmoji: '📈📈',
    relatedCategories: ['美妆', '女装'],
    relevanceScore: 0.92,
    insight: {
      summary: '夏季防晒需求爆发，美妆和服饰类商家可借势推出防晒组合套装。',
      topContent: [
        { platform: 'xhs', title: '2024防晒测评｜12款热门防晒霜实测', engagement: { likes: 28000, comments: 1500 }, url: '#' },
      ],
      patterns: ['成分党科普', '真人实测对比', '场景化穿搭推荐'],
      actionSuggestion: '推出"防晒+底妆"组合，强调轻薄不搓泥的卖点。',
    },
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    keyword: '暑假旅行穿搭',
    sources: [{ platform: 'weibo', heat: 890000, trend: 65 }],
    overallTrend: 'rising',
    trendEmoji: '📈',
    relatedCategories: ['女装', '运动户外'],
    relevanceScore: 0.78,
    insight: {
      summary: '暑期旅游旺季带动穿搭需求，轻便、出片、多场景适配是核心卖点。',
      topContent: [
        { platform: 'xhs', title: '暑假旅行穿搭｜一周不重样', engagement: { likes: 19000, comments: 670 }, url: '#' },
      ],
      patterns: ['多套搭配方案', '强调拍照出片', '轻便收纳'],
      actionSuggestion: '按目的地场景分类（海边/城市/山野），做搭配套装推荐。',
    },
    updatedAt: new Date().toISOString(),
  },
  {
    id: '4',
    keyword: '多巴胺穿搭',
    sources: [{ platform: 'weibo', heat: 1500000, trend: -5 }],
    overallTrend: 'stable',
    trendEmoji: '→',
    relatedCategories: ['女装'],
    relevanceScore: 0.65,
    insight: {
      summary: '多巴胺穿搭热度趋于平稳，可作为店铺常青款持续运营。',
      topContent: [
        { platform: 'xhs', title: '多巴胺穿搭｜把快乐穿在身上', engagement: { likes: 56000, comments: 2100 }, url: '#' },
      ],
      patterns: ['色彩心理学', '情绪价值', '日常可穿'],
      actionSuggestion: '在店铺设置"多巴胺专区"，用色彩分类提升浏览体验。',
    },
    updatedAt: new Date().toISOString(),
  },
  {
    id: '5',
    keyword: 'AI手机',
    sources: [{ platform: 'weibo', heat: 1800000, trend: 45 }],
    overallTrend: 'rising',
    trendEmoji: '📈',
    relatedCategories: ['数码'],
    relevanceScore: 0.88,
    insight: {
      summary: 'AI功能成为手机新卖点，数码配件商家可围绕AI场景做内容。',
      topContent: [
        { platform: 'xhs', title: 'AI手机拍照真的有那么神？实测', engagement: { likes: 22000, comments: 980 }, url: '#' },
      ],
      patterns: ['功能实测', '对比传统方案', '效率提升场景'],
      actionSuggestion: '手机壳/配件可强调"适配AI功能"，如散热、支架等。',
    },
    updatedAt: new Date().toISOString(),
  },
  {
    id: '6',
    keyword: '零食大礼包',
    sources: [{ platform: 'weibo', heat: 670000, trend: 30 }],
    overallTrend: 'mild',
    trendEmoji: '📈',
    relatedCategories: ['零食'],
    relevanceScore: 0.82,
    insight: {
      summary: '礼盒装零食需求上升，适合送礼和囤货场景，强调性价比和仪式感。',
      topContent: [
        { platform: 'xhs', title: '零食大礼包开箱｜这箱值不值？', engagement: { likes: 15000, comments: 540 }, url: '#' },
      ],
      patterns: ['开箱仪式感', '性价比计算', '送礼场景'],
      actionSuggestion: '设计节日限定礼盒，在详情页增加"送礼推荐"标签。',
    },
    updatedAt: new Date().toISOString(),
  },
];

export default function Home() {
  const [hotspots, setHotspots] = useState<HotspotItem[]>(mockHotspots);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [error, setError] = useState('');

  const fetchHotspots = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/hotspots');
      if (!res.ok) throw new Error('API failed');
      const data = await res.json();
      if (data.hotspots?.length > 0) {
        setHotspots(data.hotspots);
      }
    } catch (err) {
      console.error('Fetch hotspots failed:', err);
      setError('实时数据获取失败，显示演示数据');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHotspots();
  }, [fetchHotspots]);

  const handleViewInsight = useCallback(async (keyword: string) => {
    const hotspot = hotspots.find(h => h.keyword === keyword);
    if (!hotspot || hotspot.insight?.patterns.length) return;

    try {
      const res = await fetch(`/api/insights?keyword=${encodeURIComponent(keyword)}`);
      if (!res.ok) throw new Error('Insight API failed');
      const data = await res.json();
      if (data.insight) {
        setHotspots(prev => prev.map(h =>
          h.keyword === keyword ? { ...h, insight: data.insight } : h
        ));
      }
    } catch (err) {
      console.error('Fetch insight failed:', err);
    }
  }, [hotspots]);

  const filtered = selectedCategory === '全部'
    ? hotspots
    : hotspots.filter(h => h.relatedCategories.includes(selectedCategory));

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <header className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">🔥</span>
            <h1 className="text-2xl font-bold text-zinc-100">热点雷达</h1>
          </div>
          <p className="text-sm text-zinc-500">
            每日监控全网热点，智能匹配你的电商品类
          </p>
        </header>

        <div className="mb-6">
          <CategoryFilter selected={selectedCategory} onChange={setSelectedCategory} />
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm">
            {error}
          </div>
        )}

        {loading && hotspots.length === 0 ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 animate-pulse">
                <div className="h-5 bg-zinc-800 rounded w-1/3 mb-3" />
                <div className="h-4 bg-zinc-800 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(hotspot => (
              <HotspotCard
                key={hotspot.id}
                hotspot={hotspot}
                onViewInsight={handleViewInsight}
              />
            ))}
          </div>
        )}

        <footer className="mt-12 text-center text-xs text-zinc-600">
          数据来自微博热搜 · 每小时更新
        </footer>
      </div>
    </div>
  );
}
