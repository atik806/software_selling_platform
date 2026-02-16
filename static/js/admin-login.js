// Admin Login Script
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('admin-login-form');
    const messageDiv = document.getElementById('login-message');

    // Check if already logged in
    const adminToken = localStorage.getItem('adminToken');
    if (adminToken) {
        window.location.href = '/admin/dashboard';
    }

    // Wait for Firebase to load
    function waitForFirebase(callback) {
        if (window.firebaseUtils && window.firebaseUtils.getAdminCredentials) {
            callback();
        } else {
            setTimeout(() => waitForFirebase(callback), 100);
        }
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            messageDiv.textContent = 'Checking credentials...';
            messageDiv.className = '';

            // Try to get credentials from Firebase
            waitForFirebase(async () => {
                try {
                    const adminCreds = await window.firebaseUtils.getAdminCredentials();
                    const adminEmail = adminCreds.email || 'admin@softwarelagbe.com';
                    const adminPassword = adminCreds.password || 'admin123';

                    if (email === adminEmail && password === adminPassword) {
                        // Set token in localStorage
                        const token = btoa(email + ':' + Date.now()); // Token with timestamp
                        localStorage.setItem('adminToken', token);
                        localStorage.setItem('adminEmail', email);

                        messageDiv.textContent = 'Login successful! Redirecting...';
                        messageDiv.className = 'success';

                        setTimeout(() => {
                            window.location.href = '/admin/dashboard';
                        }, 1000);
                    } else {
                        messageDiv.textContent = 'Invalid email or password';
                        messageDiv.className = 'error';
                    }
                } catch (error) {
                    console.error('Login error:', error);
                    // Fallback to default credentials
                    if (email === 'admin@softwarelagbe.com' && password === 'admin123') {
                        const token = btoa(email + ':' + Date.now());
                        localStorage.setItem('adminToken', token);
                        localStorage.setItem('adminEmail', email);
                        messageDiv.textContent = 'Login successful! Redirecting...';
                        messageDiv.className = 'success';
                        setTimeout(() => {
                            window.location.href = '/admin/dashboard';
                        }, 1000);
                    } else {
                        messageDiv.textContent = 'Invalid email or password';
                        messageDiv.className = 'error';
                    }
                }
            });
        });
    }
});
