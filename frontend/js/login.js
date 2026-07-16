const employeeIdInput = document.getElementById('employeeId');
const passwordInput = document.getElementById('password');
const loginBtn = document.getElementById('login-btn');
const errorMessage = document.getElementById('error-message');

const showError = (message) => {
  errorMessage.textContent = message;
  errorMessage.classList.remove('hidden');
};

const clearError = () => {
  errorMessage.textContent = '';
  errorMessage.classList.add('hidden');
};

const validateEmployeeId = (value) => {
  if (!value) return 'Employee ID is required.';
  if (!/^1\d{5}$/.test(value)) {
    return 'Employee ID must start with 1 and contain exactly 6 digits.';
  }
  return null;
};

loginBtn.addEventListener('click', async (event) => {
  event.preventDefault();
  clearError();

  const employeeId = employeeIdInput.value.trim();
  const password = passwordInput.value.trim();
  const validationError = validateEmployeeId(employeeId);
  if (validationError) {
    showError(validationError);
    return;
  }

  if (!password) {
    showError('Password is required.');
    return;
  }

  try {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeId, password }),
    });
    const contentType = response.headers.get('content-type') || '';

    if (!response.ok) {
      let errMessage = 'Invalid login credentials.';
      try {
        if (contentType.includes('application/json')) {
          const data = await response.json();
          errMessage = data.message || errMessage;
        } else {
          const text = await response.text();
          // use server text if available (strip HTML tags if present)
          errMessage = text || errMessage;
        }
      } catch (e) {
        // Fall back to generic message
      }
      showError(errMessage);
      return;
    }

    // success - parse JSON body
    const data = contentType.includes('application/json') ? await response.json() : null;
    if (!data) {
      showError('Unexpected server response.');
      return;
    }

    localStorage.setItem('rinl_token', data.token);
    localStorage.setItem('rinl_user', JSON.stringify(data.employee));
    window.location.href = 'dashboard.html';
  } catch (error) {
    showError(error.message || 'Unable to reach server. Please try again later.');
  }
});
