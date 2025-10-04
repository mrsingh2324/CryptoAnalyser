export type TimeframeKey = '1m' | '10m' | '1h' | '1d';

export type Mover = {
  symbol: string;
  price: number;
  percentChange: number;
  volumeQuote: number;
  sentiment?: 'positive' | 'negative' | 'neutral';
  headline?: string;
};

export type MoversByTimeframe = Record<TimeframeKey, { topGainers: Mover[]; topLosers: Mover[] }>;

export type NewsItem = {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  publishedAt: string;
  relatedSymbols: string[];
  sentiment: 'positive' | 'negative' | 'neutral';
};

export type NotificationLogEntry = {
  id: string;
  timestamp: string;
  title: string;
  body: string;
  symbol?: string;
  percentChange?: number;
  type: 'mover' | 'news';
};

export type MoversPayload = {
  timestamp: string;
  movers: MoversByTimeframe;
  news: NewsItem[];
  logs: NotificationLogEntry[];
};
