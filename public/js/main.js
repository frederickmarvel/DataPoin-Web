const API_URL = '/api/market-data';

document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Logic
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const mainNav = document.querySelector('.main-nav');
    const mobileAction = document.querySelector('.mobile-action');

    if (menuBtn) {
        menuBtn.addEventListener('click', () => {
            menuBtn.classList.toggle('open');
            mainNav.classList.toggle('active');

            // Toggle visibility of mobile action button
            if (mobileAction) {
                if (mainNav.classList.contains('active')) {
                    mobileAction.style.display = 'block';
                } else {
                    mobileAction.style.display = 'none';
                }
            }
        });

        // Close menu when clicking a link
        const navLinks = mainNav.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuBtn.classList.remove('open');
                mainNav.classList.remove('active');
                if (mobileAction) mobileAction.style.display = 'none';
            });
        });
    }

    const tableBody = document.getElementById('market-data-body');
    const tabBtns = document.querySelectorAll('.tab-btn');
    let currentCategory = 'forex';
    let updateInterval;

    // Render Table Function
    async function fetchDataAndRender(category) {
        try {
            const response = await fetch(`${API_URL}/${category}`);
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();
            renderTable(data);
        } catch (error) {
            console.error('Error fetching market data:', error);
            tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Failed to load data. Ensure server is running.</td></tr>';
        }
    }

    function renderTable(data) {
        // Clear existing
        tableBody.innerHTML = '';

        // Create rows
        data.forEach(item => {
            const row = document.createElement('tr');

            const changeClass = item.change >= 0 ? 'up' : 'down';
            const priceClass = item.change >= 0 ? 'up' : 'down';

            row.innerHTML = `
                <td class="symbol-cell">${item.symbol}</td>
                <td class="${priceClass}">${item.bid.toLocaleString()}</td>
                <td class="${priceClass}">${item.ask.toLocaleString()}</td>
                <td class="${changeClass}">${item.change > 0 ? '+' : ''}${item.change.toFixed(4)}</td>
                <td class="${changeClass}">${item.changePct > 0 ? '+' : ''}${item.changePct.toFixed(2)}%</td>
            `;

            tableBody.appendChild(row);
        });
    }

    // Tab Switching Logic
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            tabBtns.forEach(b => b.classList.remove('active'));
            // Add active to clicked
            btn.classList.add('active');

            // Render new category
            currentCategory = btn.getAttribute('data-tab');
            fetchDataAndRender(currentCategory);
        });
    });

    // Initial Render
    fetchDataAndRender(currentCategory);

    // Live Updates polling every 3 seconds
    clearInterval(updateInterval);
    updateInterval = setInterval(() => {
        fetchDataAndRender(currentCategory);
    }, 3000);

    // Dynamic Hero Background
    initHeroBackground();
});

function initHeroBackground() {
    const heroVisual = document.querySelector('.hero-visual .visual-placeholder');
    if (!heroVisual) return;

    // Create container for arrows if it doesn't exist
    let arrowContainer = document.querySelector('.arrow-container');
    if (!arrowContainer) {
        arrowContainer = document.createElement('div');
        arrowContainer.className = 'arrow-container';
        arrowContainer.style.position = 'absolute';
        arrowContainer.style.top = '0';
        arrowContainer.style.left = '0';
        arrowContainer.style.width = '100%';
        arrowContainer.style.height = '100%';
        arrowContainer.style.pointerEvents = 'none';
        arrowContainer.style.zIndex = '0';
        heroVisual.insertBefore(arrowContainer, heroVisual.firstChild);
    }

    const symbols = ['↑', '↓', '▲', '▼'];

    function createArrow() {
        const arrow = document.createElement('div');
        const isUp = Math.random() > 0.5;

        arrow.className = `floating-arrow ${isUp ? 'up' : 'down'}`;
        arrow.textContent = isUp ? '▲' : '▼'; // Use triangle symbols for cleaner look

        // Random Position
        const left = Math.random() * 100; // 0 to 100%
        arrow.style.left = `${left}%`;

        // Random Start Offset
        const topOffset = Math.random() * 50;
        arrow.style.top = `${50 + (isUp ? 20 : -20)}%`; // Start near middle

        // Random Size
        const size = 0.8 + Math.random() * 1.5;
        arrow.style.fontSize = `${size}rem`;

        // Random Duration
        const duration = 3 + Math.random() * 4; // 3 to 7 seconds
        arrow.style.animationDuration = `${duration}s`;

        arrowContainer.appendChild(arrow);

        // Cleanup
        setTimeout(() => {
            arrow.remove();
        }, duration * 1000);
    }

    // Generate arrows periodically
    setInterval(createArrow, 800); // New arrow every 800ms

    // Create a few initial arrows
    for (let i = 0; i < 5; i++) {
        setTimeout(createArrow, i * 200);
    }
}
