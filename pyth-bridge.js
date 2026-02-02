const { HermesClient } = require("@pythnetwork/hermes-client");
const WebSocket = require('ws');

// Polyfill for Node < 20
if (!AbortSignal.any) {
    AbortSignal.any = (signals) => {
        const controller = new AbortController();
        for (const signal of signals) {
            if (signal.aborted) {
                controller.abort(signal.reason);
                return controller.signal;
            }
            signal.addEventListener("abort", () => controller.abort(signal.reason), { once: true });
        }
        return controller.signal;
    };
}

// 1. Configuration
const PORT = 6969;
const HERMES_URL = "https://hermes.pyth.network";

const PRICE_FEEDS = {
    '0x765d2ba906dbc32ca17cc11f5310a89e9ee1f6420508c63861f2f8ba4ee34bb2': 'XAU',
    '0xf2fb02c32b055c805e7238d628e5e9dadef274376114eb1f012337cabe93871e': 'XAG',
    '0x925ca92ff005ae943c158e3563f59698ce7e75c5a8c8dd43303a0a154887b3e6': 'WTI',
    '0x27f0d5e09a830083e5491795cac9ca521399c8f7fd56240d09484b14e614d57a': 'UKOIL',
    '0xe62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43': 'BTC',
    '0xff61491a931112ddf1bd8147cd1b641375f79f5825126d665480874634fd0ace': 'ETH',
    '0xef0d8b6fda2ceba41da15d4095d1da392a0d2f8ed0c6c7bc0f4cfac8c280b56d': 'SOL',
    '0xa995d00bb36a63cef7fd2c287dc105fc8f3d93779f062f09551b0af3e81ec30b': 'EURUSD',
    '0xeef52e09c878ad41f6a81803e3640fe04dceea727de894edd4ea117e2e332e66': 'USDCNH',
    '0x6693afcd49878bbd622e46bd805e7177932cf6ab0b1c91b135d71151b9207433': 'USDIDR',
    '0xef2c98c804ba503c6a707e38be4dfbb16683775f195b091252bf24693042fd52': 'USDJPY',
    '0x398e4bbc7cbf89d6648c21e08019d878967677753b3096799595c78f805a34e5': 'XPTUSD'
};

const priceIds = Object.keys(PRICE_FEEDS);

// 2. Setup Clients
const hermesClient = new HermesClient(HERMES_URL, {});
const wss = new WebSocket.Server({ port: PORT }); // Create WebSocket Server

console.log(`✅ WebSocket Server started on port ${PORT}`);

wss.on('connection', (ws) => {
    console.log('Client connected to Bridge');
    ws.on('close', () => console.log('Client disconnected'));
    ws.on('error', (e) => console.error('Client WS Error:', e));
});

// 3. Start Polling Pyth
async function startPythPolling() {
    console.log(`Starting Pyth polling (${priceIds.length} feeds)...`);

    setInterval(async () => {
        try {
            const updates = await hermesClient.getLatestPriceUpdates(priceIds);

            if (updates && updates.parsed) {
                const messages = [];

                for (const parsedUpdate of updates.parsed) {
                    const priceFeed = parsedUpdate.price;
                    const id = parsedUpdate.id;

                    if (priceFeed && id) {
                        const symbol = PRICE_FEEDS[`0x${id}`] || 'UNKNOWN';

                        // Calculate actual price
                        const price = Number(priceFeed.price) * Math.pow(10, priceFeed.expo);

                        const payload = {
                            symbol: symbol,
                            priceId: `0x${id}`,
                            price: price,
                            conf: Number(priceFeed.conf),
                            expo: priceFeed.expo,
                            publishTime: priceFeed.publish_time,
                            timestamp: new Date().toISOString()
                        };
                        messages.push(payload);
                    }
                }

                // Broadcast updates to all connected clients
                if (messages.length > 0) {
                    const data = JSON.stringify(messages); // Send as Array to avoid concatenation issues naturally
                    let sentCount = 0;

                    wss.clients.forEach(client => {
                        if (client.readyState === WebSocket.OPEN) {
                            // We can send individual messages or the batch. 
                            // Sending batch is more efficient and we handle arrays in frontend now.
                            // But to maintain compatibility with existing "concatenated object" handler, 
                            // we can send them either way. 
                            // Let's send INDIVIDUAL messages for compatibility with the frontend's loop?
                            // No, frontend handles Array.isArray now. Sending Array is cleaner.
                            client.send(data);
                            sentCount++;
                        }
                    });

                    process.stdout.write(`\r📡 Processed ${messages.length} updates. Sent to ${sentCount} clients.   `);
                }
            }
        } catch (e) {
            console.error("\nPolling error:", e.message);
        }
    }, 1000); // Poll every 1 second
}

// Start
startPythPolling();
