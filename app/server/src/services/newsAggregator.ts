import axios from 'axios';
import { EventEmitter } from 'events';
import { env } from '@config/env';
import { logger } from '@config/logger';
import { NewsItem, Sentiment } from '../types/index';
import { minutesToMs, nowIso } from '@utils/time';

const DEFAULT_LIMIT = 20;

export interface NewsAggregatorEvents {
  news: (items: NewsItem[]) => void;
}

type RawNewsItem = {
  title: string;
  description: string;
  url: string;
  source: { name: string };
  publishedAt: string;
};

const SENTIMENT_KEYWORDS: Record<Sentiment, string[]> = {
  positive: ['surge', 'rally', 'bull', 'gain', 'up', 'upgrade', 'approve', 'support'],
  negative: ['drop', 'plunge', 'bear', 'down', 'hack', 'lawsuit', 'ban', 'fine'],
  neutral: []
};

const identifySentiment = (headline: string, summary: string): Sentiment => {
  const text = `${headline} ${summary}`.toLowerCase();
  if (SENTIMENT_KEYWORDS.positive.some((kw) => text.includes(kw))) return 'positive';
  if (SENTIMENT_KEYWORDS.negative.some((kw) => text.includes(kw))) return 'negative';
  return 'neutral';
};

const extractSymbols = (headline: string): string[] => {
  const matches = headline.match(/[A-Z]{2,10}USDT/g);
  if (!matches) return [];
  return [...new Set(matches)];
};

export class NewsAggregator extends EventEmitter {
  private timer?: NodeJS.Timeout;
  private lastFetch: string | null = null;

  constructor(private readonly pollMinutes = env.newsPollMinutes) {
    super();
  }

  start() {
    this.stop();
    logger.info('[NewsAggregator] starting, cadence %d minutes', this.pollMinutes);
    void this.fetch();
    this.timer = setInterval(() => this.fetch(), minutesToMs(this.pollMinutes));
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  private async fetch() {
    try {
      const params: Record<string, string> = {
        apiKey: env.newsApiKey!,
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: DEFAULT_LIMIT.toString()
      };
      if (this.lastFetch) {
        params.from = this.lastFetch;
      }

      const response = await axios.get('https://newsapi.org/v2/top-headlines', {
        params,
        timeout: 10_000
      });

      const articles: RawNewsItem[] = response.data.articles ?? [];
      if (!articles.length) {
        logger.debug('[NewsAggregator] no articles returned');
        return;
      }

      const news: NewsItem[] = articles.map((article) => ({
        id: article.url,
        title: article.title,
        description: article.description ?? '',
        url: article.url,
        source: article.source?.name ?? 'Unknown',
        publishedAt: article.publishedAt ?? nowIso(),
        relatedSymbols: extractSymbols(article.title ?? ''),
        sentiment: identifySentiment(article.title ?? '', article.description ?? '')
      }));

      this.lastFetch = nowIso();
      this.emit('news', news);
      logger.debug('[NewsAggregator] fetched %d news items', news.length);
    } catch (error) {
      logger.error('[NewsAggregator] fetch failed: %s', (error as Error).message, { error });
    }
  }
}
