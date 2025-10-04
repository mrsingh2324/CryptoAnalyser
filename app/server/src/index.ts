import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from '@config/env';
import { logger } from '@config/logger';
import { dashboardRouter } from '@routes/dashboard';
import { PriceCache } from '@state/priceCache';
import { BinanceTickerStream } from '@streams/binanceTicker';
import { MoverCalculator } from '@services/moverCalculator';
import { NewsAggregator } from '@services/newsAggregator';
import { NotificationService } from '@services/notificationService';
import { Scheduler } from '@jobs/scheduler';
import { LogSnapshotter } from '@services/logSnapshotter';

const app = express();
app.use(express.json());
app.use(cors());
app.use(helmet());

app.use('/api', dashboardRouter);

const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: '*'
  }
});

const priceCache = new PriceCache();
const binanceStream = new BinanceTickerStream();
const moverCalculator = new MoverCalculator(priceCache);
const newsAggregator = new NewsAggregator();
const notificationService = new NotificationService();
const snapshotter = new LogSnapshotter();

const scheduler = new Scheduler(
  moverCalculator,
  newsAggregator,
  notificationService,
  (event, payload) => {
    io.emit(event, payload);
  }
);

binanceStream.attachCache(priceCache);
binanceStream.on('ticker', () => {});
binanceStream.on('error', (error) => {
  logger.error('[Main] Binance stream error %s', error.message, { error });
});

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

async function bootstrap() {
  server.listen(env.port, () => {
    logger.info('[Main] Server listening on port %d', env.port);
  });

  binanceStream.start();
  scheduler.start();
  snapshotter.start();
  moverCalculator.start();
}

async function shutdown() {
  logger.info('[Main] shutting down');
  snapshotter.stop();
  scheduler.stop();
  binanceStream.stop();
  moverCalculator.stop();
  newsAggregator.stop();
  notificationService.removeAllListeners();
  io.close();
  server.close(() => {
    logger.info('[Main] HTTP server closed');
    process.exit(0);
  });
}

bootstrap().catch((error) => {
  logger.error('[Main] bootstrap failed %s', (error as Error).message, { error });
  process.exit(1);
});
