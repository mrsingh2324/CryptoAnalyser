import { MoverCalculator } from '../../src/services/moverCalculator';
import { PriceCache } from '../../src/state/priceCache';
import { EventEmitter } from 'events';

jest.mock('../../src/state/priceCache');

const flushTimers = async () => {
  jest.runOnlyPendingTimers();
  await Promise.resolve();
};

describe('MoverCalculator multi-timeframe computation', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('emits movers for each timeframe with sorted gainers and losers', async () => {
    const mockChanges = {
      [60_000]: [
        { symbol: 'BTCUSDT', price: 60_000, percentChange: 5, volumeQuote: 200_000, lastUpdate: Date.now() },
        { symbol: 'ETHUSDT', price: 3_000, percentChange: -4, volumeQuote: 150_000, lastUpdate: Date.now() }
      ],
      [600_000]: [
        { symbol: 'BTCUSDT', price: 60_000, percentChange: 8, volumeQuote: 200_000, lastUpdate: Date.now() },
        { symbol: 'ETHUSDT', price: 3_000, percentChange: -6, volumeQuote: 150_000, lastUpdate: Date.now() }
      ],
      [3_600_000]: [
        { symbol: 'BTCUSDT', price: 60_000, percentChange: 12, volumeQuote: 200_000, lastUpdate: Date.now() },
        { symbol: 'ETHUSDT', price: 3_000, percentChange: -9, volumeQuote: 150_000, lastUpdate: Date.now() }
      ],
      [86_400_000]: [
        { symbol: 'BTCUSDT', price: 60_000, percentChange: 15, volumeQuote: 200_000, lastUpdate: Date.now() },
        { symbol: 'ETHUSDT', price: 3_000, percentChange: -12, volumeQuote: 150_000, lastUpdate: Date.now() }
      ]
    };

    const cache = new PriceCache() as jest.Mocked<PriceCache>;
    cache.getPercentChangesForWindows.mockReturnValue(mockChanges);

    const calculator = new MoverCalculator(cache, 60_000);

    const handler = jest.fn();
    calculator.on('movers', handler);

    calculator.start();
    await flushTimers();

    expect(handler).toHaveBeenCalled();
    const payload = handler.mock.calls[0][0];
    expect(payload.movers['1m'].topGainers[0].symbol).toBe('BTCUSDT');
    expect(payload.movers['1m'].topLosers[0].symbol).toBe('ETHUSDT');
    expect(payload.movers['1d'].topGainers[0].percentChange).toBe(15);
  });
});
