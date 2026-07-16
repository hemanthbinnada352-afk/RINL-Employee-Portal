const API_BASE = 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('rinl_token');
const setToken = (token) => localStorage.setItem('rinl_token', token);
const clearToken = () => localStorage.removeItem('rinl_token');

const authHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const apiFetch = async (url, options = {}) => {
  const headers = options.headers || {};
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...headers,
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }
  return data;
};

const logout = () => {
  clearToken();
  window.location.href = 'index.html';
};

const ensureAuth = () => {
  if (!getToken()) {
    window.location.href = 'index.html';
  }
};

const renderNavbar = (userName, role) => {
  const nav = document.getElementById('app-navbar');
  if (!nav) return;
  const displayName = role === 'hradmin' ? 'HR Admin' : (role === 'hr' ? 'HR' : userName);
  nav.innerHTML = `
    <div class="navbar-brand">RINL Employee Portal</div>
    <div>
      <span>Welcome, ${displayName}</span>
      ${['hr', 'hradmin'].includes(role) ? '<a href="hr-panel.html">HR Panel</a>' : ''}
      ${role === 'hradmin' ? '<a href="hr-users.html">User Management</a>' : ''}
      <a href="#" id="logout-btn">Logout</a>
    </div>
  `;
  document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    logout();
  });
};

const renderSidebar = (activePage) => {
  const sidebar = document.getElementById('app-sidebar');
  if (!sidebar) return;
  sidebar.innerHTML = `
    <a href="dashboard.html" class="${activePage === 'dashboard' ? 'active' : ''}">Dashboard</a>
    <a href="relatives.html" class="${activePage === 'relatives' ? 'active' : ''}">Relative Details</a>
    <a href="hr-application.html" class="${activePage === 'hr-application' ? 'active' : ''}">HR Application</a>
    <a href="leave.html" class="${activePage === 'leave' ? 'active' : ''}">Leave Application</a>
    <a href="update-profile.html" class="${activePage === 'update-profile' ? 'active' : ''}">Update Profile</a>
  `;
};
