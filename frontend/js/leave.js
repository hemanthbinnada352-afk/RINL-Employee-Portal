ensureAuth();
const user = JSON.parse(localStorage.getItem('rinl_user') || '{}');
renderNavbar(user.name, user.role);
renderSidebar('leave');

const leaveForm = document.getElementById('leave-form');
const typeSelect = document.getElementById('leaveType');
const fromDate = document.getElementById('fromDate');
const toDate = document.getElementById('toDate');
const reasonInput = document.getElementById('leaveReason');
const errorBox = document.getElementById('leave-error');
const tableBody = document.querySelector('#leave-table tbody');

const showError = (message) => {
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
};
const clearError = () => {
  errorBox.textContent = '';
  errorBox.classList.add('hidden');
};

const loadLeaveHistory = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/leaves', {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Unable to load leave history');

    tableBody.innerHTML = data.leaves.map((leave) => `
      <tr>
        <td>${leave.leaveType}</td>
        <td>${new Date(leave.fromDate).toLocaleDateString()} - ${new Date(leave.toDate).toLocaleDateString()}</td>
        <td>${leave.reason}</td>
        <td>${leave.status}</td>
        <td>${new Date(leave.createdAt).toLocaleDateString()}</td>
      </tr>
    `).join('');
  } catch (error) {
    showError(error.message);
  }
};

leaveForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearError();

  if (!typeSelect.value || !fromDate.value || !toDate.value || !reasonInput.value.trim()) {
    showError('Please complete all leave request details.');
    return;
  }

  if (new Date(fromDate.value) > new Date(toDate.value)) {
    showError('From date cannot be after To date.');
    return;
  }

  try {
    const response = await fetch('http://localhost:5000/api/leaves', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ leaveType: typeSelect.value, fromDate: fromDate.value, toDate: toDate.value, reason: reasonInput.value.trim() }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to submit leave request');

    leaveForm.reset();
    loadLeaveHistory();
  } catch (error) {
    showError(error.message);
  }
});

loadLeaveHistory();
