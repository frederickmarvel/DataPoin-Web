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

    // Matrix Rain for Market Page
    initMatrixEffect();

    // Contact Page Animation
    initContactAnimation();
});

function initMatrixEffect() {
    const canvas = document.getElementById('binary-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;

    // Configuration
    const config = {
        color: '#00FAEA', // Bright vivid cyan
        highlight: '#FFFFFF',
        bgFade: 'rgba(2, 10, 28, 0.05)', // Slower fade for longer trails
        fontSize: 16, // Slightly larger
        speedFactor: 1.2, // Slightly faster
        chars: '0123456789$£€%'
    };

    let mouse = { x: null, y: null };
    let drops = [];

    function resize() {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.parentElement.getBoundingClientRect(); // Use parent to fill section

        const newWidth = rect.width * dpr;
        const newHeight = rect.height * dpr;

        // If width hasn't changed (allow small float tolerance), just update height and return
        // This prevents reset on mobile scroll (address bar toggle)
        if (width && Math.abs(width - newWidth) < 1) {
            canvas.height = newHeight;
            // Removed style.height assignment
            height = newHeight;
            ctx.scale(dpr, dpr); // Re-apply scale for new content
            return;
        }

        // Ensure accurate pixel mapping
        canvas.width = newWidth;
        canvas.height = newHeight;

        // Removed style.width/height assignment - relying on CSS

        width = canvas.width;
        height = canvas.height;

        ctx.scale(dpr, dpr); // Handle high DPI

        // Reset Logic
        // Calculate number of columns based on unscaled width
        const colCount = Math.floor(rect.width / config.fontSize);
        drops = [];
        for (let i = 0; i < colCount; i++) {
            drops[i] = {
                y: Math.random() * -100, // randomized start
                speed: Math.random() * 0.5 + 0.8, // Faster min speed to keep it moving
                char: '',
                charChangeTimer: 0
            };
        }
    }

    function draw(time) {
        // Fade effect - Slower fade for longer trails
        ctx.fillStyle = config.bgFade;

        const logicalWidth = width / (window.devicePixelRatio || 1);
        const logicalHeight = height / (window.devicePixelRatio || 1);

        ctx.fillRect(0, 0, logicalWidth, logicalHeight);

        ctx.font = `bold ${config.fontSize}px "Courier New", monospace`;

        for (let i = 0; i < drops.length; i++) {
            const drop = drops[i];
            const x = i * config.fontSize;
            const y = drop.y;

            // Character Logic
            if (time - drop.charChangeTimer > 100) {
                drop.char = config.chars.charAt(Math.floor(Math.random() * config.chars.length));
                drop.charChangeTimer = time;
            }

            // Interaction
            let finalX = x;
            let finalY = y;
            let isHovered = false;

            if (mouse.x !== null) {
                const dx = x - mouse.x;
                const dy = y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 120) {
                    isHovered = true;
                    const angle = Math.atan2(dy, dx);
                    const force = (120 - dist) / 10;
                    finalX += Math.cos(angle) * force * 5;
                    finalY += Math.sin(angle) * force * 5;
                }
            }

            // Styling
            if (isHovered) {
                ctx.fillStyle = '#FFFFFF';
                // Strong white glow
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#FFFFFF';
                ctx.globalAlpha = 1;
            } else {
                // Occasional highlighted drop
                if (Math.random() > 0.95) {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = '#FFFFFF';
                    ctx.globalAlpha = 1;
                } else {
                    ctx.fillStyle = config.color;
                    // Constant vivid glow
                    ctx.shadowBlur = 5;
                    ctx.shadowColor = config.color;
                    // Base opacity higher for vividness
                    ctx.globalAlpha = Math.max(0.4, drop.speed - 0.2);
                }
            }

            ctx.fillText(drop.char, finalX, finalY);

            // Reset context
            ctx.shadowBlur = 0;
            ctx.globalAlpha = 1;

            // Move
            drop.y += drop.speed * config.fontSize;

            // Loop
            if (drop.y * (window.devicePixelRatio || 1) > height && Math.random() > 0.98) {
                drop.y = -config.fontSize; // Reset to top
                drop.speed = Math.random() * 0.5 + 0.8;
            }
        }

        requestAnimationFrame((t) => draw(t));
    }

    // Input Handling
    window.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    canvas.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame((t) => draw(t));
}

function initContactAnimation() {
    const canvas = document.getElementById('contact-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;

    // Configuration
    const nodesCount = 40;
    // Match connection behavior with about page network mesh
    const connectionRadius = 160;
    const pulseSpeed = 2;

    let nodes = [];
    let pulses = [];

    // Node Class
    class Node {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.5; // Very slow drift
            this.vy = (Math.random() - 0.5) * 0.5;
            // Match node size with about page network nodes (fixed radius)
            this.size = 5;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce
            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            // Match color with about page network nodes
            ctx.fillStyle = '#00FAEA';
            ctx.fill();

            // Halo
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size * 4, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 250, 234, 0.05)';
            ctx.fill();
        }
    }

    // Pulse (Packet) Class
    class Pulse {
        constructor(startNode, endNode) {
            this.startNode = startNode;
            this.endNode = endNode;
            this.progress = 0; // 0 to 1
            this.speed = 0.02 + Math.random() * 0.02;
            this.active = true;
        }

        update() {
            this.progress += this.speed;
            if (this.progress >= 1) {
                this.active = false;
            }
        }

        draw() {
            // Lerp current position
            const cx = this.startNode.x + (this.endNode.x - this.startNode.x) * this.progress;
            const cy = this.startNode.y + (this.endNode.y - this.startNode.y) * this.progress;

            ctx.beginPath();
            ctx.arc(cx, cy, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFFFF';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#FFFFFF';
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }

    function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        const newWidth = rect.width * dpr;
        const newHeight = rect.height * dpr;

        // Mobile Scroll Check
        if (width && Math.abs(width - newWidth) < 5) {
            canvas.height = newHeight;
            height = newHeight;
            return;
        }

        canvas.width = newWidth;
        canvas.height = newHeight;

        width = newWidth;
        height = newHeight;

        // Only reset nodes on width change (layout change)
        nodes = [];
        for (let i = 0; i < nodesCount; i++) {
            nodes.push(new Node());
        }
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        // Update & Draw Nodes
        nodes.forEach(node => {
            node.update();
            node.draw();
        });

        // Draw Connections (match about page style)
        ctx.strokeStyle = '#00FAEA';
        ctx.lineWidth = 1;
        ctx.shadowBlur = 5;
        ctx.shadowColor = '#00FAEA';

        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const n1 = nodes[i];
                const n2 = nodes[j];
                const dx = n1.x - n2.x;
                const dy = n1.y - n2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < connectionRadius) {
                    // Quadratic fade like about page
                    const relDist = dist / connectionRadius;
                    const alpha = Math.pow(1 - relDist, 2) * 0.8;
                    ctx.globalAlpha = alpha;

                    ctx.beginPath();
                    ctx.moveTo(n1.x, n1.y);
                    ctx.lineTo(n2.x, n2.y);
                    ctx.stroke();

                    // Randomly spawn pulse if connected
                    if (Math.random() > 0.997) {
                        pulses.push(new Pulse(n1, n2));
                    }
                }
            }
        }
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;

        // Update & Draw Pulses
        pulses = pulses.filter(p => p.active);
        pulses.forEach(p => {
            p.update();
            p.draw();
        });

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

    // Configuration
    const config = {
        particleCount: 120, // Number of nodes
        connectionDistance: 160, // Max distance to draw lines
        homeSpring: 0.002, // LOW strength to allow wandering (Brownian)
        damping: 0.95,     // Less friction to allow drifting
        repelRadius: 100, // Distance of mouse influence
        repelForce: 2,    // Strength of mouse push
        rippleForce: 15,  // Strength of click ripple
        rippleRadius: 250, // Radius of click ripple
        brownianSpeed: 0.1 // Strength of random movement
    };

    let particles = [];
    let mouse = { x: null, y: null };
    let ripples = []; // Store active ripples

    class Particle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            // No home position - free floating

            // Initialize with small random velocity for Brownian feel
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            // Random slight offset for organic feel
            this.phase = Math.random() * Math.PI * 2;
        }

        update() {
            // 1. Brownian Motion (Random wandering force)
            this.vx += (Math.random() - 0.5) * config.brownianSpeed;
            this.vy += (Math.random() - 0.5) * config.brownianSpeed;

            // 3. Mouse Repel (Glide effect)
            if (mouse.x != null) {
                const mx = this.x - mouse.x;
                const my = this.y - mouse.y;
                const dist = Math.sqrt(mx * mx + my * my);

                if (dist < config.repelRadius) {
                    const force = (config.repelRadius - dist) / config.repelRadius;
                    const angle = Math.atan2(my, mx);
                    this.vx += Math.cos(angle) * force * config.repelForce;
                    this.vy += Math.sin(angle) * force * config.repelForce;
                }
            }

            // 3. Ripple (Click effect)
            ripples.forEach(ripple => {
                const rx = this.x - ripple.x;
                const ry = this.y - ripple.y;
                const dist = Math.sqrt(rx * rx + ry * ry);

                if (dist < config.rippleRadius) {
                    // Create a wave shape: push out then pull in
                    // distance from ripple center relative to radius (0 to 1)
                    const relDist = dist / config.rippleRadius;

                    // Wave function: peak at roughly 10-20% of radius (expanding), decaying
                    const influence = Math.pow(1 - relDist, 2) * ripple.strength;

                    const angle = Math.atan2(ry, rx);
                    this.vx += Math.cos(angle) * influence;
                    this.vy += Math.sin(angle) * influence;
                }
            });

            // 4. Damping
            this.vx *= config.damping;
            this.vy *= config.damping;

            // 5. Update Position
            this.x += this.vx;
            this.y += this.vy;

            // 6. Boundary Check (Bounce off edges)
            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;
            // Removed old Idle Organic Motion as it is now redundant
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = '#00FAEA'; // Brighter Vivid Cyan
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00FAEA';
            ctx.fill();
            ctx.shadowBlur = 0; // Reset for other elements
        }
    }

    function resize() {
        const rect = canvas.getBoundingClientRect();

        // Handle High DPI
        const dpr = window.devicePixelRatio || 1;
        const newWidth = rect.width;
        const newHeight = rect.height;

        // Convert to physical pixels for buffer
        const newCanvasWidth = newWidth * dpr;
        const newCanvasHeight = newHeight * dpr;

        // Mobile Scroll Check
        if (width && Math.abs(width - newWidth) < 1) {
            height = newHeight;
            canvas.height = newCanvasHeight;
            ctx.scale(dpr, dpr);
            return; // Skip re-initialization
        }

        width = newWidth;
        height = newHeight;

        canvas.width = newCanvasWidth;
        canvas.height = newCanvasHeight;

        ctx.scale(dpr, dpr);

        initParticles();
    }

    function initParticles() {
        particles = [];
        // Create a semi-random distribution
        for (let i = 0; i < config.particleCount; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            particles.push(new Particle(x, y));
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        // Update Ripples
        ripples.forEach((r, index) => {
            r.strength *= 0.9; // Decay ripple strength
            if (r.strength < 0.1) ripples.splice(index, 1);
        });

        // Update and Draw Particles
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // Draw Connections
        ctx.strokeStyle = '#00FAEA';
        ctx.shadowBlur = 5;
        ctx.shadowColor = '#00FAEA';

        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < config.connectionDistance) {
                    // Natural fade: Opacity drops faster with distance (Quadratic fade)
                    const relDist = dist / config.connectionDistance;
                    const alpha = Math.pow(1 - relDist, 2); // Squared for smoother/faster fade off

                    ctx.globalAlpha = alpha * 0.8; // Higher base opacity for vividness
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;

        requestAnimationFrame(animate);
    }

    // Interactions
    // Interactions
    window.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        // Calculate mouse position relative to canvas
        // Only update if mouse is essentially over the visual area (optional, but good for performance)
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    window.addEventListener('mousedown', (e) => {
        const rect = canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        // Add a new ripple
        ripples.push({
            x: clickX,
            y: clickY,
            strength: config.rippleForce
        });
    });

    // Clear mouse influence when it leaves the window
    window.addEventListener('mouseout', (e) => {
        if (e.toElement === null && e.relatedTarget === null) {
            mouse.x = null;
            mouse.y = null;
        }
    });

    window.addEventListener('resize', resize);
    resize();
    animate();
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
