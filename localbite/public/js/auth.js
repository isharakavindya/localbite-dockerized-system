// Use localStorage to store the token just like a real-world simple app
const API_URL = 'http://localhost:3000/api/auth';

document.addEventListener('DOMContentLoaded', () => {

    // Quick helper to show alerts
    const showAlert = (boxId, message, type) => {
        const alertBox = document.getElementById(boxId);
        if (!alertBox) return; // Prevent errors if the element doesn't exist

        alertBox.textContent = message;
        alertBox.className = `alert alert-${type}`;
        alertBox.style.display = 'block';

        // Auto hide after 3 seconds
        setTimeout(() => {
            alertBox.style.display = 'none';
        }, 3000);
    };

    // Handle Login Form Submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // Stop standard form submission

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                const response = await fetch(`${API_URL}/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    // Save JWT token in localStorage so we can use it across pages
                    localStorage.setItem('localbite_token', data.token);

                    // Simple routing based on user role
                    if (data.user.role === 'admin') {
                        window.location.href = '/admin';
                    } else {
                        window.location.href = '/customer';
                    }
                } else {
                    showAlert('alert-box', data.message || 'Login failed. Please check your credentials.', 'error');
                }
            } catch (error) {
                console.error("Login fetch error:", error);
                showAlert('alert-box', 'Network error. Could not reach the server.', 'error');
            }
        });
    }

    // Handle Registration Form Submission
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                const response = await fetch(`${API_URL}/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, password })
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    showAlert('alert-box', 'Account created successfully! Redirecting...', 'success');
                    // Automatically redirect to login page
                    setTimeout(() => {
                        window.location.href = '/login';
                    }, 2000);
                } else {
                    showAlert('alert-box', data.message || 'Registration failed.', 'error');
                }
            } catch (error) {
                console.error("Register fetch error:", error);
                showAlert('alert-box', 'Network error. Could not reach the server.', 'error');
            }
        });
    }

});

// Global Function to logout (used across admin/customer pages)
function logout() {
    localStorage.removeItem('localbite_token'); // Clear the token
    window.location.href = '/login'; // Send them back to login
}
