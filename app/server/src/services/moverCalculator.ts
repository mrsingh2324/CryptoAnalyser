import { EventEmitter } from 'events';
import { PriceCache, PercentChangeResult } from '@state/priceCache';
import { env } from '@config/env';
import { logger } from '@config/logger';
import { MoverEntry, MoversByTimeframe, TimeframeKey } from '../types/index';
import { MINUTE_MS } from '@utils/time';

export interface MoverCalculatorEvents {
  movers: (payload: { movers: MoversByTimeframe; computedAt: Date }) => void;
}

const TOP_N = 5;
const TIMEFRAMES: Record<TimeframeKey, number> = {
  '1m': MINUTE_MS,
  '10m': MINUTE_MS * 10,
  '1h': MINUTE_MS * 60,
  '1d': MINUTE_MS * 60 * 24
};

export class MoverCalculator extends EventEmitter {
  private timer?: NodeJS.Timeout;

  constructor(private readonly cache: PriceCache, private readonly intervalMs = MINUTE_MS) {
    super();
  }

  start() {
    this.stop();
    logger.info('[MoverCalculator] starting with interval %d ms', this.intervalMs);
    this.timer = setInterval(() => this.compute(), this.intervalMs);
    // Run immediately on start
    void this.compute();
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  private async compute() {
    try {
      const windows = Object.values(TIMEFRAMES);
      const changesByWindow = this.cache.getPercentChangesForWindows(windows);
      const movers: MoversByTimeframe = {
        '1m': { topGainers: [], topLosers: [] },
        '10m': { topGainers: [], topLosers: [] },
        '1h': { topGainers: [], topLosers: [] },
        '1d': { topGainers: [], topLosers: [] }
      };

      (Object.entries(TIMEFRAMES) as [TimeframeKey, number][]).forEach(([key, window]) => {
        const entries = changesByWindow[window] ?? [];
        const filtered = this.applyVolumeFilter(entries);
        if (!filtered.length) return;

        const gainers = filtered
          .filter((entry) => entry.percentChange >= 0)
          .sort((a, b) => b.percentChange - a.percentChange)
          .slice(0, TOP_N)
          .map(this.mapToMover);

        const losers = filtered
          .filter((entry) => entry.percentChange < 0)
          .sort((a, b) => a.percentChange - b.percentChange)
          .slice(0, TOP_N)
          .map(this.mapToMover);

        movers[key] = { topGainers: gainers, topLosers: losers };
      });

      const payload = {
        movers,
        computedAt: new Date()
      };

      this.emit('movers', payload);
      logger.debug('[MoverCalculator] computed movers per timeframe: %O', {
        '1m': movers['1m'].topGainers.map((m) => ({ symbol: m.symbol, change: m.percentChange })),
        '10m': movers['10m'].topGainers.map((m) => ({ symbol: m.symbol, change: m.percentChange })),
        '1h': movers['1h'].topGainers.map((m) => ({ symbol: m.symbol, change: m.percentChange })),
        '1d': movers['1d'].topGainers.map((m) => ({ symbol: m.symbol, change: m.percentChange }))
      });
    } catch (error) {
      logger.error('[MoverCalculator] compute failed: %s', (error as Error).message, { error });
    }
  }

  private applyVolumeFilter(entries: PercentChangeResult[]) {
    const threshold = env.moverVolumeThresholdUsd;
    return entries.filter((entry) => {
      if (entry.volumeQuote == null) return false;
      return entry.volumeQuote >= threshold;
    });
  }

  private mapToMover = (entry: PercentChangeResult): MoverEntry => ({
    symbol: entry.symbol,
    price: entry.price,
    percentChange: Number(entry.percentChange.toFixed(2)),
    volumeQuote: entry.volumeQuote ?? 0
  });
}
