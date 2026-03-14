# Orderbook Physics Simulator

Transform high-frequency trading order book data into a particle physics simulation system, visualizing market microstructure through WebGL.

## Introduction

Each order is treated as a charged particle, where price and volume determine the particle's position and size. Liquidity clusters form visible "energy fields." This project explores analogies between financial markets and physical systems, providing a novel way to visualize market microstructure.

## Features

- Real-time order book data visualization
- Particle physics simulation system
- Buy/sell split display (buy orders in blue, sell orders in red)
- Liquidity cluster detection
- Interactive control panel
- Support for Polygon.io API to fetch real market data
- **Offline demo mode** (no API key required)

## Online Demo

Don't want to configure an API Key? Visit the online demo directly:

[https://your-username.github.io/orderbook-physics-simulator/demo.html](https://your-username.github.io/orderbook-physics-simulator/demo.html)

Or run locally:
```bash
npx serve public/
```
Then visit `http://localhost:3000/demo.html`

## Offline Demo Mode

To experience offline without any configuration, simply open `public/demo.html`.

Demo mode features:
- Uses pre-generated sample data (AAPL, TSLA, GOOGL, BTC, ETH)
- Full particle physics simulation functionality
- No API key or internet connection required

## Tech Stack

- **Frontend**: TypeScript, Three.js
- **Backend**: Node.js
- **Data Source**: Polygon.io (stock/crypto API)

## Installation

```bash
npm install
```

## Configuration

### Using Demo Mode (No configuration needed)

Simply run `public/demo.html` without any API key or configuration.

### Using Live/History Mode

1. Register a [Polygon.io](https://polygon.io/) account and get a free API Key
2. Copy `.env.example` to create `.env` file and fill in your API Key

```bash
cp .env.example .env
# Edit .env to enter your Polygon API Key
```

## Running

### Development Mode

```bash
npm run build
npx ts-node src/index.ts
```

Then visit `http://localhost:3000` in your browser.

### Demo Mode (No build required)

Simply open the `public/demo.html` file, or use a simple HTTP server:

```bash
npx serve public/
# Then visit http://localhost:3000/demo.html
```

## Project Structure

```
orderbook-physics-simulator/
├── src/               # Source code
│   ├── physics/       # Physics simulation core
│   ├── visualization/ # Data visualization tools
│   └── ui/            # User interface
├── public/           # Static assets
│   └── demo.html     # Offline demo page (no API key required)
└── dist/             # Compiled output
```

## License

MIT License

---

## Support the Author

If you find this project helpful, feel free to buy me a coffee! ☕

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| Chain | Address |
|-------|---------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
