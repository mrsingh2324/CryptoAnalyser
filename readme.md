Crypto Top-Movers & News Alert App – AI Task Documentation for Windsurf + GPT-5 Codex
Goal: Build a fully functional backend system that continuously monitors the crypto market (all coins on Binance Futures), identifies top movers every minute, fetches relevant news updates, and prepares push notifications for a mobile app.

1. Environment Setup
1.1 API Keys
All API keys must be stored in a .env file. The AI must read keys from the environment variables and never hardcode them. Required APIs:
Binance API Key / Secret


Needed only for authenticated requests if required (public price feed via WebSocket does not need API key, but for futures trading or additional endpoints, it might).


Env vars:

 BINANCE_API_KEY=<your_key_here>
BINANCE_API_SECRET=<your_secret_here>


Crypto News API Key (e.g., CryptoControl or NewsAPI)


Env var:

 NEWS_API_KEY=<your_key_here>


Firebase Cloud Messaging (FCM) Key for push notifications


Env var:

 FCM_SERVER_KEY=<your_key_here>



1.2 Required Packages
Node.js version >= 18 or Python 3.11


Packages (Python example):

 pip install websockets requests python-dotenv firebase-admin


Packages (Node.js example):

 npm install ws axios dotenv firebase-admin



2. System Overview
[Binance WebSocket API] ----> [Backend Processor: Node.js/Python] ----> [Push Notifications: Firebase] ----> [Mobile App]
[Crypto News API] ---------^

2.1 Functional Requirements
Continuously fetch live trade data for all coins on Binance Futures.


Calculate top movers every minute:


Top gainers (highest % increase in last minute)


Top losers (highest % decrease in last minute)


Include volume and liquidity filter to avoid extremely low-volume coins.


Aggregate news / sentiment data:


Fetch latest news from Binance announcements, CryptoControl, NewsAPI, Twitter/X public posts (optional).


Assign sentiment tags (positive/negative/neutral).


Send push notifications:


When a coin enters the top movers list.


When high-impact news is detected.


Maintain a log of all calculations and notifications for testing and validation.



3. Detailed Step-by-Step Tasks for AI
3.1 Initialize
Load .env file to read API keys.


Initialize WebSocket connection to Binance Futures endpoint:

 wss://fstream.binance.com/ws/!ticker@arr


This stream provides real-time price, % change, volume, high/low for all coins.


Initialize Crypto News API connection using the key.



3.2 Data Processing
Every tick (WebSocket message), store in memory:


symbol


lastPrice


volume


priceChangePercent (last 1 min)


Every 60 seconds:


Compute top 5 gainers and top 5 losers by % change.


Apply a volume filter (e.g., minimum 100,000 USD in last 24h) to avoid illiquid coins.


Prepare a JSON payload:

 {
  "timestamp": "2025-10-04T12:00:00Z",
  "topGainers": [
    {"symbol": "BTCUSDT", "price": 54500, "percentChange": 2.1, "volume": 1200000}
  ],
  "topLosers": [
    {"symbol": "DOGEUSDT", "price": 0.073, "percentChange": -3.5, "volume": 500000}
  ]
}



3.3 News Integration
Fetch latest news every 2–5 minutes.


Filter news for coins present in top movers.


Assign sentiment tags (positive/negative/neutral) using simple keyword scoring or GPT API.


Merge news into payload for notification.



3.4 Push Notifications
For every top-mover detection or high-impact news:


Send push notification using Firebase Cloud Messaging (FCM).


Include:


Coin symbol


% change


News headline (if any)


Example notification payload:

 {
  "title": "Top Mover Alert: BTCUSDT",
  "body": "Price increased by 2.1% in the last minute! Latest news: Bitcoin ETF approved.",
  "data": {"symbol": "BTCUSDT", "percentChange": 2.1}
}



3.5 Logging and Testing
Keep a rolling log of the last 1000 calculations for:


Top movers


Sentiment analysis results


Notifications sent


Validate:


% change calculations match Binance data


Notifications trigger correctly


News mapping to coins is accurate



3.6 Error Handling
Reconnect WebSocket on disconnect.


Retry API calls on failure (exponential backoff).


Skip coins with incomplete data or 0 volume.


Log all errors for review.



4. Runtime
AI should run continuously for 7+ hours or indefinitely.


Backend must maintain in-memory state for previous prices to calculate % change.


AI should periodically save snapshot logs for debugging and historical analysis.



5. Output
JSON files or in-memory payloads of top movers every minute.


Push notifications via FCM.


Optional: dashboard endpoint (REST API) that returns current top movers + news for mobile frontend.



6. Testing Guidelines
Simulate 5–10 min of market data using Binance testnet or historical snapshots.


Verify:


Top gainers/losers calculations are correct


Notifications are sent correctly


News is mapped to correct coins


Stress test with all coins in Binance Futures (~100–300 symbols) to check performance.



