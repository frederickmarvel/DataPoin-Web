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

    // Only run homepage market data logic if the table exists
    if (tableBody && tabBtns.length > 0) {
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
                    <td class="symbol-cell" data-label="Symbol">${item.symbol}</td>
                    <td class="${priceClass}" data-label="Bid">${item.bid.toLocaleString()}</td>
                    <td class="${priceClass}" data-label="Ask">${item.ask.toLocaleString()}</td>
                    <td class="${changeClass}" data-label="Change">${item.change > 0 ? '+' : ''}${item.change.toFixed(4)}</td>
                    <td class="${changeClass}" data-label="Change %">${item.changePct > 0 ? '+' : ''}${item.changePct.toFixed(2)}%</td>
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
    }

    // Dynamic Hero Background
    initHeroBackground();

    // Network Mesh for About Page
    initNetworkMesh();

    // Binary Stream for Market Page
    initBinaryStream();
});

function initBinaryStream() {
    const canvas = document.getElementById('binary-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;

    // Matrix Rain Variables
    const fontSize = 16;
    let columns = 0;
    let drops = []; // Array of drop Y positions

    // Interaction Variables
    let mouse = { x: null, y: null };
    let shockwaves = []; // Array to store click ripples

    // Track Mouse
    window.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    // Touch Support
    window.addEventListener('touchmove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.touches[0].clientX - rect.left;
        mouse.y = e.touches[0].clientY - rect.top;
    });

    canvas.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Click/Tap Shockwave
    window.addEventListener('click', (e) => {
        // Only trigger if we are on the page with this canvas
        if (document.contains(canvas)) {
            const rect = canvas.getBoundingClientRect();
            // Start shockwave with significant visual presence
            shockwaves.push({
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
                radius: 0,
                maxRadius: Math.max(width, height) * 1.5,
                active: true
            });
        }
    });

    function resize() {
        // Handle High-DPI displays
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.parentElement.getBoundingClientRect();

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;

        width = canvas.width;
        height = canvas.height;

        // Reset text flow
        columns = Math.floor(width / (fontSize * dpr));
        drops = [];
        for (let i = 0; i < columns; i++) {
            drops[i] = Math.random() * -100;
        }
    }

    function draw() {
        const dpr = window.devicePixelRatio || 1;
        const scaledFontSize = fontSize * dpr;

        // Trail effect
        ctx.fillStyle = 'rgba(2, 10, 28, 0.1)';
        ctx.fillRect(0, 0, width, height);

        // Better Font - Courier New is wider, fixing the 'stretched' look. 
        // We match font size to slot size (16px) to reduce vertical gaps.
        ctx.font = `bold ${scaledFontSize}px "Courier New", "Courier", monospace`;

        for (let i = 0; i < drops.length; i++) {
            let text = Math.random() > 0.5 ? '1' : '0';
            const x = i * scaledFontSize;
            const y = drops[i] * scaledFontSize;

            // Interaction
            let isHovered = false;
            if (mouse.x != null) {
                // Adjust mouse to scaled coordinates
                const mx = mouse.x * dpr;
                const my = mouse.y * dpr;
                const dx = x - mx;
                const dy = y - my;
                const dist = Math.sqrt(dx * dx + dy * dy);

                // Increased visual radius
                if (dist < (150 * dpr)) {
                    isHovered = true;
                    // Scramble
                    text = String.fromCharCode(0x30A0 + Math.random() * 96);
                }
            }

            // Shockwave
            let inShockwave = false;
            shockwaves.forEach(wave => {
                if (!wave.active) return;

                const wx = wave.x * dpr;
                const wy = wave.y * dpr;
                const wradius = wave.radius * dpr;

                const dx = x - wx;
                const dy = y - wy;
                const dist = Math.sqrt(dx * dx + dy * dy);

                // Thicker Ring
                if (Math.abs(dist - wradius) < (50 * dpr)) {
                    inShockwave = true;
                }
            });

            // Styling
            if (isHovered) {
                ctx.fillStyle = '#00FFFF'; // CYAN
                ctx.shadowBlur = 15 * dpr;
                ctx.shadowColor = '#00FFFF';
            } else if (inShockwave) {
                ctx.fillStyle = '#FFFFFF'; // WHITE
                ctx.shadowBlur = 20 * dpr;
                ctx.shadowColor = '#FFFFFF';
            } else {
                ctx.fillStyle = '#00ffaa'; // NEON GREEN
                ctx.shadowBlur = 0;
            }

            // Opacity
            if (!isHovered && !inShockwave) {
                ctx.globalAlpha = Math.random() * 0.5 + 0.5;
            } else {
                ctx.globalAlpha = 1.0;
            }

            ctx.fillText(text, x, y);
            ctx.shadowBlur = 0;

            if (y > height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }

        // Update Shockwaves
        shockwaves.forEach(wave => {
            wave.radius += 25; // Very fast expansion
            if ((wave.radius * dpr) > wave.maxRadius) {
                wave.active = false;
            }
        });
        shockwaves = shockwaves.filter(w => w.active);

        requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    resize();
    draw();
}

function initNetworkMesh() {
    const canvas = document.getElementById('network-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    const particleCount = 100; // Vivid density
    const connectionDistance = 180;

    // Mouse Interaction
    let mouse = { x: null, y: null };

    // Track Mouse/Touch
    window.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    window.addEventListener('touchmove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.touches[0].clientX - rect.left;
        mouse.y = e.touches[0].clientY - rect.top;
    });

    // Clear mouse on leave
    canvas.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Click Explosion
    function explode(x, y) {
        particles.forEach(p => {
            const dx = p.x - x;
            const dy = p.y - y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 250) {
                const force = (250 - dist) / 250;
                const angle = Math.atan2(dy, dx);
                // Pull IN (Attraction)
                p.vx -= Math.cos(angle) * force * 15; // Negative to pull
                p.vy -= Math.sin(angle) * force * 15;
            }
        });
    }

    window.addEventListener('mousedown', (e) => {
        const rect = canvas.getBoundingClientRect();
        // Trigger everywhere
        explode(e.clientX - rect.left, e.clientY - rect.top);
    });

    window.addEventListener('touchstart', (e) => {
        const rect = canvas.getBoundingClientRect();
        // Trigger everywhere
        explode(e.touches[0].clientX - rect.left, e.touches[0].clientY - rect.top);
    });

    function resize() {
        width = canvas.width = canvas.offsetWidth;
        height = canvas.height = canvas.offsetHeight;
        createParticles();
    }

    function createParticles() {
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 1.5,
                vy: (Math.random() - 0.5) * 1.5,
                size: Math.random() * 3 + 1
            });
        }
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];

            // Apply Friction (slow down after explosion)
            p.vx *= 0.96;
            p.vy *= 0.96;

            // Maintain minimum movement
            if (Math.abs(p.vx) < 0.5) p.vx += (Math.random() - 0.5) * 0.1;
            if (Math.abs(p.vy) < 0.5) p.vy += (Math.random() - 0.5) * 0.1;

            // Limit speed
            const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
            if (speed > 4) {
                p.vx = (p.vx / speed) * 4;
                p.vy = (p.vy / speed) * 4;
            }

            // Move
            p.x += p.vx;
            p.y += p.vy;

            // Bounce off edges
            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            // Interaction: Connect to Mouse
            if (mouse.x != null) {
                const dx = p.x - mouse.x;
                const dy = p.y - mouse.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < connectionDistance + 50) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(0, 255, 204, ${0.8 * (1 - distance / (connectionDistance + 50))})`;
                    ctx.lineWidth = 2;
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();

                    // Repel from mouse (Push away) - Only when closer
                    if (distance < 120) {
                        p.vx += dx * 0.0005;
                        p.vy += dy * 0.0005;
                    }
                }
            }

            // Draw Dot
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 255, 204, 0.9)';
            ctx.fill();

            // Connect Particles
            for (let j = i + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const dx = p.x - p2.x;
                const dy = p.y - p2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < connectionDistance) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(0, 255, 204, ${0.4 * (1 - distance / connectionDistance)})`;
                    ctx.lineWidth = 1.5;
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    resize();
    draw();
}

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
