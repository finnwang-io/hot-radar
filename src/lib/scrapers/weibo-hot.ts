import { WeiboHotItem } from '@/lib/types';

const WEIBO_API = 'https://weibo.com/ajax/statuses/hot_band';

export async function fetchWeiboHot(): Promise<WeiboHotItem[]> {
  const res = await fetch(WEIBO_API, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Referer': 'https://weibo.com/',
      'Accept': 'application/json',
      'Accept-Language': 'zh-CN,zh;q=0.9',
    },
    next: { revalidate: 300 }, // cache 5 minutes
  });

  if (!res.ok) {
    throw new Error(`Weibo API failed: ${res.status}`);
  }

  const data = await res.json();
  if (!data.ok || !data.data?.band_list) {
    throw new Error('Weibo API returned invalid data');
  }

  return data.data.band_list.map((item: any) => ({
    word: item.word,
    num: item.num,
    category: item.category || '',
    realpos: item.realpos,
    onboard_time: item.onboard_time,
  }));
}
