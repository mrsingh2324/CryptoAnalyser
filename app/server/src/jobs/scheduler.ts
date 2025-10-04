import { MoverCalculator } from '@services/moverCalculator';
import { NewsAggregator } from '@services/newsAggregator';
import { NotificationService } from '@services/notificationService';
import { appState } from '@state/appState';
import { logger } from '@config/logger';
import { NewsItem } from '../types/index';

type BroadcastFn = (event: string, payload: unknown) => void;

const sanitizeTopic = (prefix: string, value: string | undefined) => {
  const safeValue = (value ?? 'general').replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase();
  return `${prefix}_${safeValue || 'general'}`;
};

export class Scheduler {
  constructor(
    private readonly moverCalculator: MoverCalculator,
    private readonly newsAggregator: NewsAggregator,
    private readonly notificationService: NotificationService,
    private readonly broadcast: BroadcastFn = () => {}
  ) {}

  start() {
    logger.info('[Scheduler] registering listeners and starting services');

    this.moverCalculator.on('movers', ({ movers, computedAt }) => {
      appState.updateMovers(movers);
      logger.debug('[Scheduler] movers updated at %s', computedAt.toISOString());
      this.broadcast('dashboard:update', appState.getPayload());

      const oneMinute = movers['1m'];
      if (oneMinute.topGainers[0]) {
        const gainer = oneMinute.topGainers[0];
        const topic = sanitizeTopic('mover', gainer.symbol);
        void this.notificationService.send(topic, {
          title: `Top Mover Alert: ${gainer.symbol}`,
          body: `${gainer.symbol} up ${gainer.percentChange}% in the last minute.`,
          data: {
            symbol: gainer.symbol,
            percentChange: gainer.percentChange.toString()
          }
        });
      }

      if (oneMinute.topLosers[0]) {
        const loser = oneMinute.topLosers[0];
        const topic = sanitizeTopic('mover', loser.symbol);
        void this.notificationService.send(topic, {
          title: `Top Mover Alert: ${loser.symbol}`,
          body: `${loser.symbol} down ${Math.abs(loser.percentChange)}% in the last minute.`,
          data: {
            symbol: loser.symbol,
            percentChange: loser.percentChange.toString()
          }
        });
      }
    });

    this.newsAggregator.on('news', (items: NewsItem[]) => {
      appState.updateNews(items);
      this.broadcast('dashboard:update', appState.getPayload());
      items
        .filter((item) => item.relatedSymbols.length)
        .forEach((item: NewsItem) => {
          item.relatedSymbols.forEach((symbol: string) => {
            const topic = sanitizeTopic('news', symbol);
            void this.notificationService.send(topic, {
              title: `News Alert: ${symbol}`,
              body: `${item.title} (${item.sentiment.toUpperCase()})`,
              data: {
                symbol,
                sentiment: item.sentiment
              }
            });
          });
        });
    });

    this.notificationService.on('sent', (log) => appState.addLog(log));
    this.notificationService.on('failed', (error) => {
      logger.error('[Scheduler] notification error: %s', error.message, { error });
    });

    this.moverCalculator.start();
    this.newsAggregator.start();
  }

  stop() {
    this.moverCalculator.stop();
    this.newsAggregator.stop();
  }
}
