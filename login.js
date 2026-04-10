// login.js - Login Page JavaScript
document.addEventListener('DOMContentLoaded', function () {
    // Check if user is already logged in
    const currentUser = sessionStorage.getItem('currentUser');
    if (currentUser) {
        window.location.href = 'index.html';
    }

    // Setup login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Setup forgot password
    const forgotPasswordLink = document.querySelector('a[onclick*="showForgotPassword"]');
    if (forgotPasswordLink) {
        forgotPasswordLink.onclick = showForgotPassword;
    }
});

// Predefined users database
const users = [
    { id: 'emp001', name: 'John Smith', password: 'emp123', role: 'Employee', department: 'IT', isAdmin: false },
    { id: 'it002', name: 'Sarah Johnson', password: 'it456', role: 'IT Staff', department: 'IT', isAdmin: false },
    { id: 'mgr003', name: 'Michael Brown', password: 'mgr789', role: 'IT Manager', department: 'IT', isAdmin: false },
    { id: 'admin001', name: 'Admin User', password: 'admin@2026', role: 'Administrator', department: 'Management', isAdmin: true },
    { id: 'superadmin', name: 'Super Admin', password: 'super@2026', role: 'Super Administrator', department: 'Management', isAdmin: true }
];

async function handleLogin(e) {
    e.preventDefault();

    const userId = document.getElementById('userID').value.trim();
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('api/login.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ user_id: userId, password: password })
        });

        if (response.ok) {
            const data = await response.json();

            // Save JWT to local storage
            localStorage.setItem('jwt', data.token);

            // Save user info to session storage (for non-sensitive UI display)
            // The API should return the user object directly or we use the data from token
            sessionStorage.setItem('currentUser', JSON.stringify(data.user));

            // Show success message
            showLoginSuccess(data.user.name, data.user.role);

            // Redirect to home page after delay
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            showLoginError();
        }
    } catch (error) {
        console.error('Login Error:', error);
        showLoginError();
    }
}

function showLoginSuccess(name, role) {
    // Create success message
    const successMessage = document.createElement('div');
    successMessage.className = 'login-success';
    successMessage.innerHTML = `
        <div style="text-align: center; padding: 20px; background: #d4edda; color: #155724; border-radius: 8px; margin-top: 20px;">
            <i class="fas fa-check-circle fa-2x" style="color: #28a745; margin-bottom: 10px;"></i>
            <h3>Login Successful!</h3>
            <p>Welcome back, ${name} (${role})</p>
            <p>Redirecting to homepage...</p>
        </div>
    `;

    const loginCard = document.querySelector('.login-card');
    if (loginCard) {
        loginCard.appendChild(successMessage);
    }

    // Disable form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.style.opacity = '0.5';
        loginForm.style.pointerEvents = 'none';
    }
}

function showLoginError() {
    // Create error message
    const errorMessage = document.createElement('div');
    errorMessage.className = 'login-error';
    errorMessage.innerHTML = `
        <div style="text-align: center; padding: 15px; background: #f8d7da; color: #721c24; border-radius: 8px; margin-top: 20px;">
            <i class="fas fa-exclamation-circle" style="margin-right: 5px;"></i>
            Invalid credentials. Please try again or use demo credentials.
        </div>
    `;

    // Remove previous error if exists
    const existingError = document.querySelector('.login-error');
    if (existingError) {
        existingError.remove();
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.appendChild(errorMessage);
    }

    // Shake animation for error
    loginForm.style.animation = 'shake 0.5s';
    setTimeout(() => {
        loginForm.style.animation = '';
    }, 500);
}

function showForgotPassword() {
    const modal = document.getElementById('forgotPasswordModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Add CSS for shake animation
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
    
    .login-success {
        animation: fadeIn 0.5s;
    }
    
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(-10px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);

// Make functions available globally
window.showForgotPassword = showForgotPassword;
window.closeModal = closeModal;