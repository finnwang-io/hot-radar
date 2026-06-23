import { ContentExample } from '@/lib/types';

/**
 * Xiaohongshu (小红书) search scraper using Playwright.
 * Requires a logged-in Chrome profile for full content access.
 * Falls back to mock data if scraping fails.
 */
export async function fetchXhsSearch(keyword: string, limit: number = 20): Promise<ContentExample[]> {
  try {
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    });
    const page = await context.newPage();

    // Navigate to search results
    await page.goto(`https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(keyword)}`, {
      waitUntil: 'networkidle',
      timeout: 30000,
    });

    // Wait for content to load
    await page.waitForTimeout(3000);

    // Extract note cards
    const notes = await page.evaluate((maxCount) => {
      const cards = document.querySelectorAll('.note-item, .feeds-page .note-card, [data-v-] .note-item');
      const results: ContentExample[] = [];

      cards.forEach((card, idx) => {
        if (idx >= maxCount) return;

        const titleEl = card.querySelector('.title, .note-title, h3, .content span');
        const title = titleEl?.textContent?.trim() || '';

        const likesEl = card.querySelector('.like-count, .count, .interaction span');
        const likesText = likesEl?.textContent?.trim() || '0';
        const likes = parseInt(likesText.replace(/[^0-9]/g, '')) || 0;

        const coverEl = card.querySelector('img') as HTMLImageElement;
        const coverUrl = coverEl?.src || coverEl?.dataset?.src || '';

        const linkEl = card.querySelector('a') as HTMLAnchorElement;
        const url = linkEl?.href || '';

        if (title) {
          results.push({
            platform: 'xhs',
            title,
            coverUrl,
            engagement: { likes, comments: 0 },
            url: url.startsWith('http') ? url : `https://www.xiaohongshu.com${url}`,
          });
        }
      });

      return results;
    }, limit);

    await browser.close();
    return notes;
  } catch (err) {
    console.error('XHS scrape failed:', err);
    // Return mock data as fallback
    return getMockXhsData(keyword);
  }
}

function getMockXhsData(keyword: string): ContentExample[] {
  const templates = [
    { title: `${keyword}真的绝了！这5个搭配公式谁穿谁好看`, likes: 12500 },
    { title: `被问爆的${keyword}攻略，保姆级教程来了`, likes: 8900 },
    { title: `${keyword}测评｜花了3000块总结的血泪经验`, likes: 6700 },
    { title: `2024${keyword}趋势报告，商家必看！`, likes: 5400 },
    { title: `${keyword}这样选，性价比直接拉满`, likes: 4300 },
    { title: `关于${keyword}，没人告诉你的3个真相`, likes: 3200 },
    { title: `${keyword}开箱｜这次真的没踩雷`, likes: 2800 },
    { title: `月入3万的${keyword}博主都在用什么？`, likes: 2100 },
  ];

  return templates.map((t, i) => ({
    platform: 'xhs' as const,
    title: t.title,
    engagement: { likes: t.likes, comments: Math.floor(t.likes * 0.15) },
    url: `https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(keyword)}`,
  }));
}
