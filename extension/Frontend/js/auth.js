// Authentication functionality
document.addEventListener('DOMContentLoaded', function () {
    // Check if user is already logged in
    if (localStorage.getItem('isLoggedIn') === 'true') {
        window.location.href = 'dashboard.html';
    }

    const loginForm = document.getElementById('loginForm');

    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        // Simple validation (in real app, this would be server-side)
        if (email && password) {
            // Simulate login process
            const loginButton = loginForm.querySelector('button[type="submit"]');
            const originalText = loginButton.innerHTML;

            loginButton.innerHTML = `
                <span class="material-symbols-outlined animate-spin text-sm mr-2">refresh</span>
                AUTHENTICATING...
            `;
            loginButton.disabled = true;

            setTimeout(() => {
                // Store login state
                // Store login state
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('userEmail', email);
                // Generate and store a random userId for the session/user
                const userId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
                    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                    return v.toString(16);
                });
                localStorage.setItem('userId', userId);

                // Redirect to dashboard
                window.location.href = 'dashboard.html';
            }, 2000);
        }
    });

    // Add input validation and styling
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('focus', function () {
            this.parentElement.classList.add('focused');
        });

        input.addEventListener('blur', function () {
            this.parentElement.classList.remove('focused');
        });
    });
});

// Logout function
function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    window.location.href = 'index.html';
}