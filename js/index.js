// ==================== CONFIGURATION ====================
const config = {
    API_BASE: '/api',
    TOKEN_KEY: 'beulrock_token',
    ANIMATION_DURATION: 1000, // ms
    SCROLL_THRESHOLD: 100 // px
};

// ==================== STATE MANAGEMENT ====================
const state = {
    token: localStorage.getItem(config.TOKEN_KEY),
    isMobile: window.innerWidth <= 768
};

// ==================== DOM ELEMENTS ====================
const elements = {
    navLinks: document.querySelector('.nav-links'),
    scrollProgress: document.getElementById('scroll-progress'), // Pastikan tambahkan div ini di HTML jika perlu, atau kita create via JS
    counters: document.querySelectorAll('.stat-card .value'),
    reveals: document.querySelectorAll('.reveal') // Tambahkan class 'reveal' ke elemen di HTML untuk animasi
};

// ==================== UTILITY FUNCTIONS ====================
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// ==================== UI ENHANCEMENTS ====================

// 1. SCROLL PROGRESS BAR (Pembuat Bar Indikator Merah)
function initScrollProgress() {
    // Buat elemen progress bar secara dinamis jika belum ada
    if (!document.getElementById('scroll-progress')) {
        const progressBar = document.createElement('div');
        progressBar.id = 'scroll-progress';
        progressBar.style.cssText = `
            position: fixed; top: 0; left: 0; height: 3px;
            background: linear-gradient(90deg, #dc2626, #ef4444);
            width: 0%; z-index: 9999; transition: width 0.1s;
            box-shadow: 0 0 10px #dc2626;
        `;
        document.body.appendChild(progressBar);
    }

    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        document.getElementById('scroll-progress').style.width = scrolled + "%";
    });
}

// 2. REVEAL ON SCROLL (Animasi Muncul Saat Scroll)
function initScrollReveal() {
    // Inject CSS untuk animasi reveal jika belum ada
    if (!document.getElementById('reveal-style')) {
        const style = document.createElement('style');
        style.id = 'reveal-style';
        style.innerHTML = `
            .reveal { opacity: 0; transform: translateY(30px); transition: all 0.8s ease-out; }
            .reveal.active { opacity: 1; transform: translateY(0); }
        `;
        document.head.appendChild(style);
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Stop observing once revealed for performance
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    // Select elemen default jika class reveal belum dipasang manual
    // (Secara default targetkan section utama: Hero, Features, Pricing)
    const targets = elements.reveals.length ? elements.reveals : $$('section, .feature-card, .price-card, .testimonial-card');
    
    targets.forEach(el => {
        if(!el.classList.contains('reveal')) el.classList.add('reveal');
        observer.observe(el);
    });
}

// 3. AUTHENTICATION & NAVBAR UPDATE
function updateNavbarAuth() {
    if (!elements.navLinks) return;

    const loginLink = elements.navLinks.querySelector('a[href="login.html"]');
    const registerLink = elements.navLinks.querySelector('a[href="register.html"]');

    if (state.token) {
        // SUDAH LOGIN
        if (loginLink) {
            loginLink.textContent = 'Dashboard';
            loginLink.href = 'home.html'; // Arahkan ke dashboard/home user
            loginLink.classList.remove('btn-outline');
            loginLink.classList.add('btn-text-only'); // Style transparan
            
            // Style inline jika class helper belum ada di CSS
            loginLink.style.color = 'white';
            loginLink.style.background = 'transparent';
            loginLink.style.border = 'none';
            loginLink.style.fontWeight = '600';
        }

        if (registerLink) {
            registerLink.textContent = 'Logout';
            registerLink.href = '#';
            registerLink.classList.remove('btn-primary');
            registerLink.classList.add('btn-logout');
            
            // Event Logout
            registerLink.addEventListener('click', (e) => {
                e.preventDefault();
                handleLogout();
            });
        }
    } else {
        // BELUM LOGIN (Default State)
        if (loginLink && loginLink.textContent !== 'Login') {
            loginLink.textContent = 'Login';
            loginLink.href = 'login.html';
            loginLink.classList.add('btn-outline');
            loginLink.style = ''; // Reset inline styles
        }
        if (registerLink && registerLink.textContent !== 'Get Access') {
            registerLink.textContent = 'Get Access';
            registerLink.href = 'register.html';
            registerLink.classList.add('btn-primary');
            registerLink.style = ''; // Reset inline styles
        }
    }
}

function handleLogout() {
    // Feedback visual sederhana (Toast atau Alert)
    // Disini kita pakai confirm simple atau alert
    if(confirm("Are you sure you want to logout?")) {
        localStorage.removeItem(config.TOKEN_KEY);
        state.token = null;
        
        // Reload halaman untuk reset navbar ke default
        window.location.reload();
    }
}

// 4. SMOOTH SCROLL & ANCHOR LINKS
function initSmoothScroll() {
    $$('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            
            // Skip jika hanya #
            if (targetId === '#') return;

            const targetElement = $(targetId);
            
            if (targetElement) {
                e.preventDefault();
                
                // Hitung offset navbar height agar posisi scroll pas
                const navHeight = 80; // Sesuaikan dengan tinggi navbar kamu
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - navHeight;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }
        });
    });
}

// 5. ANIMATED NUMBER COUNTERS (Upgrade Logic)
function initAnimatedCounters() {
    const counters = $$('.stat-card .value, .price-tag');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const rawText = counter.innerText;
                
                // Parsing format "10,000+" atau "$50"
                const cleanText = rawText.replace(/,/g, '').replace(/\+/g, '').replace(/\$/g, '');
                const target = parseFloat(cleanText);
                
                // Jika bukan angka, skip
                if (isNaN(target)) return;

                let current = 0;
                const duration = 2000; // 2 detik
                const increment = target / (duration / 16); // 60fps

                const updateCounter = () => {
                    current += increment;
                    
                    if (current < target) {
                        // Format ulang dengan koma/simbol aslinya
                        counter.innerText = Math.floor(current).toLocaleString() + (rawText.includes('+') ? '+' : '') + (rawText.includes('$') ? '$' : '');
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.innerText = rawText; // Kembalikan ke teks asli (format lengkap)
                    }
                };

                updateCounter();
                obs.unobserve(counter);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}

// 6. FAQ ACCORDION (Logic Optimasi)
function initFaqAccordion() {
    const faqItems = $$('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        const icon = question.querySelector('i');

        question.addEventListener('click', () => {
            const isOpen = answer.classList.contains('active');

            // Tutup semua item lain (Opsi Exclusive Accordion)
            faqItems.forEach(otherItem => {
                const otherAnswer = otherItem.querySelector('.faq-answer');
                const otherIcon = otherItem.querySelector('.faq-question i');
                
                otherAnswer.classList.remove('active');
                otherAnswer.style.maxHeight = null;
                if(otherIcon) otherIcon.style.transform = 'rotate(0deg)';
            });

            // Toggle item yang diklik
            if (!isOpen) {
                answer.classList.add('active');
                answer.style.maxHeight = answer.scrollHeight + "px"; // Animasi height halus
                if(icon) icon.style.transform = 'rotate(180deg)';
            }
        });
    });
}

// 7. MOCK API CHECK (Simulasi Ping Server)
async function checkServerStatus() {
    // Karena tidak ada API backend asli, kita simulasi status
    console.log("Checking server status...");
    // Logic asli: try { const res = await fetch(...) } catch...
    
    // Simulasi delay network
    setTimeout(() => {
        // Tambahkan status "System Online" di footer atau navbar jika elemen ada
        const statusEl = document.getElementById('serverStatus');
        if(statusEl) {
            statusEl.innerHTML = '<i class="fas fa-circle" style="color:#10b981; font-size:0.5rem;"></i> Systems Operational';
            statusEl.style.opacity = '1';
        }
    }, 1000);
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    console.log('Beulrock SS - Initialized');
    
    // Init Modules
    initScrollProgress();
    initScrollReveal();
    updateNavbarAuth();
    initSmoothScroll();
    initAnimatedCounters();
    initFaqAccordion();
    checkServerStatus();

    // Resize Handler untuk update state mobile
    window.addEventListener('resize', () => {
        state.isMobile = window.innerWidth <= 768;
    });
});