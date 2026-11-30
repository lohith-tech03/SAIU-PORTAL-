import {
  apiRequest,
  escapeHtml,
  isAdmin,
  isLoggedIn,
  renderNavbar,
  showAlert,
  hideAlert
} from './api.js';

renderNavbar('admin');

if (!isLoggedIn() || !isAdmin()) {
  window.location.href = '/login.html';
}

const adminClaimsBody = document.getElementById('adminClaimsBody');
const adminItemsBody = document.getElementById('adminItemsBody');

async function loadStats() {
  try {
    const data = await apiRequest('/api/admin/stats');
    const s = data.stats;
    document.getElementById('statUsers').textContent = s.totalUsers;
    document.getElementById('statLost').textContent = s.lostItems;
    document.getElementById('statFound').textContent = s.foundItems;
    document.getElementById('statPendingClaims').textContent = s.pendingClaims;
  } catch (error) {
    showAlert('adminAlert', error.message, 'error');
  }
}

async function loadClaims() {
  try {
    const data = await apiRequest('/api/admin/claims');
    const claims = data.claims || [];

    if (claims.length === 0) {
      adminClaimsBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No claims submitted yet.</td></tr>';
      return;
    }

    adminClaimsBody.innerHTML = claims
      .map(
        (c) => `
      <tr>
        <td>${escapeHtml(c.item?.title || 'Deleted Item')}</td>
        <td>
          <strong>${escapeHtml(c.claimant?.name || 'Unknown')}</strong><br/>
          <span style="font-size:0.82rem;color:#64748b;">${escapeHtml(c.claimant?.email || '')}</span>
        </td>
        <td>${escapeHtml(c.proofDescription)}</td>
        <td><span class="badge badge-${escapeHtml(c.status)}">${escapeHtml(c.status)}</span></td>
        <td style="white-space:nowrap;">
          <button type="button" class="btn btn-success btn-sm claim-action-btn" data-id="${escapeHtml(c._id)}" data-status="approved" ${c.status === 'approved' ? 'disabled' : ''}>Approve</button>
          <button type="button" class="btn btn-danger btn-sm claim-action-btn" data-id="${escapeHtml(c._id)}" data-status="rejected" ${c.status === 'rejected' ? 'disabled' : ''}>Reject</button>
        </td>
      </tr>
    `
      )
      .join('');
  } catch (error) {
    showAlert('adminAlert', error.message, 'error');
  }
}

async function loadItems() {
  try {
    const data = await apiRequest('/api/admin/items');
    const items = data.items || [];

    if (items.length === 0) {
      adminItemsBody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No items reported yet.</td></tr>';
      return;
    }

    adminItemsBody.innerHTML = items
      .map(
        (item) => `
      <tr>
        <td><a href="/item.html?id=${encodeURIComponent(item._id)}" style="color:var(--navy);font-weight:600;">${escapeHtml(item.title)}</a></td>
        <td><span class="badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}">${escapeHtml(item.type)}</span></td>
        <td>${escapeHtml(item.category)}</td>
        <td>${escapeHtml(item.location)}</td>
        <td>${escapeHtml(item.reportedBy?.name || 'Unknown')}</td>
        <td>
          <select class="form-control status-select" data-id="${escapeHtml(item._id)}" style="padding:0.3rem 0.5rem;font-size:0.85rem;">
            <option value="open" ${item.status === 'open' ? 'selected' : ''}>open</option>
            <option value="claimed" ${item.status === 'claimed' ? 'selected' : ''}>claimed</option>
            <option value="resolved" ${item.status === 'resolved' ? 'selected' : ''}>resolved</option>
          </select>
        </td>
        <td>
          <button type="button" class="btn btn-danger btn-sm admin-delete-btn" data-id="${escapeHtml(item._id)}">Delete</button>
        </td>
      </tr>
    `
      )
      .join('');
  } catch (error) {
    showAlert('adminAlert', error.message, 'error');
  }
}

adminClaimsBody.addEventListener('click', async (e) => {
  const btn = e.target.closest('.claim-action-btn');
  if (!btn) return;
  hideAlert('adminAlert');

  const claimId = btn.dataset.id;
  const status = btn.dataset.status;
  const adminRemarks = prompt(`Optional remarks for ${status} claim:`, '') ?? '';

  try {
    const res = await apiRequest(`/api/admin/claims/${encodeURIComponent(claimId)}`, {
      method: 'PUT',
      body: JSON.stringify({ status, adminRemarks })
    });
    showAlert('adminAlert', res.message || `Claim ${status}.`, 'success');
    await Promise.all([loadStats(), loadClaims(), loadItems()]);
  } catch (error) {
    showAlert('adminAlert', error.message, 'error');
  }
});

adminItemsBody.addEventListener('change', async (e) => {
  const select = e.target.closest('.status-select');
  if (!select) return;
  hideAlert('adminAlert');

  try {
    const res = await apiRequest(`/api/admin/items/${encodeURIComponent(select.dataset.id)}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status: select.value })
    });
    showAlert('adminAlert', res.message || 'Item status updated.', 'success');
    loadStats();
  } catch (error) {
    showAlert('adminAlert', error.message, 'error');
  }
});

adminItemsBody.addEventListener('click', async (e) => {
  const btn = e.target.closest('.admin-delete-btn');
  if (!btn) return;
  if (!confirm('Delete this item and its associated claims?')) return;
  hideAlert('adminAlert');

  try {
    const res = await apiRequest(`/api/items/${encodeURIComponent(btn.dataset.id)}`, {
      method: 'DELETE'
    });
    showAlert('adminAlert', res.message || 'Item deleted.', 'success');
    await Promise.all([loadStats(), loadClaims(), loadItems()]);
  } catch (error) {
    showAlert('adminAlert', error.message, 'error');
  }
});

Promise.all([loadStats(), loadClaims(), loadItems()]);
