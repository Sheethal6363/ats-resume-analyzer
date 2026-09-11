/* Global Main Application Logic & Theme Switcher */

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    checkAuthStatus();
});

// Initialize Theme from localStorage or OS Preference
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);

    const themeToggleBtn = document.getElementById('themeToggleBtn');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-bs-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            setTheme(newTheme);
        });
    }

    const sidebarThemeToggle = document.getElementById('sidebarThemeToggle');
    if (sidebarThemeToggle) {
        sidebarThemeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-bs-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            setTheme(newTheme);
        });
    }
}

function setTheme(theme) {
    document.documentElement.setAttribute('data-bs-theme', theme);
    localStorage.setItem('theme', theme);

    // Update Theme Icons & Labels
    const themeIcon = document.querySelector('#themeToggleBtn i');
    if (themeIcon) {
        themeIcon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }

    const sidebarThemeIcon = document.getElementById('sidebarThemeIcon');
    const sidebarThemeText = document.getElementById('sidebarThemeText');
    if (sidebarThemeIcon && sidebarThemeText) {
        sidebarThemeIcon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        sidebarThemeText.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
    }
}

// Global Toast Notification Helper
function showToast(message, type = 'info') {
    const toastEl = document.getElementById('appToast');
    const toastMsgEl = document.getElementById('toastMessage');

    if (!toastEl || !toastMsgEl) return;

    // Reset Classes
    toastEl.className = 'toast align-items-center border-0 text-white';
    let icon = 'fa-solid fa-circle-info';

    if (type === 'success') {
        toastEl.classList.add('bg-success');
        icon = 'fa-solid fa-circle-check';
    } else if (type === 'error' || type === 'danger') {
        toastEl.classList.add('bg-danger');
        icon = 'fa-solid fa-triangle-exclamation';
    } else if (type === 'warning') {
        toastEl.classList.add('bg-warning', 'text-dark');
        icon = 'fa-solid fa-circle-exclamation';
    } else {
        toastEl.classList.add('bg-primary');
    }

    toastMsgEl.innerHTML = `<i class="${icon}"></i> <span>${message}</span>`;

    const bsToast = new bootstrap.Toast(toastEl, { delay: 4000 });
    bsToast.show();
}

// Check Authentication Status
async function checkAuthStatus() {
    try {
        const response = await fetch('/api/auth/me');
        const data = await response.json();

        if (data.authenticated && data.user) {
            updateUIForLoggedInUser(data.user);
        } else {
            updateUIForGuestUser();
        }
    } catch (err) {
        console.error('Auth status check error:', err);
    }
}

function updateUIForLoggedInUser(user) {
    const usernameDisplay = document.getElementById('usernameDisplay');
    const userAvatar = document.getElementById('userAvatar');
    const userStatusDisplay = document.getElementById('userStatusDisplay');
    const authActionContainer = document.getElementById('authActionContainer');
    const navAuthContainer = document.getElementById('navAuthContainer');

    if (usernameDisplay) usernameDisplay.textContent = user.username;
    if (userAvatar) userAvatar.textContent = user.username.charAt(0).toUpperCase();
    if (userStatusDisplay) userStatusDisplay.textContent = user.email;

    if (authActionContainer) {
        authActionContainer.innerHTML = `
            <a class="dropdown-item small text-danger" href="#" id="logoutLink"><i class="fa-solid fa-right-from-bracket me-2"></i> Log Out</a>
        `;
        document.getElementById('logoutLink')?.addEventListener('click', handleLogout);
    }

    if (navAuthContainer) {
        navAuthContainer.innerHTML = `
            <span class="small fw-semibold me-2 text-gradient">Hi, ${user.username}</span>
            <a href="/chat" class="btn btn-primary-gradient btn-sm rounded-pill px-4">Dashboard</a>
        `;
    }
}

function updateUIForGuestUser() {
    const usernameDisplay = document.getElementById('usernameDisplay');
    const userAvatar = document.getElementById('userAvatar');
    const userStatusDisplay = document.getElementById('userStatusDisplay');

    if (usernameDisplay) usernameDisplay.textContent = 'Guest User';
    if (userAvatar) userAvatar.textContent = 'G';
    if (userStatusDisplay) userStatusDisplay.textContent = 'Temporary Session';
}

async function handleLogout(e) {
    e.preventDefault();
    try {
        const res = await fetch('/api/auth/logout', { method: 'POST' });
        const data = await res.json();
        if (data.success) {
            showToast('Logged out successfully', 'success');
            setTimeout(() => window.location.href = '/', 1000);
        }
    } catch (err) {
        showToast('Logout failed', 'error');
    }
}
