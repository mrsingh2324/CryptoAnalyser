import fs from 'fs';
import admin from 'firebase-admin';
import { v4 as uuid } from 'uuid';
import { EventEmitter } from 'events';
import { env } from '@config/env';
import { logger } from '@config/logger';
import { NotificationLogEntry } from '../types/index';
import { nowIso } from '@utils/time';

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export interface NotificationServiceEvents {
  sent: (log: NotificationLogEntry) => void;
  failed: (error: Error) => void;
}

export class NotificationService extends EventEmitter {
  private cooldownMap = new Map<string, number>();
  private messaging?: admin.messaging.Messaging;
  private initializing = false;

  constructor(private readonly cooldownMs = 60_000) {
    super();
  }

  async send(topic: string, payload: NotificationPayload) {
    const now = Date.now();
    const lastSent = this.cooldownMap.get(topic) ?? 0;
    if (now - lastSent < this.cooldownMs) {
      logger.debug('[NotificationService] cooldown active for %s', topic);
      return;
    }

    try {
      this.cooldownMap.set(topic, now);
      const messaging = await this.ensureMessaging();
      if (messaging) {
        await messaging.send({
          topic,
          notification: {
            title: payload.title,
            body: payload.body
          },
          data: payload.data ?? {}
        });
      }
      const log: NotificationLogEntry = {
        id: uuid(),
        timestamp: nowIso(),
        title: payload.title,
        body: payload.body,
        type: topic.startsWith('news:') ? 'news' : 'mover'
      };
      this.emit('sent', log);
      logger.info('[NotificationService] notification recorded for %s', topic);
    } catch (error) {
      logger.error('[NotificationService] failed to send: %s', (error as Error).message, { error });
      this.emit('failed', error as Error);
    }
  }

  private async ensureMessaging() {
    if (this.messaging) return this.messaging;
    if (this.initializing) {
      // wait briefly for initialization to finish
      await new Promise((resolve) => setTimeout(resolve, 100));
      return this.messaging;
    }

    if (!env.firebaseServiceAccountPath) {
      logger.warn('[NotificationService] FIREBASE_SERVICE_ACCOUNT_PATH not set; skipping push delivery');
      return undefined;
    }

    try {
      this.initializing = true;
      const fileContents = await fs.promises.readFile(env.firebaseServiceAccountPath, 'utf-8');
      const serviceAccount = JSON.parse(fileContents) as admin.ServiceAccount;
      const app = admin.apps.length
        ? admin.app()
        : admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
      this.messaging = app.messaging();
      logger.info('[NotificationService] Firebase messaging initialized');
      return this.messaging;
    } catch (error) {
      logger.error('[NotificationService] failed to initialize firebase-admin: %s', (error as Error).message, { error });
      return undefined;
    } finally {
      this.initializing = false;
    }
  }
}
