export const MINUTE_MS = 60_000;

export const nowIso = () => new Date().toISOString();

export const minutesToMs = (minutes: number) => minutes * MINUTE_MS;
