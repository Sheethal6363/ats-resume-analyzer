/* Authentication Forms JavaScript Handler */

document.addEventListener('DOMContentLoaded', () => {
    initLoginForm();
    initSignupForm();
    initPasswordToggle();
});

function initPasswordToggle() {
    const toggleBtn = document.getElementById('togglePassword');
    const pwdInput = document.getElementById('loginPassword');
    if (toggleBtn && pwdInput) {
        toggleBtn.addEventListener('click', () => {
            const isPassword = pwdInput.type === 'password';
            pwdInput.type = isPassword ? 'text' : 'password';
            toggleBtn.innerHTML = isPassword ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-eye"></i>';
        });
    }
}

function initLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const spinner = document.getElementById('loginSpinner');
        const loginBtn = document.getElementById('loginBtn');

        if (!email || !password) {
            showToast('Please enter your email and password.', 'warning');
            return;
        }

        // Show spinner
        spinner?.classList.remove('d-none');
        loginBtn.disabled = true;

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                showToast('Welcome back! Redirecting to chat...', 'success');
                setTimeout(() => window.location.href = '/chat', 1000);
            } else {
                showToast(data.message || 'Login failed. Invalid credentials.', 'error');
            }
        } catch (err) {
            showToast('Network error during login. Please try again.', 'error');
        } finally {
            spinner?.classList.add('d-none');
            loginBtn.disabled = false;
        }
    });
}

function initSignupForm() {
    const signupForm = document.getElementById('signupForm');
    if (!signupForm) return;

    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = document.getElementById('signupUsername').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const spinner = document.getElementById('signupSpinner');
        const signupBtn = document.getElementById('signupBtn');

        if (!username || !email || !password || !confirmPassword) {
            showToast('All fields are required.', 'warning');
            return;
        }

        if (password !== confirmPassword) {
            showToast('Passwords do not match.', 'error');
            return;
        }

        if (password.length < 6) {
            showToast('Password must be at least 6 characters.', 'warning');
            return;
        }

        spinner?.classList.remove('d-none');
        signupBtn.disabled = true;

        try {
            const response = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password, confirm_password: confirmPassword })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                showToast('Account created successfully! Redirecting...', 'success');
                setTimeout(() => window.location.href = '/chat', 1000);
            } else {
                showToast(data.message || 'Signup failed. Please try again.', 'error');
            }
        } catch (err) {
            showToast('Network error during registration.', 'error');
        } finally {
            spinner?.classList.add('d-none');
            signupBtn.disabled = false;
        }
    });
}
