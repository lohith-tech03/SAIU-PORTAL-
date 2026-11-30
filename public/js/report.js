import { apiRequest, isLoggedIn, renderNavbar, showAlert, hideAlert } from './api.js';

const params = new URLSearchParams(window.location.search);
const initialType = params.get('type') === 'found' ? 'found' : 'lost';

renderNavbar(initialType === 'found' ? 'report-found' : 'report-lost');

if (!isLoggedIn()) {
  window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
}

const reportForm = document.getElementById('reportForm');
const typeSelect = document.getElementById('type');
const heading = document.getElementById('reportHeading');
const dateInput = document.getElementById('date');
const submitBtn = document.getElementById('submitReportBtn');

typeSelect.value = initialType;
dateInput.valueAsDate = new Date();

function updateHeading() {
  heading.textContent =
    typeSelect.value === 'found' ? 'Report a Found Item' : 'Report a Lost Item';
}

updateHeading();
typeSelect.addEventListener('change', updateHeading);

reportForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAlert('reportAlert');

  const formData = new FormData(reportForm);
  const title = formData.get('title').trim();
  const description = formData.get('description').trim();

  if (title.length < 2) {
    showAlert('reportAlert', 'Item name must be at least 2 characters.', 'error');
    return;
  }
  if (description.length < 10) {
    showAlert('reportAlert', 'Description must be at least 10 characters.', 'error');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';

  try {
    const data = await apiRequest('/api/items', {
      method: 'POST',
      body: formData
    });

    showAlert('reportAlert', data.message || 'Item reported successfully!', 'success');
    reportForm.reset();
    typeSelect.value = initialType;
    dateInput.valueAsDate = new Date();
    setTimeout(() => {
      window.location.href = `/item.html?id=${encodeURIComponent(data.item._id)}`;
    }, 1000);
  } catch (error) {
    showAlert('reportAlert', error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Report';
  }
});
