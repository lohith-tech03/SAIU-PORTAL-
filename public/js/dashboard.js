import {
  apiRequest,
  escapeHtml,
  formatDate,
  getUser,
  isLoggedIn,
  renderNavbar,
  showAlert,
  hideAlert
} from './api.js';

renderNavbar('dashboard');

if (!isLoggedIn()) {
  window.location.href = '/login.html?redirect=/dashboard.html';
}

const user = getUser();
document.getElementById('welcomeHeading').textContent = `Welcome, ${user?.name || 'Student'}`;
document.getElementById('userMeta').textContent = `${user?.email || ''} ${user?.studentId ? '• ' + user.studentId : ''}`;

const myItemsBody = document.getElementById('myItemsBody');
const myClaimsBody = document.getElementById('myClaimsBody');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editItemForm');

let myItemsCache = [];

async function loadMyItems() {
  try {
    const data = await apiRequest('/api/items/my');
    myItemsCache = data.items || [];

    if (myItemsCache.length === 0) {
      myItemsBody.innerHTML =
        '<tr><td colspan="7" style="text-align:center;color:#64748b;">You have not reported any items yet.</td></tr>';
      return;
    }

    myItemsBody.innerHTML = myItemsCache
      .map(
        (item) => `
      <tr>
        <td><a href="/item.html?id=${encodeURIComponent(item._id)}" style="color:var(--navy);font-weight:600;">${escapeHtml(item.title)}</a></td>
        <td><span class="badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}">${escapeHtml(item.type)}</span></td>
        <td>${escapeHtml(item.category)}</td>
        <td>${escapeHtml(item.location)}</td>
        <td>${formatDate(item.date)}</td>
        <td><span class="badge badge-${escapeHtml(item.status)}">${escapeHtml(item.status)}</span></td>
        <td style="white-space:nowrap;">
          <button type="button" class="btn btn-secondary btn-sm edit-btn" data-id="${escapeHtml(item._id)}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm delete-btn" data-id="${escapeHtml(item._id)}">Delete</button>
        </td>
      </tr>
    `
      )
      .join('');
  } catch (error) {
    showAlert('dashboardAlert', error.message, 'error');
  }
}

async function loadMyClaims() {
  try {
    const data = await apiRequest('/api/claims/my');
    const claims = data.claims || [];

    if (claims.length === 0) {
      myClaimsBody.innerHTML =
        '<tr><td colspan="5" style="text-align:center;color:#64748b;">You have not submitted any claims yet.</td></tr>';
      return;
    }

    myClaimsBody.innerHTML = claims
      .map(
        (claim) => `
      <tr>
        <td>${
          claim.item
            ? `<a href="/item.html?id=${encodeURIComponent(claim.item._id)}" style="color:var(--navy);font-weight:600;">${escapeHtml(claim.item.title)}</a>`
            : 'Deleted Item'
        }</td>
        <td>${escapeHtml(claim.item?.location || 'N/A')}</td>
        <td>${escapeHtml(claim.proofDescription)}</td>
        <td><span class="badge badge-${escapeHtml(claim.status)}">${escapeHtml(claim.status)}</span></td>
        <td>${escapeHtml(claim.adminRemarks || '—')}</td>
      </tr>
    `
      )
      .join('');
  } catch (error) {
    showAlert('dashboardAlert', error.message, 'error');
  }
}

myItemsBody.addEventListener('click', async (e) => {
  const editBtn = e.target.closest('.edit-btn');
  if (editBtn) {
    const item = myItemsCache.find((i) => i._id === editBtn.dataset.id);
    if (!item) return;
    document.getElementById('editItemId').value = item._id;
    document.getElementById('editTitle').value = item.title;
    document.getElementById('editCategory').value = item.category;
    document.getElementById('editStatus').value = item.status;
    document.getElementById('editLocation').value = item.location;
    document.getElementById('editDescription').value = item.description;
    editModal.classList.add('open');
    return;
  }

  const deleteBtn = e.target.closest('.delete-btn');
  if (deleteBtn) {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    hideAlert('dashboardAlert');
    try {
      const res = await apiRequest(`/api/items/${encodeURIComponent(deleteBtn.dataset.id)}`, {
        method: 'DELETE'
      });
      showAlert('dashboardAlert', res.message || 'Listing deleted.', 'success');
      loadMyItems();
    } catch (error) {
      showAlert('dashboardAlert', error.message, 'error');
    }
  }
});

function closeEditModal() {
  editModal.classList.remove('open');
}

document.getElementById('closeModalBtn').addEventListener('click', closeEditModal);
document.getElementById('cancelEditBtn').addEventListener('click', closeEditModal);

editForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAlert('dashboardAlert');
  const id = document.getElementById('editItemId').value;

  try {
    const res = await apiRequest(`/api/items/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: document.getElementById('editTitle').value.trim(),
        category: document.getElementById('editCategory').value,
        status: document.getElementById('editStatus').value,
        location: document.getElementById('editLocation').value.trim(),
        description: document.getElementById('editDescription').value.trim()
      })
    });
    closeEditModal();
    showAlert('dashboardAlert', res.message || 'Listing updated!', 'success');
    loadMyItems();
  } catch (error) {
    showAlert('dashboardAlert', error.message, 'error');
  }
});

loadMyItems();
loadMyClaims();
