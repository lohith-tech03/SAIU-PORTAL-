
import {
  apiRequest,
  renderNavbar,
  setAuth,
  showAlert,
  hideAlert
} from './api.js';

// Get forms
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

// Render navigation
renderNavbar(loginForm ? 'login' : 'register');

// Handle redirect safely (same website only)
const params = new URLSearchParams(window.location.search);
const requestedRedirect = params.get('redirect');

const redirectUrl = (() => {
  if (!requestedRedirect) return null;

  try {
    const url = new URL(requestedRedirect, window.location.origin);

    if (url.origin === window.location.origin) {
      return url.pathname + url.search + url.hash;
    }
  } catch (error) {
    console.error('Invalid redirect URL');
  }

  return null;
})();

// ===============================
// LOGIN
// ===============================

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    hideAlert('authAlert');

    const btn = document.getElementById('loginBtn');
    const email = document.getElementById('email')?.value.trim();
    const password = document.getElementById('password')?.value;

    if (!email || !password) {
      showAlert('authAlert', 'Please enter email and password.', 'error');
      return;
    }

    if (!btn) return;

    btn.disabled = true;
    btn.textContent = 'Logging in...';

    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password
        })
      });

      if (!data.token || !data.user) {
        throw new Error('Invalid login response from server.');
      }

      // Save JWT and user information
      setAuth(data.token, data.user);

      showAlert(
        'authAlert',
        'Login successful! Redirecting...',
        'success'
      );

      const destination = redirectUrl ||
        (data.user.role === 'admin'
          ? '/admin.html'
          : '/dashboard.html');

      window.location.href = destination;

    } catch (error) {
      showAlert('authAlert', error.message, 'error');
      btn.disabled = false;
      btn.textContent = 'Login';
    }
  });
}

// ===============================
// REGISTER
// ===============================

if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    hideAlert('authAlert');

    const btn = document.getElementById('registerBtn');

    const name = document.getElementById('name')?.value.trim();
    const studentId = document.getElementById('studentId')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    const password = document.getElementById('password')?.value;

    // Validate required fields
    if (!name || !email || !password) {
      showAlert(
        'authAlert',
        'Name, email and password are required.',
        'error'
      );
      return;
    }

    if (password.length < 6) {
      showAlert(
        'authAlert',
        'Password must be at least 6 characters.',
        'error'
      );
      return;
    }

    if (!btn) return;

    btn.disabled = true;
    btn.textContent = 'Registering...';

    try {
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name,
          studentId,
          email,
          password
        })
      });

      if (!data.token || !data.user) {
        throw new Error('Invalid registration response from server.');
      }

      // Save JWT and user information
      setAuth(data.token, data.user);

      showAlert(
        'authAlert',
        'Account created successfully! Redirecting...',
        'success'
      );

      window.location.href = '/dashboard.html';

    } catch (error) {
      showAlert('authAlert', error.message, 'error');
      btn.disabled = false;
      btn.textContent = 'Create Account';
    }
  });
}
