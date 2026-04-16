// js/games.js
// Import utilities (Pastikan utils.js sudah punya showToast)
import { showToast, logout, api } from './utils.js';

// ==================== MOCK DATA ====================
// Data ini nantinya bisa diganti dengan pemanggilan API: const games = api.gamesList();
const gamesData = [
    { id: 1, name: 'Blox Fruits', players: 15420, max_players: 50000, status: 'online', backdoor: true, image: 'linear-gradient(135deg, #3b82f6, #2563eb)' },
    { id: 2, name: 'Pet Simulator 99', players: 8900, max_players: 20000, status: 'online', backdoor: true, image: 'linear-gradient(135deg, #f59e0b, #d97706)' },
    { id: 3, name: 'Brookhaven RP', players: 45000, max_players: 100000, status: 'online', backdoor: false, image: 'linear-gradient(135deg, #10b981, #059669)' },
    { id: 4, name: 'Tower of Hell', players: 1200, max_players: 5000, status: 'online', backdoor: false, image: 'linear-gradient(135deg, #ef4444, #b91c1c)' },
    { id: 5, name: 'Da Hood', players: 12000, max_players: 25000, status: 'online', backdoor: true, image: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' },
    { id: 6, name: 'Murder Mystery 2', players: 5600, max_players: 10000, status: 'online', backdoor: true, image: 'linear-gradient(135deg, #6366f1, #4f46e5)' },
    { id: 7, name: 'Adopt Me!', players: 15000, max_players: 40000, status: 'offline', backdoor: false, image: 'linear-gradient(135deg, #ec4899, #db2777)' },
    { id: 8, name: 'Arsenal', players: 3200, max_players: 5000, status: 'online', backdoor: false, image: 'linear-gradient(135deg, #64748b, #475569)' },
    { id: 9, name: 'Blox Fruits (PVP)', players: 4500, max_players: 10000, status: 'online', backdoor: true, image: 'linear-gradient(135deg, #dc2626, #991b1b)' },
];

// ==================== STATE MANAGEMENT ====================
let currentState = {
    filter: 'all',    // all, backdoor, standard, favorites
    search: ''
};

// ==================== MAIN INITIALIZATION ====================
export function initGames() {
    // Cek Auth (Opsional, kalau utils.js punya requireAuth)
    // requireAuth();

    const grid = document.getElementById('gamesGrid');
    const searchInput = document.getElementById('gameSearch');
    const tabs = document.querySelectorAll('.filter-tab');
    const logoutBtn = document.getElementById('logoutBtn');

    if (!grid) {
        console.error('Games grid container not found.');
        return;
    }

    // 1. RENDER AWAL
    renderGames();

    // 2. SEARCH LISTENER
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentState.search = e.target.value;
            renderGames();
        });
    }

    // 3. TAB FILTER LISTENER
    tabs.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update UI Active State
            tabs.forEach(t => t.classList.remove('active'));
            btn.classList.add('active');

            // Update Logic State
            currentState.filter = btn.dataset.filter;
            renderGames();
        });
    });

    // 4. LOGOUT LISTENER
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showToast('Logging out...', 'success');
            setTimeout(() => logout(), 1000);
        });
    }
}

// ==================== RENDER FUNCTION ====================
function renderGames() {
    const grid = document.getElementById('gamesGrid');
    if (!grid) return;

    // 1. FILTER DATA
    const filteredGames = gamesData.filter(game => {
        // Filter berdasarkan Tab
        if (currentState.filter === 'backdoor' && !game.backdoor) return false;
        if (currentState.filter === 'standard' && game.backdoor) return false;
        if (currentState.filter === 'favorites') return false; // Mock logic: Belum ada sistem favorit

        // Filter berdasarkan Search Input
        if (currentState.search) {
            return game.name.toLowerCase().includes(currentState.search.toLowerCase());
        }

        return true;
    });

    // 2. HANDLE EMPTY STATE
    if (filteredGames.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px; color: #666; border: 1px dashed #333; border-radius: 16px;">
                <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.3;"></i>
                <p>No games found matching "${currentState.search}".</p>
                <button class="btn-outline" onclick="location.reload()" style="margin-top:1rem;">Reset Filters</button>
            </div>
        `;
        return;
    }

    // 3. BUILD HTML
    grid.innerHTML = filteredGames.map(game => {
        // Format angka player (15,420)
        const formattedPlayers = new Intl.NumberFormat().format(game.players);

        // Tentukan kelas badge status
        const statusClass = game.status === 'online' ? 'online' : 'offline';
        const statusColor = game.status === 'online' ? '#10b981' : '#ef4444';
        const statusText = game.status === 'online' ? 'ONLINE' : 'OFFLINE';

        // Tentukan style tombol join
        const btnClass = game.backdoor ? 'join-btn backdoor' : 'join-btn';
        const btnText = game.backdoor ? 'Inject Now' : 'Join Server';

        return `
            <div class="game-card">
                <!-- Banner Image -->
                <div class="game-banner" style="background-image: ${game.image};">
                    <div class="status-badge ${statusClass}">
                        <div class="dot" style="background-color: ${statusColor}; box-shadow: 0 0 8px ${statusColor};"></div>
                        ${statusText}
                    </div>
                    ${game.backdoor ? '<div class="backdoor-badge"><i class="fas fa-ghost"></i> BACKDOOR</div>' : ''}
                </div>
                
                <!-- Card Body -->
                <div class="game-body">
                    <div class="game-title">${game.name}</div>
                    
                    <div class="game-stats">
                        <span><i class="fas fa-users"></i> ${formattedPlayers} Playing</span>
                        <span><i class="fas fa-server"></i> US-East</span>
                    </div>
                    
                    <button class="${btnClass}" data-id="${game.id}">
                        ${btnText}
                    </button>
                </div>
            </div>
        `;
    }).join('');

    // 4. ATTACH EVENT LISTENERS KE BUTTON BARU
    // Kita pakai Event Delegation atau re-attach setelah render
    document.querySelectorAll('.join-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const gameId = parseInt(e.target.dataset.id);
            handleGameInteraction(gameId);
        });
    });
}

// ==================== INTERACTION HANDLERS ====================
function handleGameInteraction(gameId) {
    // Cari data game berdasarkan ID
    const game = gamesData.find(g => g.id === gameId);

    if (!game) return;

    // Feedback Visual
    const action = game.backdoor ? 'Injecting Payload' : 'Connecting to Server';
    
    // Jika Backdoor, simulasikan proses inject
    if (game.backdoor) {
        showToast(`${action} into ${game.name}...`, 'success');
        
        // Simulasi delay inject lalu redirect ke executor
        setTimeout(() => {
            // Di sini nanti bisa redirect ke executor.html dengan membawa data
            // window.location.href = `executor.html?game=${game.id}`;
            console.log(`Payload sent for ${game.name}`);
            showToast('Payload Executed Successfully!', 'success');
        }, 1500);
    } else {
        // Jika Game Biasa, cuma simulasi join
        showToast(`Connecting to ${game.name}...`, 'success');
        setTimeout(() => {
            showToast('Joined Server Successfully!', 'success');
        }, 1500);
    }
}

// ==================== HELPER: ESCAPE HTML ====================
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, function(m) {
        return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        }[m];
    });
}