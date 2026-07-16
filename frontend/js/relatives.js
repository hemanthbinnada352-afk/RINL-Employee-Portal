ensureAuth();
const user = JSON.parse(localStorage.getItem('rinl_user') || '{}');
renderNavbar(user.name, user.role);
renderSidebar('relatives');

const form = document.getElementById('relative-form');
const relationType = document.getElementById('relationType');
const nameInput = document.getElementById('relativeName');
const ageInput = document.getElementById('relativeAge');
const proofInput = document.getElementById('proofDocument');
const errorBox = document.getElementById('relatives-error');
const tableBody = document.querySelector('#relatives-table tbody');
const hiddenId = document.getElementById('relative-id');

const showError = (message) => {
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
};
const clearError = () => {
  errorBox.textContent = '';
  errorBox.classList.add('hidden');
};

const loadRelatives = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/relatives', {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Unable to load relatives');

    tableBody.innerHTML = data.relatives.map((relative) => `
      <tr>
        <td>${relative.relationType}</td>
        <td>${relative.name}</td>
        <td>${relative.age}</td>
        <td>${relative.proofDocument ? `<a href="${relative.proofDocument}" target="_blank">View</a>` : 'None'}</td>
        <td><button class="btn btn-secondary" data-id="${relative._id}">Edit</button></td>
      </tr>
    `).join('');

    document.querySelectorAll('button[data-id]').forEach((button) => {
      button.addEventListener('click', () => {
        const relative = data.relatives.find((item) => item._id === button.dataset.id);
        if (relative) {
          hiddenId.value = relative._id;
          relationType.value = relative.relationType;
          nameInput.value = relative.name;
          ageInput.value = relative.age;
        }
      });
    });
  } catch (error) {
    showError(error.message);
  }
};

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearError();

  if (!relationType.value || !nameInput.value || !ageInput.value) {
    showError('Please fill all required fields.');
    return;
  }

  const formData = new FormData();
  formData.append('relationType', relationType.value.trim());
  formData.append('name', nameInput.value.trim());
  formData.append('age', ageInput.value.trim());
  if (proofInput.files.length > 0) {
    formData.append('proofDocument', proofInput.files[0]);
  }

  const id = hiddenId.value;
  const url = id ? `http://localhost:5000/api/relatives/${id}` : 'http://localhost:5000/api/relatives';
  const method = id ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method,
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Could not save relative');
    hiddenId.value = '';
    form.reset();
    loadRelatives();
  } catch (error) {
    showError(error.message);
  }
});

loadRelatives();
