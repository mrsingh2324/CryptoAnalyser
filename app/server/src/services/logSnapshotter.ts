import fs from 'fs';
import path from 'path';
import { appState } from '@state/appState';
import { env } from '@config/env';
import { logger } from '@config/logger';
import { minutesToMs, nowIso } from '@utils/time';

export class LogSnapshotter {
  private timer?: NodeJS.Timeout;
  private readonly intervalMs: number;
  private readonly dir: string;

  constructor() {
    this.intervalMs = minutesToMs(env.snapshotIntervalMinutes);
    this.dir = env.logSnapshotDir;
    if (!fs.existsSync(this.dir)) {
      fs.mkdirSync(this.dir, { recursive: true });
    }
  }

  start() {
    this.stop();
    logger.info('[LogSnapshotter] starting with interval %d ms', this.intervalMs);
    this.timer = setInterval(() => this.snapshot().catch(this.handleError), this.intervalMs);
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  private async snapshot() {
    const payload = appState.getPayload();
    const filename = path.join(this.dir, `snapshot-${Date.now()}.json`);
    await fs.promises.writeFile(filename, JSON.stringify(payload, null, 2), 'utf-8');
    logger.debug('[LogSnapshotter] wrote snapshot %s', filename);
  }

  private handleError(error: unknown) {
    logger.error('[LogSnapshotter] failed to write snapshot: %s', (error as Error).message, { error });
  }
}
