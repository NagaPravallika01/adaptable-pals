// API Configuration
const API_BASE = 'http://localhost:5000/api';

// Helper: Get auth headers
function getAuthHeaders() {
  const token = localStorage.getItem('ap_token');
  return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
}

// Helper: API request
async function apiRequest(endpoint, method = 'GET', body = null, isFormData = false) {
  const token = localStorage.getItem('ap_token');
  const headers = { 'Authorization': token ? `Bearer ${token}` : '' };
  if (!isFormData) headers['Content-Type'] = 'application/json';

  const options = { method, headers };
  if (body) options.body = isFormData ? body : JSON.stringify(body);

  const response = await fetch(`${API_BASE}${endpoint}`, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// Auth helpers
function isLoggedIn() { return !!localStorage.getItem('ap_token'); }
function getCurrentUser() {
  const u = localStorage.getItem('ap_user');
  return u ? JSON.parse(u) : null;
}
function isAdmin() {
  const user = getCurrentUser();
  return user && user.role === 'admin';
}
function logout() {
  localStorage.removeItem('ap_token');
  localStorage.removeItem('ap_user');
  window.location.href = '../index.html';
}

// Toast notification
function showToast(message, type = 'success') {
  const existing = document.querySelector('.ap-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `ap-toast ap-toast--${type}`;
  toast.innerHTML = `
    <span class="ap-toast__icon">${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
    <span>${message}</span>
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('ap-toast--show'), 10);
  setTimeout(() => {
    toast.classList.remove('ap-toast--show');
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

// Update nav based on auth state
function updateNav() {
  const user = getCurrentUser();
  const navAuth = document.getElementById('nav-auth');
  if (!navAuth) return;

  if (user) {
    navAuth.innerHTML = `
      <a href="${user.role === 'admin' ? 'pages/admin.html' : 'pages/dashboard.html'}" class="btn btn--outline btn--sm">
        ${user.role === 'admin' ? '⚙️ Admin' : '👤 ' + user.name.split(' ')[0]}
      </a>
      <button onclick="logout()" class="btn btn--ghost btn--sm">Logout</button>
    `;
  } else {
    navAuth.innerHTML = `
      <a href="pages/login.html" class="btn btn--outline btn--sm">Login</a>
      <a href="pages/signup.html" class="btn btn--primary btn--sm">Sign Up</a>
    `;
  }
}
