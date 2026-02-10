const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Start the Pyth Bridge as a separate process
const { fork } = require('child_process');
const bridgeProcess = fork(path.join(__dirname, 'pyth-bridge.js'));

bridgeProcess.on('error', (err) => {
    console.error('Failed to start pyth-bridge.js:', err);
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public'))); // Serve static files from public directory

// SEO Routes
app.get('/sitemap.xml', (req, res) => {
    res.type('application/xml');
    res.sendFile(path.join(__dirname, 'public', 'sitemap.xml'));
});

app.get('/robots.txt', (req, res) => {
    res.type('text/plain');
    res.sendFile(path.join(__dirname, 'public', 'robots.txt'));
});

// Page Routes with SEO titles
app.get('/', (req, res) => {
    res.render('index', { 
        path: '/',
        title: 'Data Poin | Premium Real-Time Market Data Feed'
    });
});

app.get('/about', (req, res) => {
    res.render('about', { 
        path: '/about',
        title: 'About Us | Data Poin - Your Trusted Market Data Provider'
    });
});

app.get('/contact', (req, res) => {
    res.render('contact', { 
        path: '/contact',
        title: 'Contact Us | Data Poin - Get in Touch for Market Data Solutions'
    });
});

app.get('/market-data', (req, res) => {
    res.render('market-data', { 
        path: '/market-data',
        title: 'Live Market Data | Real-Time Forex, Crypto, Commodities & Indices'
    });
});

app.get('/debug-ws', (req, res) => {
    res.render('debug-ws', { 
        path: '/debug-ws',
        title: 'WebSocket Debug | Test Real-Time Market Data Connection'
    });
});

// Mock Database (Market Data)
const marketData = {
    forex: [
        // Majors
        { symbol: "EUR/USD", bid: 1.0745, ask: 1.0747, change: -0.0012, changePct: -0.11 },
        { symbol: "GBP/USD", bid: 1.2450, ask: 1.2453, change: 0.0023, changePct: 0.18 },
        { symbol: "USD/JPY", bid: 148.20, ask: 148.24, change: 0.15, changePct: 0.09 },
        { symbol: "AUD/USD", bid: 0.6540, ask: 0.6543, change: -0.0030, changePct: -0.45 },
        { symbol: "USD/CAD", bid: 1.3520, ask: 1.3524, change: 0.0010, changePct: 0.07 },
        { symbol: "USD/CHF", bid: 0.8950, ask: 0.8953, change: 0.0005, changePct: 0.06 },
        { symbol: "NZD/USD", bid: 0.5920, ask: 0.5924, change: -0.0015, changePct: -0.25 },
        // Minors & Exotics
        { symbol: "EUR/GBP", bid: 0.8630, ask: 0.8633, change: -0.0005, changePct: -0.06 },
        { symbol: "EUR/JPY", bid: 159.40, ask: 159.45, change: 0.20, changePct: 0.13 },
        { symbol: "GBP/JPY", bid: 184.50, ask: 184.55, change: 0.35, changePct: 0.19 },
        { symbol: "AUD/JPY", bid: 96.80, ask: 96.85, change: -0.10, changePct: -0.10 },
        { symbol: "USD/SGD", bid: 1.3650, ask: 1.3655, change: 0.0020, changePct: 0.15 },
        { symbol: "USD/HKD", bid: 7.8250, ask: 7.8255, change: 0.0001, changePct: 0.00 },
        { symbol: "USD/CNH", bid: 7.2850, ask: 7.2860, change: 0.0150, changePct: 0.21 },
        { symbol: "USD/IDR", bid: 15500.00, ask: 15505.00, change: 25.00, changePct: 0.16 },
    ],
    metals: [
        { symbol: "XAU/USD (Gold)", bid: 1945.20, ask: 1945.80, change: 12.50, changePct: 0.64 },
        { symbol: "XAG/USD (Silver)", bid: 23.45, ask: 23.50, change: -0.12, changePct: -0.51 },
        { symbol: "XPT/USD (Platinum)", bid: 920.50, ask: 925.00, change: 5.00, changePct: 0.54 },
        { symbol: "XPD/USD (Palladium)", bid: 1240.20, ask: 1245.50, change: -15.00, changePct: -1.20 },
        { symbol: "Copper", bid: 3.85, ask: 3.86, change: 0.02, changePct: 0.52 },
        { symbol: "Aluminum", bid: 2250.00, ask: 2255.00, change: -12.50, changePct: -0.55 },
    ],
    indices: [
        { symbol: "US30", bid: 34500, ask: 34510, change: 120, changePct: 0.35 },
        { symbol: "US500", bid: 4450.50, ask: 4451.00, change: -15.25, changePct: -0.34 },
        { symbol: "USTEC", bid: 15200.00, ask: 15205.50, change: -45.00, changePct: -0.29 },
        { symbol: "UK100", bid: 7450.00, ask: 7455.00, change: 25.00, changePct: 0.34 },
        { symbol: "GER40", bid: 15600.00, ask: 15610.00, change: -30.00, changePct: -0.19 },
        { symbol: "FRA40", bid: 7200.50, ask: 7205.00, change: 10.50, changePct: 0.15 },
        { symbol: "JPN225", bid: 32500.00, ask: 32550.00, change: 150.00, changePct: 0.46 },
        { symbol: "HK50", bid: 18200.00, ask: 18220.00, change: -120.00, changePct: -0.66 },
        { symbol: "AUS200", bid: 7150.00, ask: 7155.00, change: 5.00, changePct: 0.07 },
    ],
    shares: [ // Renamed from 'stocks' to 'shares' to match Dupoin terminology likely
        // US Tech
        { symbol: "AAPL", bid: 175.40, ask: 175.50, change: -1.20, changePct: -0.68 },
        { symbol: "TSLA", bid: 245.60, ask: 245.80, change: 5.40, changePct: 2.25 },
        { symbol: "NVDA", bid: 460.10, ask: 460.50, change: 10.20, changePct: 2.27 },
        { symbol: "AMZN", bid: 135.20, ask: 135.30, change: -0.50, changePct: -0.37 },
        { symbol: "GOOGL", bid: 136.50, ask: 136.60, change: 1.50, changePct: 1.10 },
        { symbol: "MSFT", bid: 335.20, ask: 335.50, change: 2.10, changePct: 0.63 },
        { symbol: "META", bid: 305.10, ask: 305.40, change: -3.50, changePct: -1.13 },
        { symbol: "NFLX", bid: 445.00, ask: 445.50, change: 8.50, changePct: 1.95 },
        // Banking & Others
        { symbol: "JPM", bid: 145.20, ask: 145.30, change: 0.80, changePct: 0.55 },
        { symbol: "BAC", bid: 28.50, ask: 28.55, change: -0.15, changePct: -0.52 },
        { symbol: "WMT", bid: 162.40, ask: 162.50, change: 0.40, changePct: 0.25 },
        { symbol: "KO", bid: 58.20, ask: 58.25, change: 0.10, changePct: 0.17 },
    ],
    commodities: [
        // Energy
        { symbol: "Crude Oil", bid: 85.40, ask: 85.45, change: 1.20, changePct: 1.42 },
        { symbol: "Brent Oil", bid: 89.20, ask: 89.25, change: 1.10, changePct: 1.25 },
        { symbol: "Natural Gas", bid: 2.65, ask: 2.66, change: -0.05, changePct: -1.85 },
        // Softs
        { symbol: "Palm Oil", bid: 3850, ask: 3860, change: 25, changePct: 0.65 },
        { symbol: "Rubber", bid: 152.40, ask: 153.00, change: -1.20, changePct: -0.78 },
        { symbol: "Coffee Robusta", bid: 2450, ask: 2460, change: 30, changePct: 1.24 },
        { symbol: "Cocoa", bid: 3500, ask: 3520, change: 45, changePct: 1.30 },
        { symbol: "Cotton", bid: 87.50, ask: 87.60, change: 0.40, changePct: 0.46 },
        { symbol: "Sugar", bid: 26.40, ask: 26.45, change: -0.12, changePct: -0.45 },
    ],
    crypto: [
        { symbol: "BTC/USD", bid: 65400, ask: 65450, change: 1200, changePct: 1.85 },
        { symbol: "ETH/USD", bid: 3450, ask: 3455, change: 45, changePct: 1.30 },
        { symbol: "XRP/USD", bid: 0.62, ask: 0.63, change: -0.01, changePct: -1.50 },
        { symbol: "LTC/USD", bid: 75.40, ask: 75.60, change: 1.20, changePct: 1.60 },
        { symbol: "SOL/USD", bid: 145.20, ask: 145.50, change: 2.50, changePct: 1.75 },
    ]
};

// --- API Endpoints ---

// Get Market Data by Category
app.get('/api/market-data/:category', (req, res) => {
    const category = req.params.category.toLowerCase();
    const data = marketData[category];

    if (data) {
        // Simulate live changes on fetch for realism
        const liveData = data.map(item => {
            const fluctuation = (Math.random() - 0.5) * (item.bid * 0.0005);
            return {
                ...item,
                bid: parseFloat((item.bid + fluctuation).toFixed(item.bid > 100 ? 2 : 4)),
                ask: parseFloat((item.ask + fluctuation).toFixed(item.ask > 100 ? 2 : 4))
            };
        });
        res.json(liveData);
    } else {
        res.status(404).json({ error: "Category not found" });
    }
});

// Contact Form Handler
app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body;

    // Simulate email sending delay
    console.log(`[Email Sent] To: sales@brokerdata.com, From: ${email}, Msg: ${message}`);

    setTimeout(() => {
        res.json({ success: true, message: "Thank you! Your message has been received." });
    }, 1000);
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
