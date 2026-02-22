// Configuración de la API
const API_BASE_URL = 'http://localhost:5000/api';
const WS_URL = 'http://localhost:5000/hubs/mining';

// Estado de la aplicación
let authToken = localStorage.getItem('authToken');
let currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
let signalRConnection = null;

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    initializeSignalR();
    updateTime();
    setInterval(updateTime, 1000);
});

// Verificar autenticación
function checkAuth() {
    if (!authToken) {
        showLoginModal();
    } else {
        loadMiningData();
        setupAutoRefresh();
    }
}

// Modal de Login
function showLoginModal() {
    const modal = document.createElement('div');
    modal.className = 'login-modal';
    modal.innerHTML = `
        <div class="login-modal-content">
            <h2>Iniciar Sesión</h2>
            <form id="loginForm">
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="loginEmail" required value="admin@coinbox.com">
                </div>
                <div class="form-group">
                    <label>Contraseña</label>
                    <input type="password" id="loginPassword" required value="Admin123!">
                </div>
                <button type="submit" class="btn-primary">Iniciar Sesión</button>
            </form>
            <div id="loginError" class="error-message" style="display: none;"></div>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        await login(email, password);
    });
}

// Login
async function login(email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        if (!response.ok) {
            const error = await response.json();
            document.getElementById('loginError').textContent = error.message || 'Error al iniciar sesión';
            document.getElementById('loginError').style.display = 'block';
            return;
        }

        const data = await response.json();
        authToken = data.token;
        currentUser = {
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            role: data.role
        };

        localStorage.setItem('authToken', authToken);
        localStorage.setItem('currentUser', JSON.stringify(currentUser));

        document.querySelector('.login-modal').remove();
        updateUserDisplay();
        loadMiningData();
        initializeSignalR();
    } catch (error) {
        console.error('Error en login:', error);
        document.getElementById('loginError').textContent = 'Error de conexión';
        document.getElementById('loginError').style.display = 'block';
    }
}

// Logout
function logout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    if (signalRConnection) {
        signalRConnection.stop();
    }
    location.reload();
}

// Actualizar display de usuario
function updateUserDisplay() {
    const userMenuName = document.getElementById('userMenuName');
    const userMenuRole = document.getElementById('userMenuRole');
    
    if (userMenuName && userMenuRole && currentUser) {
        userMenuName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
        userMenuRole.textContent = currentUser.role;
    }
    
    // Configurar menú de usuario
    const userMenuButton = document.getElementById('userMenuButton');
    const userMenuDropdown = document.getElementById('userMenuDropdown');
    
    if (userMenuButton && userMenuDropdown) {
        userMenuButton.addEventListener('click', (e) => {
            e.stopPropagation();
            userMenuDropdown.style.display = userMenuDropdown.style.display === 'none' ? 'block' : 'none';
        });
        
        document.addEventListener('click', () => {
            userMenuDropdown.style.display = 'none';
        });
    }
}

// Inicializar SignalR
function initializeSignalR() {
    if (!authToken) return;

    // Nota: Necesitarías incluir el cliente SignalR
    // <script src="https://cdn.jsdelivr.net/npm/@microsoft/signalr@8.0.0/dist/browser/signalr.min.js"></script>
    
    // Por ahora usamos polling, pero aquí iría la conexión SignalR
    console.log('SignalR se inicializaría aquí con el token:', authToken);
}

// Cargar datos de minería
async function loadMiningData() {
    if (!authToken) return;

    try {
        const response = await fetch(`${API_BASE_URL}/mining/data`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.status === 401) {
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error('Error al cargar datos');
        }

        const data = await response.json();
        renderStats(data);
        renderMinersTable(data.miners);
        renderPools(data.pools);
        updateCharts(data);
    } catch (error) {
        console.error('Error al cargar datos:', error);
    }
}

// Auto-refresh
function setupAutoRefresh() {
    setInterval(() => {
        if (authToken) {
            loadMiningData();
        }
    }, 3000);
}

// Renderizar estadísticas
function renderStats(data) {
    const statsGrid = document.getElementById('statsGrid');
    if (!statsGrid) return;

    const activeMiners = data.miners.filter(m => m.status === 'active').length;
    const totalHashrate = data.miners.reduce((sum, m) => sum + m.hashrate, 0);

    statsGrid.innerHTML = `
        <div class="stat-card">
            <div class="stat-card-header">
                <div class="stat-icon blue">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                    </svg>
                </div>
                <span class="stat-change">+5.2%</span>
            </div>
            <div class="stat-title">Hashrate Total</div>
            <div class="stat-value">${totalHashrate.toLocaleString('es-AR', { maximumFractionDigits: 0 })} TH/s</div>
        </div>
        <div class="stat-card">
            <div class="stat-card-header">
                <div class="stat-icon green">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect>
                        <line x1="9" y1="9" x2="15" y2="9"></line>
                        <line x1="9" y1="15" x2="15" y2="15"></line>
                        <line x1="12" y1="3" x2="12" y2="21"></line>
                    </svg>
                </div>
                <span class="stat-change">${activeMiners} activos</span>
            </div>
            <div class="stat-title">Miners Activos</div>
            <div class="stat-value">${data.activeMiners}</div>
        </div>
        <div class="stat-card">
            <div class="stat-card-header">
                <div class="stat-icon yellow">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="12" y1="1" x2="12" y2="23"></line>
                        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                    </svg>
                </div>
                <span class="stat-change">+12.5%</span>
            </div>
            <div class="stat-title">Ganancias Totales</div>
            <div class="stat-value">${data.totalEarnings.toFixed(6)} BTC</div>
        </div>
        <div class="stat-card">
            <div class="stat-card-header">
                <div class="stat-icon purple">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
                        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path>
                        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
                    </svg>
                </div>
                <span class="stat-change">${data.pools.length} pools</span>
            </div>
            <div class="stat-title">Hashrate Pool</div>
            <div class="stat-value">${data.poolHashrate.toLocaleString('es-AR', { maximumFractionDigits: 0 })} TH/s</div>
        </div>
    `;

    document.getElementById('totalHashrate').textContent = `${totalHashrate.toFixed(0)} TH/s`;
    const avgTemp = data.miners.length > 0 
        ? data.miners.reduce((sum, m) => sum + m.temperature, 0) / data.miners.length 
        : 0;
    document.getElementById('avgTemperature').textContent = `${avgTemp.toFixed(1)}°C`;
}

// Renderizar tabla de mineros
function renderMinersTable(miners) {
    const tbody = document.getElementById('minersTableBody');
    if (!tbody) return;

    tbody.innerHTML = miners.map(miner => {
        const statusClass = miner.status === 'active' ? 'active' : 
                           miner.status === 'inactive' ? 'inactive' : 'error';
        const statusText = miner.status === 'active' ? 'Activo' : 
                          miner.status === 'inactive' ? 'Inactivo' : 'Error';
        const tempClass = miner.temperature >= 80 ? 'temp-danger' : 
                         miner.temperature >= 70 ? 'temp-warning' : 'temp-normal';
        
        return `
            <tr>
                <td>
                    <span class="status-badge ${statusClass}">${statusText}</span>
                </td>
                <td>
                    <div style="font-weight: 500;">${miner.name}</div>
                    <div style="font-size: 12px; color: var(--dark-400);">${miner.model || 'N/A'}</div>
                </td>
                <td style="font-weight: 500;">${miner.hashrate.toFixed(0)} TH/s</td>
                <td>
                    <div class="${tempClass}" style="font-weight: 500;">${miner.temperature.toFixed(1)}°C</div>
                    ${miner.temperature >= 80 ? '<div style="font-size: 12px; color: var(--red-400); margin-top: 4px;">⚠️ Alta temperatura</div>' : ''}
                </td>
                <td>${miner.pool || 'Sin pool'}</td>
                <td>
                    <div style="font-weight: 500;">${miner.uptime.toFixed(0)}%</div>
                    <div class="uptime-bar">
                        <div class="uptime-fill" style="width: ${miner.uptime}%"></div>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Renderizar pools
function renderPools(pools) {
    const poolsGrid = document.getElementById('poolsGrid');
    if (!poolsGrid) return;

    poolsGrid.innerHTML = pools.map(pool => {
        const progress = Math.min((pool.hashrate / 500) * 100, 100);
        return `
            <div class="pool-card">
                <div class="pool-header">
                    <div class="pool-name">${pool.name}</div>
                    <div class="pool-status">${pool.isActive ? 'Activo' : 'Inactivo'}</div>
                </div>
                <div class="pool-stats">
                    <div class="pool-stat">
                        <div class="pool-stat-label">Hashrate</div>
                        <div class="pool-stat-value">${pool.hashrate.toFixed(0)} TH/s</div>
                    </div>
                    <div class="pool-stat">
                        <div class="pool-stat-label">Workers</div>
                        <div class="pool-stat-value">${pool.workers}</div>
                    </div>
                </div>
                <div class="pool-earnings">
                    <div class="pool-earnings-label">Ganancias</div>
                    <div class="pool-earnings-value">${pool.earnings.toFixed(6)} BTC</div>
                </div>
                <div class="pool-wallet">
                    <div class="pool-wallet-header">
                        <div class="pool-wallet-label">Billetera</div>
                        <div class="wallet-actions">
                            <button class="wallet-action" onclick="copyWallet('${pool.walletAddress}', '${pool.id}')" title="Copiar">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                </svg>
                            </button>
                            <button class="wallet-action" title="Ver en explorador">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                                    <polyline points="15 3 21 3 21 9"></polyline>
                                    <line x1="10" y1="14" x2="21" y2="3"></line>
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div class="wallet-address" id="wallet-${pool.id}">${pool.walletAddress}</div>
                    <div id="copied-${pool.id}" class="wallet-copied" style="display: none;">✓ Copiado al portapapeles</div>
                </div>
                <div>
                    <div class="progress-info">
                        <div class="progress-label">Rendimiento</div>
                        <div class="progress-percentage">${progress.toFixed(0)}%</div>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Actualizar gráficos
let hashrateChart = null;
let temperatureChart = null;

function updateCharts(data) {
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
    
    const miners = data.miners.slice(0, 3);
    
    if (!hashrateChart) {
        initializeCharts();
    }
    
    // Actualizar gráfico de hashrate
    if (hashrateChart) {
        hashrateChart.data.labels.push(timeLabel);
        hashrateChart.data.datasets[0].data.push(miners[0]?.hashrate || 0);
        hashrateChart.data.datasets[1].data.push(miners[1]?.hashrate || 0);
        hashrateChart.data.datasets[2].data.push(miners[2]?.hashrate || 0);
        
        if (hashrateChart.data.labels.length > 10) {
            hashrateChart.data.labels.shift();
            hashrateChart.data.datasets.forEach(dataset => dataset.data.shift());
        }
        hashrateChart.update('none');
    }
    
    // Actualizar gráfico de temperatura
    if (temperatureChart) {
        temperatureChart.data.labels.push(timeLabel);
        temperatureChart.data.datasets[0].data.push(miners[0]?.temperature || 0);
        temperatureChart.data.datasets[1].data.push(miners[1]?.temperature || 0);
        temperatureChart.data.datasets[2].data.push(miners[2]?.temperature || 0);
        
        if (temperatureChart.data.labels.length > 10) {
            temperatureChart.data.labels.shift();
            temperatureChart.data.datasets.forEach(dataset => dataset.data.shift());
        }
        temperatureChart.update('none');
    }
}

function initializeCharts() {
    const hashrateCtx = document.getElementById('hashrateChart')?.getContext('2d');
    const tempCtx = document.getElementById('temperatureChart')?.getContext('2d');
    
    if (hashrateCtx) {
        hashrateChart = new Chart(hashrateCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Miner 1',
                        data: [],
                        borderColor: 'rgb(59, 130, 246)',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Miner 2',
                        data: [],
                        borderColor: 'rgb(139, 92, 246)',
                        backgroundColor: 'rgba(139, 92, 246, 0.1)',
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Miner 3',
                        data: [],
                        borderColor: 'rgb(16, 185, 129)',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        fill: true,
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#94a3b8' } }
                },
                scales: {
                    x: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } },
                    y: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' }, title: { display: true, text: 'TH/s', color: '#94a3b8' } }
                }
            }
        });
    }
    
    if (tempCtx) {
        temperatureChart = new Chart(tempCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Miner 1',
                        data: [],
                        borderColor: 'rgb(239, 68, 68)',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Miner 2',
                        data: [],
                        borderColor: 'rgb(245, 158, 11)',
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Miner 3',
                        data: [],
                        borderColor: 'rgb(16, 185, 129)',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        fill: true,
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#94a3b8' } }
                },
                scales: {
                    x: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } },
                    y: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' }, title: { display: true, text: '°C', color: '#94a3b8' } }
                }
            }
        });
    }
}

// Copiar billetera
window.copyWallet = function(wallet, poolId) {
    navigator.clipboard.writeText(wallet).then(() => {
        const copiedMsg = document.getElementById(`copied-${poolId}`);
        if (copiedMsg) {
            copiedMsg.style.display = 'block';
            setTimeout(() => {
                copiedMsg.style.display = 'none';
            }, 2000);
        }
    });
};

// Actualizar hora
function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit'
    });
    const timeDisplay = document.getElementById('timeDisplay');
    if (timeDisplay) {
        timeDisplay.textContent = timeString;
    }
}
