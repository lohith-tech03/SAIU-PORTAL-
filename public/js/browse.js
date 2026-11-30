import {
  apiRequest,
  renderNavbar,
  createItemCardHtml,
  showAlert,
  hideAlert
} from './api.js';

renderNavbar('browse');

const filterForm = document.getElementById('filterForm');
const searchInput = document.getElementById('searchInput');
const typeFilter = document.getElementById('typeFilter');
const categoryFilter = document.getElementById('categoryFilter');
const locationFilter = document.getElementById('locationFilter');
const sortFilter = document.getElementById('sortFilter');
const resetBtn = document.getElementById('resetFiltersBtn');
const browseGrid = document.getElementById('browseGrid');
const resultsCount = document.getElementById('resultsCount');

// Pre-fill keyword from URL query if redirected from home search
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get('search')) {
  searchInput.value = urlParams.get('search');
}

async function fetchAndRenderItems() {
  hideAlert('browseAlert');
  const params = new URLSearchParams();

  if (searchInput.value.trim()) params.set('search', searchInput.value.trim());
  if (typeFilter.value !== 'all') params.set('type', typeFilter.value);
  if (categoryFilter.value !== 'all') params.set('category', categoryFilter.value);
  if (locationFilter.value !== 'all') params.set('location', locationFilter.value);
  params.set('sort', sortFilter.value);

  try {
    const data = await apiRequest(`/api/items?${params.toString()}`);
    resultsCount.textContent = `${data.count} item${data.count === 1 ? '' : 's'} found`;

    if (!data.items || data.items.length === 0) {
      browseGrid.innerHTML =
        '<div class="empty-state">No matching items found. Try adjusting your search or filters.</div>';
      return;
    }

    browseGrid.innerHTML = data.items.map(createItemCardHtml).join('');
  } catch (error) {
    showAlert('browseAlert', error.message, 'error');
    browseGrid.innerHTML = '<div class="empty-state">Failed to load items.</div>';
  }
}

filterForm.addEventListener('submit', (e) => {
  e.preventDefault();
  fetchAndRenderItems();
});

[typeFilter, categoryFilter, locationFilter, sortFilter].forEach((el) => {
  el.addEventListener('change', fetchAndRenderItems);
});

resetBtn.addEventListener('click', () => {
  searchInput.value = '';
  typeFilter.value = 'all';
  categoryFilter.value = 'all';
  locationFilter.value = 'all';
  sortFilter.value = 'newest';
  fetchAndRenderItems();
});

fetchAndRenderItems();
