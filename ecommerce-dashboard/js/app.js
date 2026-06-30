import ProductManager from './productManager.js';

// --- DOM References ---
const tbody = document.getElementById('productTableBody');
const categoryFilter = document.getElementById('categoryFilter');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const reverseBtn = document.getElementById('reverseBtn');
const resetBtn = document.getElementById('resetBtn');

const statTotal = document.getElementById('statTotal');
const statValue = document.getElementById('statValue');
const statAvg = document.getElementById('statAvg');
const statMost = document.getElementById('statMost');
const statSome = document.getElementById('statSome');
const statEvery = document.getElementById('statEvery');

const manager = new ProductManager();

// State
let currentProducts = [...manager.products];
let isReversed = false;

// --- Populate Category Dropdown ---
// TOPIC: flatMap() + Set - Extract unique categories from products
function populateCategories() {
  // TOPIC: flatMap() is used to flatten the categories array (though map would suffice here, we use flatMap for demonstration)
  const categories = manager.products.flatMap((p) => [p.category]);
  // TOPIC: filter() + Set to get unique values
  const uniqueCategories = [...new Set(categories)];
  uniqueCategories.forEach((cat) => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    categoryFilter.appendChild(option);
  });
}
populateCategories();

// Inside app.js – replace the render() function with this:

function render(products) {
  if (!products || products.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:2rem; color:#64748b;">No products found</td></tr>`;
    updateStats([]);
    return;
  }

  // TOPIC: map() - Transform each product into a table row
  const rows = products.map((product) => {
    // TOPIC: some() - used inside map to check tech tag (optional)
    const hasTechTag = product.tags.some((tag) => tag === 'tech');

    return `
      <tr>
        <td>${product.id}</td>
        <td>${product.name}</td>
        <td>${product.category}</td>
        <td>$${product.price.toFixed(2)}</td>
        <td>${product.rating.toFixed(1)}</td>          <!-- No emoji -->
        <td>
          <span class="stock-badge ${product.inStock ? 'in-stock' : 'out-stock'}">
            ${product.inStock ? 'In Stock' : 'Out of Stock'}
          </span>
        </td>
        <td>
          ${product.tags.map(tag => `<span class="tag">${tag}</span>`).join(' ')}
        </td>
        <td>
          <button class="detail-btn" data-id="${product.id}">View</button>
        </td>
      </tr>
    `;
  }).join('');

  tbody.innerHTML = rows;

  // Event listeners for View buttons
  document.querySelectorAll('.detail-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.target.dataset.id);
      const product = manager.findProductById(id);
      if (product) {
        const index = manager.findProductIndex(id);
        alert(`Product: ${product.name}\nPrice: $${product.price}\nIndex in original list: ${index}\nIn Stock: ${product.inStock ? 'Yes' : 'No'}`);
      }
    });
  });

  updateStats(products);
}

// Also replace updateStats to use plain text:
function updateStats(products) {
  const stats = manager.getStats(products);

  statTotal.textContent = products.length;
  statValue.textContent = `$${stats.total.toFixed(2)}`;
  statAvg.textContent = `$${stats.avg.toFixed(2)}`;
  statMost.textContent = stats.mostExpensive ? `$${stats.mostExpensive.price}` : '$0';
  statSome.textContent = stats.hasExpensive ? 'Yes' : 'No';
  statEvery.textContent = stats.allInStock ? 'Yes' : 'No';
}


// --- Main Filtering Logic ---
function updateDashboard() {
  const category = categoryFilter.value;
  const search = searchInput.value;
  const sort = sortSelect.value;

  // 1. FILTER
  // TOPIC: filter() - Called inside manager.filterProducts
  let results = manager.filterProducts(category, search);

  // 2. SORT
  // TOPIC: sort() - Called inside manager.sortByPrice
  if (sort === 'price-asc') {
    results = manager.sortByPrice(results, 'asc');
  } else if (sort === 'price-desc') {
    results = manager.sortByPrice(results, 'desc');
  }

  // 3. REVERSE
  if (isReversed) {
    // TOPIC: reverse() - Called inside manager.reverseList
    results = manager.reverseList(results);
  }

  currentProducts = results;
  render(results);
}

// --- Event Listeners ---
categoryFilter.addEventListener('change', () => { isReversed = false; updateDashboard(); });
searchInput.addEventListener('input', () => { isReversed = false; updateDashboard(); });
sortSelect.addEventListener('change', () => { isReversed = false; updateDashboard(); });

// TOPIC: reverse() - Button to toggle reverse state
reverseBtn.addEventListener('click', () => {
  isReversed = !isReversed;
  updateDashboard();
});

resetBtn.addEventListener('click', () => {
  categoryFilter.value = 'all';
  searchInput.value = '';
  sortSelect.value = 'none';
  isReversed = false;
  updateDashboard();
});

// --- Initial Render ---
updateDashboard();

// --- Extra: Log all unique tags to console using flatMap ---
console.log('All unique tags:', manager.getAllTags());

// --- Extra: Find expensive products using filter ---
console.log('Products > $500:', manager.getExpensiveProducts(500));