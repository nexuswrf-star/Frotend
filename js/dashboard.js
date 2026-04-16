// js/dashboard.js
import { requireAuth, api, logout } from './utils.js';

export function initDashboard() {
    requireAuth();
    
    // Load whitelist status
    const status = api.whitelistStatus();
    document.getElementById('whitelistTier').innerText = status.tier.charAt(0).toUpperCase() + status.tier.slice(1);
    
    // Load referral info
    const referral = api.referralInfo();
    document.getElementById('referralCount').innerText = referral.referred_count;
    document.getElementById('balance').innerText = '$' + referral.balance;
    document.getElementById('referralLink').value = referral.referral_link;
    
    // Copy link button
    const copyBtn = document.getElementById('copyLinkBtn');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const input = document.getElementById('referralLink');
            input.select();
            document.execCommand('copy');
            alert('Link copied!');
        });
    }
    
    // Redeem key
    const redeemBtn = document.getElementById('redeemBtn');
    if (redeemBtn) {
        redeemBtn.addEventListener('click', () => {
            const key = document.getElementById('redeemKey').value;
            const result = api.redeemKey(key);
            if (result.success) {
                alert(`Redeemed ${result.tier} tier!`);
                location.reload();
            } else {
                alert(result.error);
            }
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', (e) => { e.preventDefault(); logout(); });
}