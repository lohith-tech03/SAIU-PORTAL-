
const API_BASE_URL = 'http://localhost:5000';

const TOKEN_KEY = 'su_laf_token';
const USER_KEY = 'su_laf_user';

// Get authentication token
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// Get logged-in user
export function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Save authentication details
export function setAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

// Clear authentication
export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Check login status
export function isLoggedIn() {
  return Boolean(getToken());
}

// Check admin status
export function isAdmin() {
  const user = getUser();
  return Boolean(user && user.role === 'admin');
}

// Convert backend image paths into complete URLs
export function getImageUrl(imageUrl) {
  if (!imageUrl) return '';

  if (
    imageUrl.startsWith('http://') ||
    imageUrl.startsWith('https://')
  ) {
    return imageUrl;
  }

  return `${API_BASE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
}

// API request wrapper
export async function apiRequest(endpoint, options = {}) {
  const token = getToken();

  const headers = { ...(options.headers || {}) };

  const isFormData = options.body instanceof FormData;

  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = endpoint.startsWith('http')
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({
    success: false,
    message: 'Unexpected response from server.'
  }));

  if (!response.ok) {
    throw new Error(
      data.message || `Request failed with status ${response.status}`
    );
  }

  return data;
}

// Display success or error messages
export function showAlert(elementId, message, type = 'success') {
  const el = document.getElementById(elementId);

  if (!el) return;

  el.textContent = message;
  el.className = `alert show ${
    type === 'error' ? 'alert-error' : 'alert-success'
  }`;
}

// Hide alert
export function hideAlert(elementId) {
  const el = document.getElementById(elementId);

  if (!el) return;

  el.className = 'alert';
  el.textContent = '';
}

// Format dates
export function formatDate(dateString) {
  if (!dateString) return 'N/A';

  const date = new Date(dateString);

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

// Escape HTML
export function escapeHtml(str) {
  if (str === null || str === undefined) return '';

  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Render navigation bar
export function renderNavbar(activePage = '') {
  const navLinks = document.getElementById('navLinks');

  if (!navLinks) return;

  const user = getUser();
  const loggedIn = isLoggedIn();
  const admin = isAdmin();

  let html = `
    <li>
      <a href="/" class="${activePage === 'home' ? 'active' : ''}">
        Home
      </a>
    </li>

    <li>
      <a href="/browse.html" class="${activePage === 'browse' ? 'active' : ''}">
        Browse Items
      </a>
    </li>

    <li>
      <a href="/report.html?type=lost"
         class="${activePage === 'report-lost' ? 'active' : ''}">
        Report Lost
      </a>
    </li>

    <li>
      <a href="/report.html?type=found"
         class="${activePage === 'report-found' ? 'active' : ''}">
        Report Found
      </a>
    </li>
  `;

  if (loggedIn) {
    html += `
      <li>
        <a href="/dashboard.html"
           class="${activePage === 'dashboard' ? 'active' : ''}">
          Dashboard
        </a>
      </li>
    `;

    if (admin) {
      html += `
        <li>
          <a href="/admin.html"
             class="${activePage === 'admin' ? 'active' : ''}">
            Admin
          </a>
        </li>
      `;
    }

    html += `
      <li>
        <button type="button" id="logoutBtn"
          title="${escapeHtml(user?.name || '')}">
          Logout
        </button>
      </li>
    `;
  } else {
    html += `
      <li>
        <a href="/login.html"
           class="${activePage === 'login' ? 'active' : ''}">
          Login
        </a>
      </li>

      <li>
        <a href="/register.html"
           class="nav-cta ${activePage === 'register' ? 'active' : ''}">
          Register
        </a>
      </li>
    `;
  }

  navLinks.innerHTML = html;

  const toggleBtn = document.getElementById('navToggle');

  if (toggleBtn) {
    toggleBtn.onclick = () => {
      navLinks.classList.toggle('open');
    };
  }

  const logoutBtn = document.getElementById('logoutBtn');

  if (logoutBtn) {
    logoutBtn.onclick = async () => {
      try {
        await apiRequest('/api/auth/logout', {
          method: 'POST'
        });
      } catch (error) {
        console.error('Logout request failed:', error.message);
      }

      clearAuth();
      window.location.href = '/login.html';
    };
  }
}

// Create item card HTML
export function createItemCardHtml(item) {
  const typeClass =
    item.type === 'lost' ? 'badge-lost' : 'badge-found';

  const statusClass =
    item.status === 'resolved'
      ? 'badge-resolved'
      : item.status === 'claimed'
      ? 'badge-claimed'
      : 'badge-open';

  const imgHtml = item.imageUrl
    ? `
      <img
        src="${escapeHtml(getImageUrl(item.imageUrl))}"
        alt="${escapeHtml(item.title)}"
        class="card-img"
      />
    `
    : `
      <div class="card-img">
        ${escapeHtml(item.category)} • No Image
      </div>
    `;

  return `
    <article class="card">

      ${imgHtml}

      <div class="card-body">

        <div class="card-badges">
          <span class="badge ${typeClass}">
            ${escapeHtml(item.type)}
          </span>

          <span class="badge ${statusClass}">
            ${escapeHtml(item.status)}
          </span>
        </div>

        <h3 class="card-title">
          ${escapeHtml(item.title)}
        </h3>

        <p class="card-desc">
          ${escapeHtml(item.description)}
        </p>

        <div class="card-meta">
          <span>
            <strong>Category:</strong>
            ${escapeHtml(item.category)}
          </span>

          <span>
            <strong>Location:</strong>
            ${escapeHtml(item.location)}
          </span>

          <span>
            <strong>Date:</strong>
            ${formatDate(item.date)}
          </span>
        </div>

      </div>

      <div class="card-footer">

        <span style="font-size:0.82rem;color:#64748b;">
          By ${escapeHtml(item.reportedBy?.name || 'Campus Member')}
        </span>

        <a
          href="/item.html?id=${encodeURIComponent(item._id)}"
          class="btn btn-primary btn-sm">
          View Details
        </a>

      </div>

    </article>
  `;
}
