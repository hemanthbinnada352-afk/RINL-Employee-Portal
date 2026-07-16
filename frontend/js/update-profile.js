ensureAuth();
const user = JSON.parse(localStorage.getItem('rinl_user') || '{}');
renderNavbar(user.name, user.role);
renderSidebar('update-profile');

const form = document.getElementById('profile-form');
const nameInput = document.getElementById('profileName');
const departmentInput = document.getElementById('profileDepartment');
const designationInput = document.getElementById('profileDesignation');
const emailInput = document.getElementById('profileEmail');
const addressInput = document.getElementById('profileAddress');
const errorBox = document.getElementById('profile-error');
const tableBody = document.querySelector('#profile-table tbody');

const showError = (message) => {
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
};
const clearError = () => {
  errorBox.textContent = '';
  errorBox.classList.add('hidden');
};

const loadProfileRequests = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/profile-updates', {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Unable to load requests');

    tableBody.innerHTML = data.requests.map((request) => `
      <tr>
        <td>${Object.entries(request.requestedFields).map(([key, value]) => `<strong>${key}</strong>: ${value}`).join('<br />')}</td>
        <td>${request.status}</td>
        <td>${request.hrRemarks || '—'}</td>
        <td>${new Date(request.createdAt).toLocaleDateString()}</td>
      </tr>
    `).join('');
  } catch (error) {
    showError(error.message);
  }
};

const loadProfile = () => {
  nameInput.value = user.name || '';
  departmentInput.value = user.department || '';
  designationInput.value = user.designation || '';
  emailInput.value = user.email || '';
  addressInput.value = user.address || '';
};

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearError();

  const requestedFields = {
    name: nameInput.value.trim(),
    department: departmentInput.value.trim(),
    designation: designationInput.value.trim(),
    email: emailInput.value.trim(),
    address: addressInput.value.trim(),
  };

  if (!requestedFields.name || !requestedFields.department || !requestedFields.designation) {
    showError('Name, department and designation are required.');
    return;
  }

  try {
    const response = await fetch('http://localhost:5000/api/profile-updates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify(requestedFields),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Unable to submit profile request');

    loadProfileRequests();
  } catch (error) {
    showError(error.message);
  }
});

loadProfile();
loadProfileRequests();
