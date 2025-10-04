import path from 'path';
import { config as loadEnv } from 'dotenv';

const envFile = process.env.NODE_ENV === 'production' ? '.env' : '.env.local';
loadEnv({ path: path.resolve(process.cwd(), envFile) });
loadEnv();

const requireEnv = (key: string, optional = false): string | undefined => {
  const value = process.env[key];
  if (!value && !optional) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT) || 4000,
  binanceWsUrl: process.env.BINANCE_WS_URL ?? 'wss://fstream.binance.com/ws/!ticker@arr',
  binanceApiKey: requireEnv('BINANCE_API_KEY', true),
  binanceApiSecret: requireEnv('BINANCE_API_SECRET', true),
  newsApiKey: requireEnv('NEWS_API_KEY'),
  firebaseServiceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH,
  redisUrl: process.env.REDIS_URL,
  mongoUri: process.env.MONGO_URI,
  logSnapshotDir: process.env.LOG_SNAPSHOT_DIR ?? path.resolve(process.cwd(), 'logs'),
  newsPollMinutes: Number(process.env.NEWS_POLL_MINUTES ?? 3),
  moverVolumeThresholdUsd: Number(process.env.MOVER_VOLUME_THRESHOLD_USD ?? 100_000),
  snapshotIntervalMinutes: Number(process.env.SNAPSHOT_INTERVAL_MINUTES ?? 5)
};

export type Env = typeof env;
