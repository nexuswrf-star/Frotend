// js/utils.js - Shared Utilities & Mock Data

// ==================== CONSTANTS & CONFIG ====================
const CONFIG = {
    TOKEN_KEY: 'beulrock_token',
    TOAST_DURATION: 3000
};

// ==================== MOCK DATA (DATABASE SIMULATION) ====================
// Data ini dipakai oleh dashboard, games, dan scripts agar konsisten
export const MOCK_DB = {
    users: [
        { id: 1, username: 'admin', password: 'admin', role: 'admin', tier: 'ultimate' },
        { id: 2, username: 'beulrock', password: 'password', role: 'user', tier: 'premium' },
        { id: 3, username: 'demo', password: 'demo', role: 'user', tier: 'basic' }
    ],
    games: [
        { id: 1, name: 'Blox Fruits', players: 15420, max_players: 50000, status: 'online', backdoor: true, image: 'linear-gradient(135deg, #3b82f6, #2563eb)' },
        { id: 2, name: 'Pet Simulator 99', players: 8900, max_players: 20000, status: 'online', backdoor: true, image: 'linear-gradient(135deg, #f59e0b, #d97706)' },
        { id: 3, name: 'Brookhaven RP', players: 45000, max_players: 100000, status: 'online', backdoor: false, image: 'linear-gradient(135deg, #10b981, #059669)' },
        { id: 4, name: 'Tower of Hell', players: 1200, max_players: 5000, status: 'online', backdoor: false, image: 'linear-gradient(135deg, #ef4444, #b91c1c)' },
        { id: 5, name: 'Da Hood', players: 12000, max_players: 25000, status: 'online', backdoor: true, image: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' },
        { id: 6, name: 'Murder Mystery 2', players: 5600, max_players: 10000, status: 'online', backdoor: true, image: 'linear-gradient(135deg, #6366f1, #4f46e5)' },
        { id: 7, name: 'Adopt Me!', players: 15000, max_players: 40000, status: 'offline', backdoor: false, image: 'linear-gradient(135deg, #ec4899, #db2777)' },
        { id: 8, name: 'Arsenal', players: 3200, max_players: 5000, status: 'online', backdoor: false, image: 'linear-gradient(135deg, #64748b, #475569)' },
        { id: 9, name: 'Blox Fruits (PVP)', players: 4500, max_players: 10000, status: 'online', backdoor: true, image: 'linear-gradient(135deg, #dc2626, #991b1b)' },
    ],
    scripts: [
        { id: 1, title: "Dark Dex", description: "Advanced decompiler and script explorer.", content: "loadstring(game:HttpGet('...'))()", verified: true, author: "Beulrock Team" },
        { id: 2, title: "Remote Spy", description: "Monitor and spoof remote fire events.", content: "print('Spy loaded')", verified: true, author: "Beulrock Team" },
        { id: 3, title: "My Farm Script", description: "Auto farm for private game.", content: "-- Farm logic here", verified: false, author: "User" }
    ]
};

// ==================== 1. AUTHENTICATION ====================

export function getToken() {
    return localStorage.getItem(CONFIG.TOKEN_KEY);
}

export function setToken(token) {
    localStorage.setItem(CONFIG.TOKEN_KEY, token);
}

export function removeToken() {
    localStorage.removeItem(CONFIG.TOKEN_KEY);
}

export function isLoggedIn() {
    return !!getToken();
}

// Cek user login (mengembalikan data user jika ada)
export function getCurrentUser() {
    const token = getToken();
    if (token) {
        // Di production nanti, decode JWT token.
        // Di sini kita mock logic simple
        return { username: 'BeulrockUser', tier: 'Premium', id: 882 };
    }
    return null;
}

// Paksa Redirect jika belum login (Guard Clause)
export function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
    }
}

// Logout Action
export function logout() {
    removeToken();
    window.location.href = 'login.html';
}

// Login Simulation
export function login(username, password) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = MOCK_DB.users.find(u => u.username === username && u.password === password);
            if (user) {
                setToken(`mock_token_${user.username}_${Date.now()}`);
                resolve({ success: true, user });
            } else {
                reject({ success: false, message: 'Invalid username or password' });
            }
        }, 1000); // Simulasi delay jaringan
    });
}

// ==================== 2. UI UTILITIES (Toast & Format) ====================

// Toast Notification System (Global)
export function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    
    // Buat container otomatis jika belum ada (misal di halaman Login)
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.cssText = `
            position: fixed; top: 24px; right: 24px; z-index: 9999;
            display: flex; flex-direction: column; gap: 10px;
        `;
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    
    // Warna berdasarkan tema merah
    const color = type === 'success' ? '#10b981' : (type === 'error' ? '#ef4444' : '#f59e0b');
    
    toast.style.cssText = `
        background: rgba(20, 20, 23, 0.95);
        backdrop-filter: blur(10px);
        border-left: 4px solid ${color};
        padding: 16px 24px;
        border-radius: 8px;
        color: white;
        box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        display: flex; align-items: center; gap: 10px;
        font-size: 0.9rem;
        font-family: 'Inter', sans-serif;
        min-width: 250px;
        animation: slideIn 0.3s forwards;
    `;

    const icon = type === 'success' ? '✔' : (type === 'error' ? '✖' : '⚠');
    toast.innerHTML = `<span style="font-weight:bold; color:${color}">${icon}</span> ${message}`;

    container.appendChild(toast);

    // Hapus otomatis
    setTimeout(() => {
        toast.style.transition = 'all 0.3s ease';
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, CONFIG.TOAST_DURATION);
}

// Format Angka (Currency)
export function formatCurrency(num) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
}

// Format Angka Ribuan (1,000)
export function formatNumber(num) {
    return new Intl.NumberFormat('en-US').format(num);
}

// Helper Escape HTML (Anti XSS)
export function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.innerText = str;
    return div.innerHTML;
}

// Inject CSS Animation untuk Toast jika belum ada
const styleSheet = document.createElement("style");
styleSheet.innerText = `
    @keyframes slideIn { 
        from { transform: translateX(100%); opacity: 0; } 
        to { transform: translateX(0); opacity: 1; } 
    }
`;
document.head.appendChild(styleSheet);

// ==================== 3. MOCK API (Simulasi Backend) ====================
export const api = {
    // Get Games List
    gamesList: () => MOCK_DB.games,

    // Get Script List
    scriptsList: () => MOCK_DB.scripts,

    // User Data
    getUserProfile: () => {
        const user = getCurrentUser();
        return {
            ...user,
            referral_balance: 15.50,
            referrals_count: 12,
            plan_expires: 'Dec 31, 2025'
        };
    },

    // Simulasi Join Game
    joinGame: (gameId) => {
        const game = MOCK_DB.games.find(g => g.id === gameId);
        return {
            success: true,
            message: `Successfully connected to ${game.name}`,
            backdoor_active: game.backdoor,
            payload: "loadstring(game:HttpGet('https://beulrock.com/b/hub.lua'))()"
        };
    },

    // Simulasi Execute Script
    executeScript: (code) => {
        return {
            success: true,
            output: `Output:\n${code}\n\nScript executed successfully.`,
            timestamp: new Date().toISOString()
        };
    },

    // Redeem Key
    redeemKey: (key) => {
        if (key === 'ULTIMATE-2024' || key === 'PREMIUM-2024') {
            return { success: true, tier: 'Premium', new_balance: 100.00 };
        }
        return { success: false, message: 'Invalid License Key' };
    }
};