// js/utils.js - Helper functions untuk semua halaman

// Token management
export function getToken() { return localStorage.getItem('token'); }
export function setToken(token) { localStorage.setItem('token', token); }
export function removeToken() { localStorage.removeItem('token'); }

// Cek login, redirect jika belum
export function requireAuth() {
    if (!getToken() && !window.location.pathname.includes('login') && !window.location.pathname.includes('register')) {
        window.location.href = '/login.html';
    }
}

// Logout
export function logout() {
    removeToken();
    window.location.href = '/login.html';
}

// Mock API (sementara, nanti ganti dengan fetch asli)
export const api = {
    login: (username, password) => {
        if (username === 'admin' && password === 'admin123') {
            return { success: true, token: 'mock-jwt-admin', role: 'admin', username };
        } else if (username && password) {
            return { success: true, token: 'mock-jwt-user', role: 'user', username };
        }
        return { success: false, error: 'Invalid credentials' };
    },
    register: (username, email, password, referral) => {
        return { success: true, token: 'mock-jwt-user', username };
    },
    whitelistStatus: () => ({ active: true, tier: 'basic' }),
    redeemKey: (key) => {
        if (key === 'ULTIMATE-2024') return { success: true, tier: 'ultimate' };
        if (key === 'PREMIUM-2024') return { success: true, tier: 'premium' };
        return { success: false, error: 'Invalid key' };
    },
    referralInfo: () => ({ code: 'REF123', balance: 10, referred_count: 2, referral_link: 'https://beulrock.com/ref/REF123' }),
    adminStats: () => ({ totalUsers: 123, totalWhitelist: 98, totalKeys: 45 }),
    adminUsers: () => ([{ id: 1, username: 'admin', role: 'admin' }, { id: 2, username: 'testuser', role: 'user' }]),
    generateKey: (tier, quantity) => ({ success: true, keys: [`${tier.toUpperCase()}-KEY1`, `${tier.toUpperCase()}-KEY2`] }),
    gamesList: () => ([
        { id: 1, name: 'Blox Fruits', backdoor_installed: true, current_players: 1500, max_players: 5000 },
        { id: 2, name: 'Pet Simulator 99', backdoor_installed: true, current_players: 2000, max_players: 4000 },
        { id: 3, name: 'Brookhaven RP', backdoor_installed: false, current_players: 3000, max_players: 10000 }
    ]),
    joinGame: (gameId) => ({ success: true, message: 'Joined game!', backdoor_active: true, payload: '-- Backdoor injected' }),
    executeScript: (script) => ({ success: true, output: 'Script executed successfully (simulated)' })
};