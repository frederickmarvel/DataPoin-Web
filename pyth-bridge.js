const WebSocket = require('ws');

// 1. Configuration
const PORT = 6970; // Local bridge port (internal, proxied by nginx on 6969)
const UPSTREAM_WS_URL = 'ws://217.216.110.33:6969/ws'; // Upstream source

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

// 2. Setup Local Server
const wss = new WebSocket.Server({ port: PORT });

console.log(`✅ WebSocket Server started on port ${PORT}`);

wss.on('connection', (ws) => {
    console.log('Client connected to Bridge');
    ws.on('close', () => console.log('Client disconnected'));
    ws.on('error', (e) => console.error('Client WS Error:', e));
});

// 3. Connect to Upstream and Relay
let upstreamWs = null;

function connectUpstream() {
    console.log(`Connecting to upstream: ${UPSTREAM_WS_URL}...`);
    try {
        upstreamWs = new WebSocket(UPSTREAM_WS_URL);

        upstreamWs.on('open', () => {
            console.log('✅ Connected to upstream WebSocket');
        });

        upstreamWs.on('message', (rawBuffer) => {
            try {
                const rawString = rawBuffer.toString();
                // Handle concatenated JSON objects (e.g. {...}{...}) which is common in some streams
                // We wrap it in brackets and comma-separate to make it a valid JSON array
                const fixedJson = '[' + rawString.replace(/}\s*{/g, '},{') + ']';
                const updates = JSON.parse(fixedJson);

                const processedMessages = [];

                updates.forEach(update => {
                    // Check structure: { type: 'price_update', price_feed: { ... } }
                    if (update.type === 'price_update' && update.price_feed) {
                        const priceFeed = update.price_feed;
                        const id = priceFeed.id;
                        const priceData = priceFeed.price;

                        if (id && priceData) {
                            // Map ID to Symbol
                            const symbol = PRICE_FEEDS[`0x${id}`] || 'UNKNOWN';

                            // Calculate actual price: price * 10^expo
                            const price = Number(priceData.price) * Math.pow(10, priceData.expo);

                            const payload = {
                                symbol: symbol,
                                priceId: `0x${id}`,
                                price: price,
                                conf: Number(priceData.conf),
                                expo: priceData.expo,
                                publishTime: priceData.publish_time,
                                timestamp: new Date().toISOString()
                            };
                            processedMessages.push(payload);
                        }
                    }
                });

                // Broadcast processed updates to all connected local clients
                if (processedMessages.length > 0) {
                    const data = JSON.stringify(processedMessages);
                    wss.clients.forEach(client => {
                        if (client.readyState === WebSocket.OPEN) {
                            client.send(data);
                        }
                    });
                    // Optional: Log throughput
                    // process.stdout.write(`\r📡 Relayed ${processedMessages.length} updates.`);
                }

            } catch (e) {
                console.error('Error processing upstream message:', e.message);
            }
        });

        upstreamWs.on('error', (err) => {
            console.error('Upstream WS Error:', err.message);
        });

        upstreamWs.on('close', () => {
            console.log('❌ Upstream connection closed. Reconnecting in 3s...');
            setTimeout(connectUpstream, 3000);
        });

    } catch (err) {
        console.error('Failed to create WebSocket client:', err);
        setTimeout(connectUpstream, 3000);
    }
}

// Start
connectUpstream();
