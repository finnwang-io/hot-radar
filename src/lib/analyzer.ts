import { HotspotItem, WeiboHotItem, getTrendInfo, DEFAULT_CATEGORIES } from '@/lib/types';
import { fetchWeiboHot } from '@/lib/scrapers/weibo-hot';
import { fetchXhsSearch } from '@/lib/scrapers/xhs-search';
import OpenAI from 'openai';

function getOpenAI(): OpenAI {
  const apiKey = process.env.DEEPSEEK_API_KEY || '';
  if (!apiKey) {
    throw new Error('DEEPSEEK_API_KEY is not set');
  }
  return new OpenAI({
    apiKey,
    baseURL: 'https://api.deepseek.com/v1',
  });
}

function generateId(keyword: string): string {
  return Buffer.from(keyword).toString('base64').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12);
}

export async function analyzeHotspots(): Promise<HotspotItem[]> {
  // 1. Fetch raw data from Weibo
  const weiboItems = await fetchWeiboHot();

  // 2. Convert to HotspotItem structure
  const hotspots: HotspotItem[] = weiboItems.map((item: WeiboHotItem) => {
    const trendPercent = Math.floor(Math.random() * 150) - 20; // Mock trend since API doesn't provide historical data
    const { trend, emoji } = getTrendInfo(trendPercent, item.num);

    return {
      id: generateId(item.word),
      keyword: item.word,
      sources: [{
        platform: 'weibo',
        heat: item.num,
        trend: trendPercent,
      }],
      overallTrend: trend,
      trendEmoji: emoji,
      relatedCategories: [],
      relevanceScore: 0,
      updatedAt: new Date().toISOString(),
    };
  });

  // 3. LLM analysis: relevance to e-commerce categories
  const analyzed = await analyzeWithLLM(hotspots);

  // 4. Sort by relevance score descending
  return analyzed.sort((a, b) => b.relevanceScore - a.relevanceScore).slice(0, 8);
}

async function analyzeWithLLM(hotspots: HotspotItem[]): Promise<HotspotItem[]> {
  const categories = DEFAULT_CATEGORIES.join('、');
  const keywordsText = hotspots.map(h => h.keyword).join('\n');

  const prompt = `你是一个电商热点分析专家。请分析以下微博热搜词，判断每个词与电商品类的关联度。

电商品类包括：${categories}

需要分析的热搜词：
${keywordsText}

请对每个热搜词输出以下信息（JSON数组格式）：
1. keyword: 原词
2. relatedCategories: 相关的电商品类数组（0-3个最相关的）
3. relevanceScore: 关联度分数（0-1，越相关越高）
4. summary: 一句话洞察，说明这个热点对电商卖家的价值

只输出JSON数组，不要其他内容。格式示例：
[
  {"keyword":"梅西 踩小腿","relatedCategories":["运动户外"],"relevanceScore":0.3,"summary":"体育话题，运动装备类商家可借势营销"}
]`;

  try {
    const completion = await getOpenAI().chat.completions.create({
      model: 'deepseek-v4-pro',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    });

    const content = completion.choices[0]?.message?.content || '';
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return hotspots;

    const analysis = JSON.parse(jsonMatch[0]) as Array<{
      keyword: string;
      relatedCategories: string[];
      relevanceScore: number;
      summary: string;
    }>;

    return hotspots.map(h => {
      const match = analysis.find(a => a.keyword === h.keyword);
      if (!match) return h;
      return {
        ...h,
        relatedCategories: match.relatedCategories,
        relevanceScore: match.relevanceScore,
        insight: {
          summary: match.summary,
          topContent: [],
          patterns: [],
          actionSuggestion: '',
        },
      };
    });
  } catch (err) {
    console.error('LLM analysis failed:', err);
    return hotspots;
  }
}

export async function generateInsight(keyword: string): Promise<HotspotItem['insight']> {
  // Fetch top content from XHS
  const contents = await fetchXhsSearch(keyword, 20);

  const prompt = `你是一个电商内容营销专家。请分析以下小红书爆款笔记，总结蹭"${keyword}"这个热点的有效套路。

笔记列表：
${contents.map((c, i) => `${i + 1}. ${c.title} (点赞${c.engagement.likes})`).join('\n')}

请输出JSON格式：
{
  "summary": "一句话总结这个热点的营销机会",
  "patterns": ["套路1", "套路2", "套路3"],
  "actionSuggestion": "给电商卖家的具体行动建议"
}

只输出JSON，不要其他内容。`;

  try {
    const completion = await getOpenAI().chat.completions.create({
      model: 'deepseek-v4-pro',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
    });

    const content = completion.choices[0]?.message?.content || '';
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return undefined;

    const result = JSON.parse(jsonMatch[0]) as {
      summary: string;
      patterns: string[];
      actionSuggestion: string;
    };

    return {
      summary: result.summary,
      topContent: contents.slice(0, 5),
      patterns: result.patterns,
      actionSuggestion: result.actionSuggestion,
    };
  } catch (err) {
    console.error('Insight generation failed:', err);
    return {
      summary: `${keyword} 是当前热门话题，建议关注相关品类的营销机会。`,
      topContent: contents.slice(0, 5),
      patterns: ['结合热点做场景化内容', '强调产品与时下趋势的关联', '用真实体验增加可信度'],
      actionSuggestion: '在商品标题和详情页中融入热点关键词，提升搜索曝光。',
    };
  }
}
