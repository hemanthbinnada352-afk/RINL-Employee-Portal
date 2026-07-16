ensureAuth();

const user = JSON.parse(localStorage.getItem('rinl_user') || '{}');
const appNavbar = document.getElementById('app-navbar');
const appSidebar = document.getElementById('app-sidebar');
const statsCards = document.getElementById('stats-cards');
const employeeInfoCard = document.getElementById('employee-info-card');

renderNavbar(user.name, user.role);
renderSidebar('dashboard');

const renderStats = (stats) => {
  statsCards.innerHTML = `
    <div class="card">
      <h3>HR Applications</h3>
      <div class="stat">${stats.applications}</div>
    </div>
    <div class="card">
      <h3>Leave Requests</h3>
      <div class="stat">${stats.leaves}</div>
    </div>
    <div class="card">
      <h3>Relative Records</h3>
      <div class="stat">${stats.relatives}</div>
    </div>
  `;
};

const renderProfile = (employee) => {
  employeeInfoCard.innerHTML = `
    <h3>Your Profile</h3>
    <table class="table">
      <tbody>
        <tr><th>Employee Name</th><td>${employee.name}</td></tr>
        <tr><th>Employee ID</th><td>${employee.employeeId}</td></tr>
        <tr><th>Department</th><td>${employee.department}</td></tr>
        <tr><th>Designation</th><td>${employee.designation}</td></tr>
        <tr><th>Email</th><td>${employee.email || 'Not provided'}</td></tr>
      </tbody>
    </table>
  `;
};

const fetchDashboard = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/employees/dashboard', {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Unable to load dashboard');
    }
    renderStats(data.stats);
    renderProfile(data.employee);
  } catch (error) {
    employeeInfoCard.innerHTML = `<div class="alert">${error.message}</div>`;
  }
};

fetchDashboard();
