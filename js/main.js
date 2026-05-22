// Initial Database Mock
let users = JSON.parse(localStorage.getItem('novadash_users')) || [
    { id: 1, name: "Sarah Jenkins", email: "sarah@pulse.io", role: "Admin", status: "Active", joined: "2026-01-12" },
    { id: 2, name: "Marcus Reed", email: "marcus@bolttech.com", role: "Editor", status: "Active", joined: "2026-02-25" },
    { id: 3, name: "David Vance", email: "d.vance@secura.net", role: "Viewer", status: "Inactive", joined: "2026-03-01" },
    { id: 4, name: "Emma Watson", email: "emma@bytecore.org", role: "Viewer", status: "Active", joined: "2026-04-18" }
];

// Telemetry Chart datasets
const chartData = {
    "7d": [40, 85, 55, 120, 90, 165, 145],
    "30d": [30, 45, 40, 60, 55, 75, 70, 85, 80, 105, 95, 110, 115, 130, 125, 140, 135, 160, 155, 175, 165, 180, 195, 185, 210, 205, 225, 235, 220, 245]
};

let currentChartRange = '7d';
let activeTab = 'overview';
let activeTheme = localStorage.getItem('novadash_theme') || 'dark';
let forecastActive = false;

document.addEventListener('DOMContentLoaded', () => {
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    initSidebarToggle();
    initTabRouting();
    initThemeManager();
    initCRUD();
    initTelemetryChart();
    
    // Setup AI Forecast button
    const btnForecast = document.getElementById('btn-ai-forecast');
    if (btnForecast) {
        btnForecast.addEventListener('click', toggleAIForecast);
    }
    
    // Simulate live CPU Load fluctuations
    setInterval(() => {
        const cpuMetric = document.getElementById('cpu-load-metric');
        if (cpuMetric) {
            const randCpu = (10 + Math.random() * 15).toFixed(1);
            cpuMetric.textContent = `${randCpu}%`;
        }
    }, 4000);
});

// 1. Theme Manager
function initThemeManager() {
    const btnDark = document.getElementById('theme-dark');
    const btnLight = document.getElementById('theme-light');
    const btnSystem = document.getElementById('theme-system');
    
    function applyTheme(theme) {
        activeTheme = theme;
        localStorage.setItem('novadash_theme', theme);
        
        // Remove existing theme classes
        document.body.classList.remove('dark-theme', 'light-theme');
        
        // Setup Active Class on Buttons
        [btnDark, btnLight, btnSystem].forEach(btn => {
            if (btn) btn.classList.remove('active');
        });
        
        let resolvedTheme = theme;
        if (theme === 'system') {
            if (btnSystem) btnSystem.classList.add('active');
            resolvedTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        } else {
            if (theme === 'dark' && btnDark) btnDark.classList.add('active');
            if (theme === 'light' && btnLight) btnLight.classList.add('active');
        }
        
        document.body.classList.add(`${resolvedTheme}-theme`);
    }
    
    if (btnDark) btnDark.addEventListener('click', () => applyTheme('dark'));
    if (btnLight) btnLight.addEventListener('click', () => applyTheme('light'));
    if (btnSystem) btnSystem.addEventListener('click', () => applyTheme('system'));
    
    // Apply default on load
    applyTheme(activeTheme);
    
    // Listen to OS system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (activeTheme === 'system') applyTheme('system');
    });
}

// 2. Sidebar Navigation Router
function initTabRouting() {
    const menuItems = document.querySelectorAll('.sidebar-menu .menu-item');
    const tabTitle = document.getElementById('current-tab-title');
    
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active style classes
            menuItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            
            // Hide all tab viewports
            document.querySelectorAll('.tab-viewport').forEach(view => {
                view.classList.add('d-none');
            });
            
            const targetTab = item.getAttribute('data-tab');
            activeTab = targetTab;
            
            // Show target viewport
            const viewport = document.getElementById(`viewport-${targetTab}`);
            if (viewport) viewport.classList.remove('d-none');
            
            // Update titles
            if (tabTitle) {
                tabTitle.textContent = item.querySelector('span').textContent;
            }
            
            // If returning to overview tab, redraw charts
            if (targetTab === 'overview') {
                setTimeout(drawTelemetryChart, 100);
            }
            
            // Close mobile sidebar if open
            const sidebar = document.getElementById('sidebar');
            if (sidebar) sidebar.classList.remove('active');
        });
    });
}

// Mobile sidebar Toggle
function initSidebarToggle() {
    const toggleBtn = document.getElementById('dash-menu-toggle');
    const sidebar = document.getElementById('sidebar');
    
    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            sidebar.classList.toggle('active');
        });
        
        // Click outside closes sidebar
        document.addEventListener('click', (e) => {
            if (sidebar.classList.contains('active') && !sidebar.contains(e.target) && e.target !== toggleBtn) {
                sidebar.classList.remove('active');
            }
        });
    }
}

// 3. Telemetry Vector Chart (SVG Renderer)
function initTelemetryChart() {
    const tabs = document.querySelectorAll('.chart-tab');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentChartRange = tab.getAttribute('data-chart-range');
            drawTelemetryChart();
        });
    });
    
    drawTelemetryChart();
    window.addEventListener('resize', drawTelemetryChart);
}

function drawTelemetryChart() {
    const svg = document.getElementById('traffic-svg');
    const linePath = document.getElementById('chart-line-path');
    const areaPath = document.getElementById('chart-area-path');
    const forecastPath = document.getElementById('chart-forecast-path');
    const gridGroup = document.getElementById('chart-grid-lines');
    const dotsGroup = document.getElementById('chart-dots');
    
    if (!svg || !linePath || !areaPath) return;
    
    const data = chartData[currentChartRange];
    const width = svg.clientWidth || 600;
    const height = 200;
    const paddingX = 40;
    const paddingY = 30;
    
    const pointsCount = data.length;
    let points = [];
    let forecastPoints = [];
    
    if (forecastActive) {
        const mainRatio = 0.72;
        const mainWidth = (width - paddingX * 2) * mainRatio;
        const forecastWidth = (width - paddingX * 2) * (1 - mainRatio);
        
        const lastVal = data[data.length - 1];
        // Generate simulated growth values for forecasting
        const forecastData = [
            lastVal * 1.06,
            lastVal * 1.12,
            lastVal * 1.20
        ];
        
        const combinedMax = Math.max(...data, ...forecastData) * 1.1;
        
        // Calculate main points
        points = data.map((val, index) => {
            const x = paddingX + (index / (pointsCount - 1)) * mainWidth;
            const y = height - paddingY - (val / combinedMax) * (height - paddingY * 2);
            return { x, y, val };
        });
        
        // Calculate forecast points starting from the last main point
        const startPoint = points[points.length - 1];
        forecastPoints = [startPoint];
        
        forecastData.forEach((val, index) => {
            const x = paddingX + mainWidth + ((index + 1) / forecastData.length) * forecastWidth;
            const y = height - paddingY - (val / combinedMax) * (height - paddingY * 2);
            forecastPoints.push({ x, y, val, isForecast: true });
        });
    } else {
        const maxVal = Math.max(...data) * 1.1;
        points = data.map((val, index) => {
            const x = paddingX + (index / (pointsCount - 1)) * (width - paddingX * 2);
            const y = height - paddingY - (val / maxVal) * (height - paddingY * 2);
            return { x, y, val };
        });
    }
    
    // Draw Grid Lines (Vertical columns)
    gridGroup.innerHTML = '';
    
    // In forecast mode, draw lines for all points including forecast
    const gridPoints = forecastActive ? [...points, ...forecastPoints.slice(1)] : points;
    gridPoints.forEach((pt, idx) => {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', pt.x);
        line.setAttribute('y1', paddingY);
        line.setAttribute('x2', pt.x);
        line.setAttribute('y2', height - paddingY);
        if (pt.isForecast) {
            line.setAttribute('stroke-dasharray', '2,2');
            line.setAttribute('stroke', 'rgba(6, 182, 212, 0.15)');
        }
        gridGroup.appendChild(line);
    });
    
    // Build path commands for main line (Cubic Bezier curve strings)
    let lineD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i];
        const p1 = points[i+1];
        const cpX1 = p0.x + (p1.x - p0.x) / 2;
        const cpY1 = p0.y;
        const cpX2 = p0.x + (p1.x - p0.x) / 2;
        const cpY2 = p1.y;
        lineD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }
    
    linePath.setAttribute('d', lineD);
    
    // Closed shape for filled gradient area
    const areaD = `${lineD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;
    areaPath.setAttribute('d', areaD);
    
    // Build path commands for forecast line
    if (forecastActive && forecastPoints.length > 0) {
        let forecastD = `M ${forecastPoints[0].x} ${forecastPoints[0].y}`;
        for (let i = 0; i < forecastPoints.length - 1; i++) {
            const p0 = forecastPoints[i];
            const p1 = forecastPoints[i+1];
            const cpX1 = p0.x + (p1.x - p0.x) / 2;
            const cpY1 = p0.y;
            const cpX2 = p0.x + (p1.x - p0.x) / 2;
            const cpY2 = p1.y;
            forecastD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
        }
        if (forecastPath) {
            forecastPath.setAttribute('d', forecastD);
            forecastPath.classList.remove('d-none');
        }
    } else {
        if (forecastPath) forecastPath.classList.add('d-none');
    }
    
    // Draw interactive points hover dots
    dotsGroup.innerHTML = '';
    const allDots = forecastActive ? [...points, ...forecastPoints.slice(1)] : points;
    
    allDots.forEach((pt, idx) => {
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.style.cursor = 'pointer';
        
        // Invisible larger hover circle
        const hoverCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        hoverCircle.setAttribute('cx', pt.x);
        hoverCircle.setAttribute('cy', pt.y);
        hoverCircle.setAttribute('r', 16);
        hoverCircle.setAttribute('fill', 'transparent');
        
        // Visible small glow circle
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', pt.x);
        circle.setAttribute('cy', pt.y);
        circle.setAttribute('r', pt.isForecast ? 4 : 5);
        
        const mainColor = pt.isForecast ? '#06b6d4' : '#a78bfa';
        circle.setAttribute('fill', mainColor);
        circle.setAttribute('stroke', 'hsl(var(--bg-base))');
        circle.setAttribute('stroke-width', 2);
        circle.style.transition = 'r 0.2s, fill 0.2s';
        
        group.appendChild(hoverCircle);
        group.appendChild(circle);
        
        // Hover effects
        group.addEventListener('mouseenter', () => {
            circle.setAttribute('r', 8);
            circle.setAttribute('fill', pt.isForecast ? '#a78bfa' : '#06b6d4');
        });
        
        group.addEventListener('mouseleave', () => {
            circle.setAttribute('r', pt.isForecast ? 4 : 5);
            circle.setAttribute('fill', mainColor);
        });
        
        dotsGroup.appendChild(group);
    });
}

// AI Forecasting Interaction Logic
function toggleAIForecast() {
    const reportCard = document.getElementById('ai-forecast-report');
    const forecastPath = document.getElementById('chart-forecast-path');
    const forecastBtn = document.getElementById('btn-ai-forecast');
    
    if (!reportCard || !forecastBtn || !forecastPath) return;
    
    forecastActive = !forecastActive;
    
    if (forecastActive) {
        forecastBtn.classList.add('active');
        forecastBtn.querySelector('span').textContent = 'Hide Forecast';
        forecastPath.classList.remove('d-none');
        reportCard.classList.remove('d-none');
        
        // Dynamic analysis simulation
        generateForecastReport();
    } else {
        forecastBtn.classList.remove('active');
        forecastBtn.querySelector('span').textContent = 'AI Forecast';
        forecastPath.classList.add('d-none');
        reportCard.classList.add('d-none');
    }
    
    drawTelemetryChart();
}

function generateForecastReport() {
    const textEl = document.getElementById('ai-forecast-text');
    const bulletsEl = document.getElementById('ai-forecast-bullets');
    if (!textEl || !bulletsEl) return;
    
    const is30d = currentChartRange === '30d';
    
    textEl.innerHTML = `<strong>ML Regression Analytics:</strong> Based on the preceding ${is30d ? '30' : '7'}-day trend matrix, our predictive model projects a strong upward inflection for the upcoming cycle. Expected growth coefficient of <strong>+18.4%</strong> with 94.2% confidence interval.`;
    
    const bullets = is30d ? [
        `<strong>Revenue Velocity:</strong> Projections indicate crossing the $55,000 threshold within 12 days.`,
        `<strong>Inbound Traffic peak:</strong> Expect a server load surge around Tuesday (approx 19.8% CPU load) due to seasonal ad campaigns.`,
        `<strong>Conversion Optimizer:</strong> Recommending promotional banners targeting checkout latency reductions.`
    ] : [
        `<strong>Inbound Growth:</strong> Projected workspace traffic to increase from 145 to 182 daily signups.`,
        `<strong>Engagement spike:</strong> Active users are expected to grow by +12% by end of week.`,
        `<strong>Infrastructure note:</strong> Server load stability is projected to remain green. No scaling required.`
    ];
    
    bulletsEl.innerHTML = bullets.map(b => `<li>${b}</li>`).join('');
}

// 4. CRUD directory Console
function initCRUD() {
    const tableBody = document.getElementById('user-table-body');
    const searchInput = document.getElementById('user-search');
    const addBtn = document.getElementById('btn-add-user');
    const modal = document.getElementById('user-modal-overlay');
    const modalClose = document.getElementById('modal-close');
    const userForm = document.getElementById('user-form');
    
    // Initial render
    renderUserTable();
    
    // Search listener
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            renderUserTable(searchInput.value);
        });
    }
    
    // Modal controls
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            openUserModal();
        });
    }
    
    if (modalClose) {
        modalClose.addEventListener('click', () => {
            closeUserModal();
        });
    }
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeUserModal();
        });
    }
    
    // Form submission (Save / Update)
    if (userForm) {
        userForm.addEventListener('submit', (e) => {
            e.preventDefault();
            saveUser();
        });
    }
}

function renderUserTable(search = '') {
    const tableBody = document.getElementById('user-table-body');
    const metricCount = document.getElementById('total-users-metric');
    if (!tableBody) return;
    
    let filtered = users.filter(u => 
        u.name.toLowerCase().includes(search.toLowerCase()) || 
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        u.role.toLowerCase().includes(search.toLowerCase())
    );
    
    if (metricCount) {
        metricCount.textContent = users.length;
    }
    
    if (filtered.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 3rem 0; color: hsl(var(--text-muted));">
                    No users match your criteria.
                </td>
            </tr>
        `;
        return;
    }
    
    tableBody.innerHTML = filtered.map(user => `
        <tr>
            <td>
                <div class="user-cell">
                    <div class="user-avatar-text">${user.name.split(' ').map(n=>n[0]).join('')}</div>
                    <div class="user-info-text">
                        <span class="user-name">${user.name}</span>
                        <span class="user-email">${user.email}</span>
                    </div>
                </div>
            </td>
            <td>
                <span style="font-weight: 500;">${user.role}</span>
            </td>
            <td>
                <span class="status-badge ${user.status.toLowerCase() === 'active' ? 'active' : 'inactive'}">${user.status}</span>
            </td>
            <td>
                <span style="font-family: var(--font-mono); font-size: 0.8rem; color: hsl(var(--text-muted));">${user.joined}</span>
            </td>
            <td class="actions-col">
                <div class="actions-cell">
                    <button class="btn-icon" onclick="editUser(${user.id})" aria-label="Edit user">
                        <i data-lucide="edit-2"></i>
                    </button>
                    <button class="btn-icon delete" onclick="deleteUser(${user.id})" aria-label="Delete user">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    lucide.createIcons();
}

function syncUsers() {
    localStorage.setItem('novadash_users', JSON.stringify(users));
}

// Modal open helper
function openUserModal(userId = null) {
    const modal = document.getElementById('user-modal-overlay');
    const modalTitle = document.getElementById('modal-title');
    const submitBtn = document.getElementById('btn-modal-submit');
    const form = document.getElementById('user-form');
    
    form.reset();
    document.getElementById('user-id-field').value = '';
    
    if (userId) {
        // Edit Mode
        const user = users.find(u => u.id === userId);
        if (!user) return;
        
        modalTitle.textContent = "Edit Account Settings";
        submitBtn.querySelector('span').textContent = "Save Changes";
        
        document.getElementById('user-id-field').value = user.id;
        document.getElementById('user-name').value = user.name;
        document.getElementById('user-email').value = user.email;
        document.getElementById('user-role').value = user.role;
        document.getElementById('user-status').value = user.status;
    } else {
        // Create Mode
        modalTitle.textContent = "Create New Account";
        submitBtn.querySelector('span').textContent = "Add User Account";
    }
    
    modal.classList.add('active');
}

function closeUserModal() {
    const modal = document.getElementById('user-modal-overlay');
    if (modal) modal.classList.remove('active');
}

// Save User (Create or Update)
function saveUser() {
    const idVal = document.getElementById('user-id-field').value;
    const nameVal = document.getElementById('user-name').value;
    const emailVal = document.getElementById('user-email').value;
    const roleVal = document.getElementById('user-role').value;
    const statusVal = document.getElementById('user-status').value;
    
    if (idVal) {
        // Edit Update
        const user = users.find(u => u.id === parseInt(idVal));
        if (user) {
            user.name = nameVal;
            user.email = emailVal;
            user.role = roleVal;
            user.status = statusVal;
        }
    } else {
        // New Account
        const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
        const today = new Date().toISOString().split('T')[0];
        users.push({
            id: newId,
            name: nameVal,
            email: emailVal,
            role: roleVal,
            status: statusVal,
            joined: today
        });
    }
    
    syncUsers();
    renderUserTable();
    closeUserModal();
}

window.editUser = function(userId) {
    openUserModal(userId);
};

window.deleteUser = function(userId) {
    if (confirm("Are you sure you want to remove this user from the workspace directory?")) {
        users = users.filter(u => u.id !== userId);
        syncUsers();
        renderUserTable();
    }
};
