ensureAuth();
const user = JSON.parse(localStorage.getItem('rinl_user') || '{}');
renderNavbar(user.name, user.role);
renderSidebar('hr-application');

const form = document.getElementById('hr-form');
const typeInput = document.getElementById('applicationType');
const descriptionInput = document.getElementById('applicationDescription');
const documentInput = document.getElementById('applicationDocument');
const errorBox = document.getElementById('hr-error');
const tableBody = document.querySelector('#hr-table tbody');

const showError = (message) => {
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
};
const clearError = () => {
  errorBox.textContent = '';
  errorBox.classList.add('hidden');
};

const loadApplications = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/hr-applications', {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Unable to load applications');

    tableBody.innerHTML = data.applications.map((application) => `
      <tr>
        <td>${application.type}</td>
        <td>${application.description || '—'}</td>
        <td>${application.status}</td>
        <td>${application.document ? `<a href="${application.document}" target="_blank">View</a>` : 'None'}</td>
        <td>${new Date(application.updatedAt).toLocaleDateString()}</td>
      </tr>
    `).join('');
  } catch (error) {
    showError(error.message);
  }
};

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearError();

  if (!typeInput.value.trim()) {
    showError('Application type is required.');
    return;
  }

  const formData = new FormData();
  formData.append('type', typeInput.value.trim());
  formData.append('description', descriptionInput.value.trim());
  if (documentInput.files.length > 0) {
    formData.append('document', documentInput.files[0]);
  }

  try {
    const response = await fetch('http://localhost:5000/api/hr-applications', {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to create HR application');

    form.reset();
    loadApplications();
  } catch (error) {
    showError(error.message);
  }
});

loadApplications();
