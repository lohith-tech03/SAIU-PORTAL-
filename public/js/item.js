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

renderNavbar('browse');

const container = document.getElementById('itemDetailContainer');
const params = new URLSearchParams(window.location.search);
const itemId = params.get('id');

async function loadItemDetails() {
  if (!itemId) {
    container.innerHTML = '<div class="empty-state">No item ID specified.</div>';
    return;
  }

  try {
    const data = await apiRequest(`/api/items/${encodeURIComponent(itemId)}`);
    const item = data.item;
    const currentUser = getUser();
    const isOwner = currentUser && item.reportedBy && currentUser.id === item.reportedBy._id;

    const imgHtml = item.imageUrl
      ? `<img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" class="detail-image" />`
      : `<div class="detail-image" style="height:280px;display:flex;align-items:center;justify-content:center;color:#64748b;">No Image Provided</div>`;

    let claimSectionHtml = '';
    if (item.type === 'found' && item.status !== 'resolved') {
      if (!isLoggedIn()) {
        claimSectionHtml = `
          <div class="panel" style="margin-top:1.5rem;">
            <h3 style="color:var(--navy);margin-bottom:0.5rem;">Is this your item?</h3>
            <p style="color:var(--muted);margin-bottom:1rem;">Please log in to submit an ownership claim for review.</p>
            <a href="/login.html?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}" class="btn btn-primary">Login to Claim</a>
          </div>
        `;
      } else if (!isOwner) {
        claimSectionHtml = `
          <div class="panel" style="margin-top:1.5rem;">
            <h3 style="color:var(--navy);margin-bottom:0.4rem;">Submit Ownership Claim</h3>
            <p style="color:var(--muted);font-size:0.9rem;margin-bottom:1rem;">
              Provide specific details (color, serial number, stickers, contents) to help the admin verify your ownership.
            </p>
            <div id="claimAlert" class="alert"></div>
            <form id="claimForm">
              <div class="form-group">
                <label for="proofDescription">Proof of Ownership *</label>
                <textarea id="proofDescription" class="form-control" minlength="10" required placeholder="Describe unique marks or contents..."></textarea>
              </div>
              <div class="form-group">
                <label for="contactInfo">Preferred Contact (Email / Phone)</label>
                <input type="text" id="contactInfo" class="form-control" value="${escapeHtml(currentUser?.email || '')}" />
              </div>
              <button type="submit" id="claimSubmitBtn" class="btn btn-gold">Submit Claim</button>
            </form>
          </div>
        `;
      }
    }

    container.innerHTML = `
      <div class="detail-grid">
        <div>${imgHtml}</div>
        <div>
          <div class="panel">
            <div class="card-badges" style="margin-bottom:0.85rem;">
              <span class="badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}">${escapeHtml(item.type)}</span>
              <span class="badge ${
                item.status === 'resolved' ? 'badge-resolved' : item.status === 'claimed' ? 'badge-claimed' : 'badge-open'
              }">${escapeHtml(item.status)}</span>
            </div>
            <h1 style="color:var(--navy);font-size:1.75rem;margin-bottom:0.75rem;">${escapeHtml(item.title)}</h1>
            <p style="margin-bottom:1.25rem;color:var(--text);">${escapeHtml(item.description)}</p>
            <div style="display:grid;gap:0.55rem;font-size:0.94rem;border-top:1px solid var(--border);padding-top:1rem;">
              <div><strong>Category:</strong> ${escapeHtml(item.category)}</div>
              <div><strong>Campus Location:</strong> ${escapeHtml(item.location)}</div>
              <div><strong>Date Reported:</strong> ${formatDate(item.date)}</div>
              <div><strong>Posted By:</strong> ${escapeHtml(item.reportedBy?.name || 'Campus Member')} (${escapeHtml(item.reportedBy?.studentId || 'N/A')})</div>
            </div>
          </div>
          ${claimSectionHtml}
        </div>
      </div>
    `;

    const claimForm = document.getElementById('claimForm');
    if (claimForm) {
      claimForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideAlert('claimAlert');
        const btn = document.getElementById('claimSubmitBtn');
        const proofDescription = document.getElementById('proofDescription').value.trim();
        const contactInfo = document.getElementById('contactInfo').value.trim();

        btn.disabled = true;
        btn.textContent = 'Submitting...';

        try {
          const res = await apiRequest('/api/claims', {
            method: 'POST',
            body: JSON.stringify({ itemId: item._id, proofDescription, contactInfo })
          });
          showAlert('claimAlert', res.message || 'Claim submitted!', 'success');
          claimForm.reset();
        } catch (err) {
          showAlert('claimAlert', err.message, 'error');
        } finally {
          btn.disabled = false;
          btn.textContent = 'Submit Claim';
        }
      });
    }
  } catch (error) {
    showAlert('itemAlert', error.message, 'error');
    container.innerHTML = '<div class="empty-state">Could not load item details.</div>';
  }
}

loadItemDetails();
