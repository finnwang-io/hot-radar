-- Supabase schema for Hot Radar

-- Hotspots table: stores daily hot trends from multiple platforms
CREATE TABLE hotspots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword TEXT NOT NULL,
  platform TEXT NOT NULL, -- 'weibo', 'baidu', 'douyin', 'xhs'
  heat BIGINT NOT NULL, -- raw heat value from platform
  trend_percent NUMERIC, -- day-over-day change percentage
  category TEXT, -- platform's own category (e.g., '体育', '娱乐')
  rank INTEGER, -- position on the hot list
  url TEXT,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(keyword, platform, fetched_at)
);

-- Aggregated daily hotspots with LLM analysis
CREATE TABLE hotspot_daily (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword TEXT NOT NULL,
  overall_trend TEXT NOT NULL, -- 'exploding', 'rising', 'mild', 'stable', 'falling', 'emerging'
  trend_emoji TEXT NOT NULL,
  related_categories TEXT[] NOT NULL DEFAULT '{}',
  relevance_score NUMERIC NOT NULL DEFAULT 0,
  insight_summary TEXT,
  insight_patterns TEXT[] DEFAULT '{}',
  insight_action TEXT,
  sources JSONB NOT NULL DEFAULT '[]',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  UNIQUE(keyword, date)
);

-- Content examples for insights (top performing posts)
CREATE TABLE content_examples (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotspot_id UUID REFERENCES hotspot_daily(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  title TEXT NOT NULL,
  cover_url TEXT,
  likes INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  shares INTEGER DEFAULT 0,
  url TEXT,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User configurations
CREATE TABLE user_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL UNIQUE,
  categories TEXT[] NOT NULL DEFAULT '{"女装","美妆","零食","数码"}',
  keywords TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_hotspots_fetched_at ON hotspots(fetched_at DESC);
CREATE INDEX idx_hotspots_keyword ON hotspots(keyword);
CREATE INDEX idx_hotspot_daily_date ON hotspot_daily(date DESC);
CREATE INDEX idx_hotspot_daily_relevance ON hotspot_daily(relevance_score DESC);
CREATE INDEX idx_content_examples_hotspot ON content_examples(hotspot_id);
