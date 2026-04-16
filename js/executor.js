// js/executor.js
// Import requireAuth agar halaman ini bisa dilindungi
import { showToast, logout, requireAuth, api } from './utils.js';

// ==================== CONFIG ====================
const config = {
    injectionSpeed: 30, // Kecepatan progress bar
    logColors: {
        system: '#a855f7',
        info: '#94a3b8',
        success: '#10b981',
        warn: '#f59e0b',
        error: '#ef4444',
        code: '#60a5fa'
    }
};

// ==================== STATE ====================
let appState = {
    isAttached: false,
    targetProcess: null
};

// ==================== DOM ELEMENTS ====================
export function initExecutor() {
    // ================== 1. CEK AUTHENTIKASI (PENTING!) ==================
    // Fungsi ini wajib dipanggil paling atas. 
    // Jika token 'beulrock_token' tidak ada di LocalStorage, user akan otomatis di-redirect ke login.html
    requireAuth();

    const injectBtn = document.getElementById('injectBtn');
    const progressFill = document.getElementById('progressFill');
    const processSelect = document.getElementById('processSelect');
    const consoleOutput = document.getElementById('consoleOutput');
    const clearConsoleBtn = document.getElementById('clearConsole');
    const hubScripts = document.getElementById('hubScripts');
    const logoutBtn = document.getElementById('logoutBtn');
    const codeEditor = document.getElementById('codeEditor');

    if (!injectBtn || !consoleOutput) {
        console.error('Executor UI Elements not found.');
        return;
    }

    // ================== 2. LOGIC EDITOR (TYPING) ==================
    if (codeEditor) {
        codeEditor.addEventListener('input', (e) => {
            const val = e.target.value;
            
            // Update Char Count
            const charCount = document.getElementById('charCount');
            if (charCount) charCount.innerText = `${val.length} Chars`;
            
            // Update Line Count
            const lines = val.split('\n').length;
            const lineCount = document.getElementById('lineCount');
            if (lineCount) lineCount.innerText = `Ln ${lines}`;

            // Simple Language Detection
            const lowerVal = val.toLowerCase();
            const langLua = document.getElementById('langIndicator');
            const langJs = document.getElementById('langIndicatorJs');

            if (langLua && langJs) {
                if (lowerVal.includes('loadstring') || lowerVal.includes('game:') || lowerVal.includes('print')) {
                    langLua.style.display = 'inline';
                    langJs.style.display = 'none';
                } else if (lowerVal.includes('function') || lowerVal.includes('console.log') || lowerVal.includes('document.')) {
                    langLua.style.display = 'none';
                    langJs.style.display = 'inline';
                } else {
                    langLua.style.display = 'none';
                    langJs.style.display = 'none';
                }
            }
        });

        // Handle Tab Key (Indentasi)
        codeEditor.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                e.preventDefault();
                const start = codeEditor.selectionStart;
                const end = codeEditor.selectionEnd;
                // Insert 4 spaces
                codeEditor.value = codeEditor.value.substring(0, start) + "    " + codeEditor.value.substring(end);
                codeEditor.selectionStart = codeEditor.selectionEnd = start + 4;
            }
        });
    }

    // ================== 3. LOGIC INJECT ==================
    injectBtn.addEventListener('click', () => {
        const selectedProcess = processSelect.value;

        // Validasi 1: Pilih game dulu
        if (!selectedProcess) {
            showToast('Please select a target process first!', 'error');
            processSelect.focus();
            logToConsole('[ERROR] No target process selected.', 'error');
            return;
        }

        // Validasi 2: Udah di-inject?
        if (appState.isAttached) {
            showToast('Already injected to process.', 'warn');
            return;
        }

        // Mulai Proses Injeksi
        startInjectionSequence(selectedProcess);
    });

    // ================== 4. LOGIC CLEAR CONSOLE ==================
    if (clearConsoleBtn) {
        clearConsoleBtn.addEventListener('click', () => {
            consoleOutput.innerHTML = '';
            logToConsole('[SYSTEM] Console cleared.', 'system');
        });
    }

    // ================== 5. LOGIC SCRIPT HUB (COPY/PASTE) ==================
    if (hubScripts) {
        hubScripts.addEventListener('click', (e) => {
            if (e.target.classList.contains('hub-btn')) {
                const script = e.target.dataset.script;
                
                // Copy ke clipboard
                navigator.clipboard.writeText(script).then(() => {
                    showToast('Script copied to clipboard!', 'success');
                    logToConsole('[INFO] Script copied to clipboard.', 'success');
                    
                    // UX: Paste ke editor agar user bisa edit
                    if (codeEditor) {
                        codeEditor.value = script;
                        // Trigger event input manual untuk update counter
                        codeEditor.dispatchEvent(new Event('input'));
                        codeEditor.focus();
                    }
                }).catch(err => {
                    logToConsole('[ERROR] Failed to copy script.', 'error');
                });
            }
        });
    }

    // ================== 6. LOGIC LOGOUT ==================
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showToast('Logging out...', 'success');
            setTimeout(() => logout(), 1000);
        });
    }
}

// ==================== FUNCTIONS ====================

function startInjectionSequence(processName) {
    const injectBtn = document.getElementById('injectBtn');
    const progressFill = document.getElementById('progressFill');
    const btnText = injectBtn.querySelector('.btn-text');

    // UI Loading State
    injectBtn.disabled = true;
    injectBtn.style.cursor = 'not-allowed';
    injectBtn.style.opacity = '0.8';
    
    logToConsole(`[SYSTEM] Starting injection into ${processName}...`, 'system');

    // Simulasi Progress
    let width = 0;
    
    const interval = setInterval(() => {
        width++;
        progressFill.style.width = width + '%';

        // Log acak berdasarkan persentase
        if (width === 10) logToConsole('[INFO] Initializing bridge...', 'info');
        if (width === 30) logToConsole('[INFO] Bypassing anti-cheat protection...', 'warn');
        if (width === 50) logToConsole('[INFO] Allocating memory...', 'info');
        if (width === 90) logToConsole('[INFO] Finalizing hook...', 'system');

        if (width >= 100) {
            clearInterval(interval);
            finishInjection();
        }
    }, config.injectionSpeed);
}

function finishInjection() {
    const injectBtn = document.getElementById('injectBtn');
    const btnText = injectBtn.querySelector('.btn-text');
    const progressFill = document.getElementById('progressFill');
    const codeEditor = document.getElementById('codeEditor');

    logToConsole('[SUCCESS] Injection Complete.', 'success');

    // Cek kode di editor
    const code = codeEditor ? codeEditor.value.trim() : '';

    if (code.length > 0) {
        // Jika ada kode di editor, eksekusi kode tersebut
        logToConsole('[SYSTEM] Executing user script...', 'info');
        logToConsole(`[CODE] ${code.substring(0, 50)}${code.length > 50 ? '...' : ''}`, config.logColors.code);
        
        setTimeout(() => {
            logToConsole('[SUCCESS] Script executed successfully!', 'success');
            showToast('Script Executed!', 'success');
        }, 500);
    } else {
        // Jika editor kosong
        logToConsole('[INFO] Ready for script commands.', 'success');
    }

    // Update UI State Tombol
    btnText.innerText = 'INJECTED';
    injectBtn.style.background = '#10b981'; // Hijau solid
    injectBtn.style.borderColor = '#10b981';
    injectBtn.style.boxShadow = '0 0 15px rgba(16, 185, 129, 0.5)';
    
    injectBtn.disabled = false; 
    injectBtn.style.cursor = 'pointer';
    injectBtn.style.opacity = '1';

    appState.isAttached = true;
}

/**
 * Helper: Menulis log ke Terminal HTML
 */
function logToConsole(message, type = 'info') {
    const consoleOutput = document.getElementById('consoleOutput');
    if (!consoleOutput) return;

    const line = document.createElement('span');
    line.className = `log-line log-${type}`;
    
    // Timestamp
    const now = new Date();
    const timeString = now.toLocaleTimeString('id-ID', { hour12: false });
    
    line.innerHTML = `<span style="opacity:0.5; font-size:0.8em;">[${timeString}]</span> ${message}`;

    consoleOutput.appendChild(line);

    // Auto scroll ke bawah
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
}