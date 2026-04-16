// js/auth.js
import { api, setToken } from './utils.js';

// Handle login form
export function initLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const result = api.login(username, password);
        if (result.success) {
            setToken(result.token);
            if (result.role === 'admin') window.location.href = '/admin.html';
            else window.location.href = '/dashboard.html';
        } else {
            alert(result.error);
        }
    });
}

// Handle register form
export function initRegister() {
    const form = document.getElementById('registerForm');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const referral = document.getElementById('referral_code').value;
        const result = api.register(username, email, password, referral);
        if (result.success) {
            setToken(result.token);
            window.location.href = '/dashboard.html';
        } else {
            alert('Registration failed');
        }
    });
}