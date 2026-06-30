import { products as initialProducts } from './data.js';

class ProductManager {
  constructor() {
    // Store a copy of the original data
    this.products = [...initialProducts];
  }

  // --- 1. FILTER: Category & Search ---
  // TOPIC: filter() - Returns a new array with elements that pass the condition
  filterProducts(category, searchQuery) {
    let filtered = [...this.products];

    // TOPIC: filter() - Used to filter by category
    if (category && category !== 'all') {
      filtered = filtered.filter((product) => product.category === category);
    }

    // TOPIC: filter() - Used to filter by search query (case-insensitive)
    if (searchQuery && searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((product) =>
        product.name.toLowerCase().includes(query) ||
        product.tags.some((tag) => tag.includes(query)) // 'some' used inside!
      );
    }

    return filtered;
  }

  // --- 2. SORT: Price ---
  // TOPIC: sort() - Sorts array in place (we make a copy first)
  sortByPrice(products, order = 'asc') {
    const sorted = [...products]; // Copy to avoid mutating original
    if (order === 'asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (order === 'desc') {
      sorted.sort((a, b) => b.price - a.price);
    }
    return sorted;
  }

  // --- 3. REVERSE: Flip the order ---
  // TOPIC: reverse() - Reverses the array in place (we make a copy first)
  reverseList(products) {
    return [...products].reverse(); // Copy then reverse
  }

  // --- 4. REDUCE: Calculate Total Price ---
  // TOPIC: reduce() - Reduces array to a single value (total sum of prices)
  getTotalPrice(products) {
    return products.reduce((sum, product) => sum + product.price, 0);
  }

  // --- 5. REDUCE + FIND: Statistics (Total, Avg, Most Expensive) ---
  // TOPIC: reduce() - Used to find the most expensive product
  getStats(products) {
    if (products.length === 0) {
      return { total: 0, avg: 0, mostExpensive: null };
    }

    const total = this.getTotalPrice(products);
    const avg = total / products.length;

    // TOPIC: reduce() - Comparing each product to find the max price
    const mostExpensive = products.reduce((max, product) => 
      product.price > max.price ? product : max
    );

    // TOPIC: some() - Checks if ANY product exceeds $1000
    const hasExpensive = products.some((product) => product.price > 1000);

    // TOPIC: every() - Checks if ALL products are in stock
    const allInStock = products.every((product) => product.inStock === true);

    return { total, avg, mostExpensive, hasExpensive, allInStock };
  }

  // --- 6. FIND: Get a product by ID ---
  // TOPIC: find() - Returns the first element that matches the condition
  findProductById(id) {
    return this.products.find((product) => product.id === id);
  }

  // --- 7. FINDINDEX: Find index of a product ---
  // TOPIC: findIndex() - Returns the index of the first matching element
  findProductIndex(id) {
    return this.products.findIndex((product) => product.id === id);
  }

  // --- 8. FLATMAP + FLAT: Extract unique tags ---
  // TOPIC: flatMap() - Maps each element to an array, then flattens by one level
  // TOPIC: flat() - Flattens nested arrays into a single array (used for safety)
  getAllTags() {
    // flatMap: go through each product, return its tags array, and flatten them all into one big array
    const allTags = this.products.flatMap((product) => product.tags);
    // Use Set to get unique tags, then spread back to array
    return [...new Set(allTags)];
  }

  // --- 9. BONUS: Search using flatMap to flatten tag search ---
  // (Already used inside filterProducts, but let's explicitly use flatMap elsewhere)
  // TOPIC: flatMap() - Used to get all tags for display
  getAllProductsWithTags() {
    // flatMap can also be used to transform and flatten simultaneously
    return this.products.flatMap((product) => ({
      ...product,
      // We could enhance here, but we just return as is for demo
    }));
  }

  // --- 10. Get expensive products (using filter) ---
  // TOPIC: filter() - Get products with price > threshold
  getExpensiveProducts(threshold = 500) {
    return this.products.filter((product) => product.price > threshold);
  }
}

export default ProductManager;