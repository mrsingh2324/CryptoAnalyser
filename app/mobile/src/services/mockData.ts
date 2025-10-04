import { addMinutes, formatISO } from 'date-fns';
import { MoversPayload, MoversByTimeframe } from '@app-types/index';

const now = new Date();

const baseGainers = [
  {
    symbol: 'BTCUSDT',
    price: 64250,
    percentChange: 2.4,
    volumeQuote: 534000000,
    sentiment: 'positive' as const,
    headline: 'Institutional inflows push Bitcoin higher'
  },
  {
    symbol: 'ETHUSDT',
    price: 3380,
    percentChange: 1.9,
    volumeQuote: 242000000,
    sentiment: 'neutral' as const,
    headline: 'Ethereum upgrade timeline reaffirmed'
  },
  {
    symbol: 'SOLUSDT',
    price: 178.4,
    percentChange: 1.5,
    volumeQuote: 188000000
  }
];

const baseLosers = [
  {
    symbol: 'DOGEUSDT',
    price: 0.168,
    percentChange: -2.9,
    volumeQuote: 94000000,
    sentiment: 'negative' as const,
    headline: 'Memecoin sell-off accelerates'
  },
  {
    symbol: 'XRPUSDT',
    price: 0.59,
    percentChange: -1.7,
    volumeQuote: 78000000
  },
  {
    symbol: 'ADAUSDT',
    price: 0.48,
    percentChange: -1.3,
    volumeQuote: 67000000
  }
];

const scaleMovers = (scale: number) => ({
  topGainers: baseGainers.map((entry) => ({
    ...entry,
    percentChange: Number((entry.percentChange * scale).toFixed(2))
  })),
  topLosers: baseLosers.map((entry) => ({
    ...entry,
    percentChange: Number((entry.percentChange * scale).toFixed(2))
  }))
});

const movers: MoversByTimeframe = {
  '1m': scaleMovers(1),
  '10m': scaleMovers(1.6),
  '1h': scaleMovers(3.2),
  '1d': scaleMovers(5.4)
};

export const mockMoversPayload: MoversPayload = {
  timestamp: formatISO(now),
  movers,
  news: [
    {
      id: 'news-1',
      title: 'Bitcoin breaks above $64K as ETF inflows surge',
      summary: 'Institutional investors continue to allocate capital, driving BTC higher.',
      url: 'https://example.com/news/bitcoin-etf-inflows',
      source: 'CryptoControl',
      publishedAt: formatISO(addMinutes(now, -8)),
      relatedSymbols: ['BTCUSDT'],
      sentiment: 'positive'
    },
    {
      id: 'news-2',
      title: 'Dogecoin tumbles amid broader memecoin correction',
      summary: 'Traders rotate out of high-risk assets as volatility spikes.',
      url: 'https://example.com/news/dogecoin-correction',
      source: 'NewsAPI',
      publishedAt: formatISO(addMinutes(now, -4)),
      relatedSymbols: ['DOGEUSDT'],
      sentiment: 'negative'
    }
  ],
  logs: [
    {
      id: 'log-1',
      timestamp: formatISO(addMinutes(now, -5)),
      title: 'Top Mover Alert: BTCUSDT',
      body:
        'Price increased by 2.4% in the last minute! Latest news: Institutional inflows push Bitcoin higher',
      symbol: 'BTCUSDT',
      percentChange: 2.4,
      type: 'mover'
    },
    {
      id: 'log-2',
      timestamp: formatISO(addMinutes(now, -3)),
      title: 'High Impact News: DOGEUSDT',
      body: 'Memecoin sell-off accelerates - sentiment negative.',
      symbol: 'DOGEUSDT',
      type: 'news'
    }
  ]
};
