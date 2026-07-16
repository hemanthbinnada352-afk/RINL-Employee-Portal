document.addEventListener('DOMContentLoaded', async () => {
  ensureAuth();
  const token = localStorage.getItem('rinl_token');
  const user = JSON.parse(localStorage.getItem('rinl_user') || '{}');
  renderNavbar(user.name || 'User', user.role || '');

  if (user.role !== 'hradmin') {
    document.body.innerHTML = '<p>Access denied. This page is restricted to HR Admins.</p>';
    return;
  }

  try {
    const data = await apiFetch('/employees/all');
    const tbody = document.querySelector('#users-table tbody');
    tbody.innerHTML = '';
    data.employees.forEach(emp => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${emp.employeeId || ''}</td>
        <td>${emp.name || ''}</td>
        <td>${emp.email || ''}</td>
        <td>${emp.department || ''}</td>
        <td>${emp.designation || ''}</td>
        <td>${emp.role || ''}</td>
        <td style="word-break:break-all">${emp.password || ''}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error(err);
    const tbody = document.querySelector('#users-table tbody');
    tbody.innerHTML = `<tr><td colspan="7">Error loading users: ${err.message}</td></tr>`;
  }
});