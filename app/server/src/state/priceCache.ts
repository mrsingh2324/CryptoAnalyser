import { EventEmitter } from 'events';

export type TickerUpdate = {
  symbol: string;
  price: number;
  percentChange24h?: number;
  quoteVolume24h?: number;
  eventTime: number;
};

type HistoryEntry = {
  timestamp: number;
  price: number;
};

type SymbolState = {
  history: HistoryEntry[];
  lastUpdate: TickerUpdate;
};

const MAX_HISTORY_DURATION_MS = 24 * 60 * 60 * 1000; // 24h window to support 1d movers

export interface PercentChangeResult {
  symbol: string;
  price: number;
  percentChange: number;
  volumeQuote?: number;
  lastUpdate: number;
}

export class PriceCache extends EventEmitter {
  private store = new Map<string, SymbolState>();

  constructor() {
    super();
  }

  upsert(update: TickerUpdate) {
    const state = this.store.get(update.symbol) ?? { history: [], lastUpdate: update };
    state.history.push({ timestamp: update.eventTime, price: update.price });
    state.lastUpdate = update;
    this.prune(state.history, update.eventTime);
    this.store.set(update.symbol, state);
    this.emit('ticker', update.symbol, update);
  }

  getPercentChangesForWindows(windows: number[]): Record<number, PercentChangeResult[]> {
    const now = Date.now();
    const result: Record<number, PercentChangeResult[]> = {};
    windows.forEach((window) => {
      result[window] = [];
    });

    for (const [symbol, state] of this.store) {
      for (const window of windows) {
        const change = this.computeChangeForWindow(state.history, window, now);
        if (change === null) continue;
        result[window].push({
          symbol,
          price: state.lastUpdate.price,
          percentChange: change * 100,
          volumeQuote: state.lastUpdate.quoteVolume24h,
          lastUpdate: state.lastUpdate.eventTime
        });
      }
    }

    return result;
  }

  private prune(history: HistoryEntry[], now: number) {
    while (history.length && now - history[0].timestamp > MAX_HISTORY_DURATION_MS) {
      history.shift();
    }
  }

  private computeChangeForWindow(history: HistoryEntry[], windowMs: number, now: number): number | null {
    if (history.length < 2) return null;

    const cutoff = now - windowMs;
    const latest = history[history.length - 1];
    if (latest.timestamp - history[0].timestamp < windowMs / 5) {
      // Not enough history accumulated yet
      return null;
    }

    let earliest = history[0];
    for (const entry of history) {
      if (entry.timestamp >= cutoff) {
        earliest = entry;
        break;
      }
      earliest = entry;
    }

    if (earliest.price === 0) return null;
    const change = (latest.price - earliest.price) / earliest.price;
    return change;
  }
}
