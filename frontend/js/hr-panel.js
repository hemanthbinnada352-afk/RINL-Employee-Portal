ensureAuth();
const user = JSON.parse(localStorage.getItem('rinl_user') || '{}');
if (user.role !== 'hr' && user.role !== 'hradmin') {
  window.location.href = 'dashboard.html';
}
renderNavbar(user.name, user.role);
renderSidebar('hr-panel');

const hrStatsElement = document.getElementById('hr-stats');
const hrTableBody = document.querySelector('#hr-approval-table tbody');
const profileTableBody = document.querySelector('#profile-approval-table tbody');
const leaveTableBody = document.querySelector('#leave-approval-table tbody');
const createUserSection = document.getElementById('create-user-section');
const createUserForm = document.getElementById('create-user-form');
const createUserMessage = document.getElementById('create-user-message');
const newUserId = document.getElementById('newUserId');
const newUserName = document.getElementById('newUserName');
const newUserDepartment = document.getElementById('newUserDepartment');
const newUserDesignation = document.getElementById('newUserDesignation');
const newUserEmail = document.getElementById('newUserEmail');
const newUserPassword = document.getElementById('newUserPassword');
const newUserRole = document.getElementById('newUserRole');

const loadHRStats = async () => {
  try {
    const [hrResponse, leaveResponse] = await Promise.all([
      fetch('http://localhost:5000/api/hr-applications/stats', {
        headers: { Authorization: `Bearer ${getToken()}` },
      }),
      fetch('http://localhost:5000/api/leaves/stats', {
        headers: { Authorization: `Bearer ${getToken()}` },
      }),
    ]);

    const hrData = await hrResponse.json();
    const leaveData = await leaveResponse.json();

    if (!hrResponse.ok) throw new Error(hrData.message || 'Unable to load HR stats');
    if (!leaveResponse.ok) throw new Error(leaveData.message || 'Unable to load leave stats');

    hrStatsElement.innerHTML = `
      <div class="card"><h3>HR Applications</h3><div class="stat">${hrData.total}</div></div>
      <div class="card"><h3>Leave Requests</h3><div class="stat">${leaveData.total}</div></div>
      <div class="card"><h3>Pending</h3><div class="stat">${hrData.pending + leaveData.pending}</div></div>
      <div class="card"><h3>Approved</h3><div class="stat">${hrData.approved + leaveData.approved}</div></div>
      <div class="card"><h3>Rejected</h3><div class="stat">${hrData.rejected + leaveData.rejected}</div></div>
    `;
  } catch (error) {
    hrStatsElement.innerHTML = `<div class="alert">${error.message}</div>`;
  }
};

const renderActionButtons = (id, applicantRole, status, endpoint) => {
  if (status !== 'Pending') return '—';

  // If the request was made by HR/HR Admin: only hradmin can approve/reject
  if (['hr', 'hradmin'].includes(applicantRole)) {
    if (user.role === 'hradmin') {
      return `
        <button class="btn btn-success" data-action="approve" data-id="${id}" data-endpoint="${endpoint}">Approve</button>
        <button class="btn btn-danger" data-action="reject" data-id="${id}" data-endpoint="${endpoint}">Reject</button>
      `;
    }
    return '—';
  }

  // If the request was made by an employee, HR or HR Admin can approve/reject
  if (applicantRole === 'employee' && (user.role === 'hr' || user.role === 'hradmin')) {
    return `
      <button class="btn btn-success" data-action="approve" data-id="${id}" data-endpoint="${endpoint}">Approve</button>
      <button class="btn btn-danger" data-action="reject" data-id="${id}" data-endpoint="${endpoint}">Reject</button>
    `;
  }

  return '—';
};

const loadHRApplications = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/hr-applications/approval/panel', {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Unable to load HR applications');

    hrTableBody.innerHTML = data.applications.map((application) => `
      <tr>
        <td>${application.employee.name} (${application.employee.employeeId})</td>
        <td>${application.type}</td>
        <td>${application.description || '—'}</td>
        <td>${application.status}</td>
        <td>${application.document ? `<a href="${application.document}" target="_blank">View</a>` : 'None'}</td>
        <td>${renderActionButtons(application._id, application.employee.role || 'employee', application.status, '/api/hr-applications')}</td>
      </tr>
    `).join('');
    setActionHandlers();
  } catch (error) {
    hrTableBody.innerHTML = `<tr><td colspan="6"><div class="alert">${error.message}</div></td></tr>`;
  }
};

const loadProfileRequests = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/profile-updates/approval/panel', {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Unable to load profile requests');

    profileTableBody.innerHTML = data.requests.map((request) => `
      <tr>
        <td>${request.employee.name} (${request.employee.employeeId})</td>
        <td>${Object.entries(request.requestedFields).map(([key, value]) => `<strong>${key}</strong>: ${value}`).join('<br />')}</td>
        <td>${request.status}</td>
        <td>${request.hrRemarks || '—'}</td>
        <td>${renderActionButtons(request._id, request.employee.role || 'employee', request.status, '/api/profile-updates')}</td>
      </tr>
    `).join('');
    setActionHandlers();
  } catch (error) {
    profileTableBody.innerHTML = `<tr><td colspan="5"><div class="alert">${error.message}</div></td></tr>`;
  }
};

const loadLeaveRequests = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/leaves/approval/panel', {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Unable to load leave requests');

    leaveTableBody.innerHTML = data.leaves.map((leave) => `
      <tr>
        <td>${leave.employee.name} (${leave.employee.employeeId})</td>
        <td>${leave.leaveType}</td>
        <td>${new Date(leave.fromDate).toLocaleDateString()} - ${new Date(leave.toDate).toLocaleDateString()}</td>
        <td>${leave.reason}</td>
        <td>${leave.status}</td>
        <td>${renderActionButtons(leave._id, leave.employee.role || 'employee', leave.status, '/api/leaves')}</td>
      </tr>
    `).join('');
    setActionHandlers();
  } catch (error) {
    leaveTableBody.innerHTML = `<tr><td colspan="6"><div class="alert">${error.message}</div></td></tr>`;
  }
};

const showCreateUserMessage = (message, isError = false) => {
  if (!createUserMessage) return;
  createUserMessage.textContent = message;
  createUserMessage.style.display = 'block';
  createUserMessage.className = isError ? 'alert alert-error' : 'alert alert-success';
};

const clearCreateUserMessage = () => {
  if (!createUserMessage) return;
  createUserMessage.textContent = '';
  createUserMessage.style.display = 'none';
};

if (user.role !== 'hradmin' && createUserSection) {
  createUserSection.style.display = 'none';
}

if (createUserForm) {
  createUserForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearCreateUserMessage();

    try {
      const response = await fetch('http://localhost:5000/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({
          employeeId: newUserId.value.trim(),
          name: newUserName.value.trim(),
          department: newUserDepartment.value.trim(),
          designation: newUserDesignation.value.trim(),
          email: newUserEmail.value.trim(),
          password: newUserPassword.value,
          role: newUserRole.value,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to create user');
      showCreateUserMessage('User created successfully.');
      createUserForm.reset();
    } catch (error) {
      showCreateUserMessage(error.message, true);
    }
  });
}

const setActionHandlers = () => {
  document.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', async (event) => {
      const id = event.target.dataset.id;
      const endpoint = event.target.dataset.endpoint;
      const status = event.target.dataset.action === 'approve' ? 'Approved' : 'Rejected';
      try {
        const response = await fetch(`http://localhost:5000${endpoint}/${id}/status`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
          body: JSON.stringify({ status }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to update status');
        loadHRStats();
        loadHRApplications();
        loadProfileRequests();
        loadLeaveRequests();
      } catch (error) {
        alert(error.message);
      }
    });
  });
};

loadHRStats();
loadHRApplications();
loadProfileRequests();
loadLeaveRequests();
