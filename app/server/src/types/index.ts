export type Sentiment = 'positive' | 'negative' | 'neutral';

export type TimeframeKey = '1m' | '10m' | '1h' | '1d';

export interface MoverEntry {
  symbol: string;
  price: number;
  percentChange: number;
  volumeQuote: number;
  sentiment?: Sentiment;
  headline?: string;
}

export type MoversByTimeframe = Record<TimeframeKey, { topGainers: MoverEntry[]; topLosers: MoverEntry[] }>;

export interface NewsItem {
  id: string;
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  relatedSymbols: string[];
  sentiment: Sentiment;
}

export interface NotificationLogEntry {
  id: string;
  timestamp: string;
  title: string;
  body: string;
  type: 'mover' | 'news';
  symbol?: string;
  percentChange?: number;
}

export interface DashboardPayload {
  timestamp: string;
  movers: MoversByTimeframe;
  news: NewsItem[];
  logs: NotificationLogEntry[];
}
