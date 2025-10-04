import { DashboardPayload, MoversByTimeframe, NewsItem, NotificationLogEntry } from '../types/index';
import { nowIso } from '@utils/time';

const MAX_LOG_ENTRIES = 1000;
const EMPTY_MOVERS: MoversByTimeframe = {
  '1m': { topGainers: [], topLosers: [] },
  '10m': { topGainers: [], topLosers: [] },
  '1h': { topGainers: [], topLosers: [] },
  '1d': { topGainers: [], topLosers: [] }
};

export class AppState {
  private movers: MoversByTimeframe = { ...EMPTY_MOVERS };
  private newsItems: NewsItem[] = [];
  private logs: NotificationLogEntry[] = [];
  private timestamp: string = nowIso();

  updateMovers(movers: MoversByTimeframe) {
    this.movers = movers;
    this.timestamp = nowIso();
  }

  updateNews(items: NewsItem[]) {
    this.newsItems = items;
  }

  addLog(entry: NotificationLogEntry) {
    this.logs.unshift(entry);
    if (this.logs.length > MAX_LOG_ENTRIES) {
      this.logs.length = MAX_LOG_ENTRIES;
    }
  }

  addLogs(entries: NotificationLogEntry[]) {
    entries.forEach((entry) => this.addLog(entry));
  }

  getPayload(): DashboardPayload {
    return {
      timestamp: this.timestamp,
      movers: this.movers,
      news: this.newsItems,
      logs: this.logs
    };
  }

  getLogs(max = 50) {
    return this.logs.slice(0, max);
  }
}

export const appState = new AppState();
