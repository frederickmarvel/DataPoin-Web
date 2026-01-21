const API_URL = 'http://localhost:3000/api/market-data';

document.addEventListener('DOMContentLoaded', () => {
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
});
