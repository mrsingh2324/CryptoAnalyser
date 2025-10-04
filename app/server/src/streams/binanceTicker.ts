import WebSocket from 'ws';
import { EventEmitter } from 'events';
import { env } from '@config/env';
import { logger } from '@config/logger';
import { TickerUpdate, PriceCache } from '@state/priceCache';

const HEARTBEAT_INTERVAL_MS = 45_000;
const MAX_RECONNECT_DELAY_MS = 30_000;

export interface BinanceStreamEvents {
  ticker: (update: TickerUpdate) => void;
  connected: () => void;
  disconnected: (code: number, reason?: string) => void;
  error: (error: Error) => void;
}

type BinanceTickerPayload = {
  s: string; // symbol
  c: string; // last price
  P?: string; // percent change 24h
  q?: string; // quote volume 24h
  E?: number; // event time
};

export class BinanceTickerStream extends EventEmitter {
  private ws?: WebSocket;
  private reconnectAttempts = 0;
  private heartbeatTimer?: NodeJS.Timeout;
  private cache?: PriceCache;

  constructor(private readonly streamUrl: string = env.binanceWsUrl) {
    super();
  }

  attachCache(cache: PriceCache) {
    this.cache = cache;
    this.on('ticker', (update) => this.cache?.upsert(update));
  }

  start() {
    this.connect();
  }

  stop() {
    this.clearHeartbeat();
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.close(1000, 'client closing');
    }
    this.ws = undefined;
  }

  private connect() {
    logger.info('[BinanceTickerStream] connecting to %s', this.streamUrl);
    this.ws = new WebSocket(this.streamUrl);

    this.ws.on('open', () => {
      logger.info('[BinanceTickerStream] connected');
      this.reconnectAttempts = 0;
      this.emit('connected');
      this.startHeartbeat();
    });

    this.ws.on('message', (data) => this.handleMessage(data));

    this.ws.on('error', (err) => {
      logger.error('[BinanceTickerStream] error %s', err.message, { err });
      this.emit('error', err);
    });

    this.ws.on('close', (code, reasonBuffer) => {
      const reason = reasonBuffer?.toString();
      logger.warn('[BinanceTickerStream] disconnected %s %s', code, reason ?? '');
      this.clearHeartbeat();
      this.emit('disconnected', code, reason);
      this.scheduleReconnect();
    });
  }

  private startHeartbeat() {
    this.clearHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
      try {
        this.ws.ping();
      } catch (err) {
        logger.warn('[BinanceTickerStream] heartbeat ping failed: %s', (err as Error).message);
      }
    }, HEARTBEAT_INTERVAL_MS);
  }

  private clearHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = undefined;
    }
  }

  private scheduleReconnect() {
    this.reconnectAttempts += 1;
    const delay = Math.min(2 ** this.reconnectAttempts * 1000, MAX_RECONNECT_DELAY_MS);
    logger.info('[BinanceTickerStream] reconnecting in %d ms (attempt %d)', delay, this.reconnectAttempts);
    setTimeout(() => this.connect(), delay);
  }

  private handleMessage(data: WebSocket.RawData) {
    try {
      const payload = JSON.parse(data.toString());
      if (Array.isArray(payload)) {
        payload.forEach((ticker) => this.processTicker(ticker));
      } else {
        this.processTicker(payload);
      }
    } catch (err) {
      logger.error('[BinanceTickerStream] failed to parse message: %s', (err as Error).message);
    }
  }

  private processTicker(raw: BinanceTickerPayload) {
    if (!raw || !raw.s || !raw.c) return;

    const update: TickerUpdate = {
      symbol: raw.s,
      price: Number(raw.c),
      percentChange24h: raw.P ? Number(raw.P) : undefined,
      quoteVolume24h: raw.q ? Number(raw.q) : undefined,
      eventTime: raw.E ?? Date.now()
    };

    if (Number.isNaN(update.price)) return;
    this.emit('ticker', update);
  }
}
