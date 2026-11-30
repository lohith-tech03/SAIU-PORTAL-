import {
  apiRequest,
  renderNavbar,
  createItemCardHtml,
  showAlert,
  hideAlert
} from './api.js';

renderNavbar('home');

const grid = document.getElementById('recentItemsGrid');
const chipsContainer = document.getElementById('categoryChips');
const heroSearchForm = document.getElementById('heroSearchForm');
const heroSearchInput = document.getElementById('heroSearchInput');

async function loadRecentItems(category = 'all') {
  hideAlert('homeAlert');
  try {
    const params = new URLSearchParams({ limit: '6', sort: 'newest' });
    if (category && category !== 'all') {
      params.set('category', category);
    }

    const data = await apiRequest(`/api/items?${params.toString()}`);
    if (!data.items || data.items.length === 0) {
      grid.innerHTML = '<div class="empty-state">No items found in this category yet.</div>';
      return;
    }

    grid.innerHTML = data.items.map(createItemCardHtml).join('');
  } catch (error) {
    showAlert('homeAlert', error.message, 'error');
    grid.innerHTML = '<div class="empty-state">Unable to load items right now.</div>';
  }
}

chipsContainer.addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;

  chipsContainer.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
  chip.classList.add('active');
  loadRecentItems(chip.dataset.category);
});

heroSearchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const query = heroSearchInput.value.trim();
  const url = query ? `/browse.html?search=${encodeURIComponent(query)}` : '/browse.html';
  window.location.href = url;
});

loadRecentItems();
