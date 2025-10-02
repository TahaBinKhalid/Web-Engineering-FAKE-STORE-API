// DOM Elements
const productGrid = document.getElementById('productGrid');
const categoryList = document.getElementById('categoryList');
const productModal = document.getElementById('productModal');
const modalBody = document.getElementById('modalBody');
const closeModal = document.querySelector('.close-modal');
const cartCount = document.querySelector('.cart-count');
const loadMoreBtn = document.getElementById('loadMore');

let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Update cart count
function updateCartCount() {
    cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
}

// Display products
function displayProducts(productsToDisplay) {
    productGrid.innerHTML = productsToDisplay.map(product => `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">
                <img src="${product.image}" alt="${product.title}">
            </div>
            <div class="product-info">
                <h4 class="product-title">${product.title}</h4>
                <p class="product-price">$${product.price}</p>
                <div class="product-rating">
                    ${'★'.repeat(Math.round(product.rating.rate))}${'☆'.repeat(5 - Math.round(product.rating.rate))}
                    (${product.rating.count})
                </div>
                <div class="product-actions">
                    <button class="btn view-details" data-id="${product.id}">View Details</button>
                    <button class="btn add-to-cart" data-id="${product.id}">Add to Cart</button>
                </div>
            </div>
        </div>
    `).join('');

    // Add event listeners to the new buttons
    document.querySelectorAll('.view-details').forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = parseInt(button.dataset.id);
            showProductDetails(productId);
        });
    });

    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = parseInt(button.dataset.id);
            addToCart(productId);
        });
    });
}

// Display categories
function displayCategories(categories) {
    categoryList.innerHTML = categories.map(category => `
        <div class="category-item" data-category="${category}">${category}</div>
    `).join('');

    // Add event listeners to categories
    document.querySelectorAll('.category-item').forEach(item => {
        item.addEventListener('click', () => {
            const category = item.dataset.category;
            filterProductsByCategory(category);
        });
    });
}

// Show product details in modal
async function showProductDetails(productId) {
    const product = await fetchProductById(productId);
    if (!product) return;

    modalBody.innerHTML = `
        <div class="modal-image">
            <img src="${product.image}" alt="${product.title}">
        </div>
        <div class="modal-details">
            <h3 class="modal-title">${product.title}</h3>
            <p class="modal-price">$${product.price}</p>
            <span class="modal-category">${product.category}</span>
            <p class="modal-description">${product.description}</p>
            <div class="modal-rating">
                Rating: ${'★'.repeat(Math.round(product.rating.rate))}${'☆'.repeat(5 - Math.round(product.rating.rate))}
                (${product.rating.count} reviews)
            </div>
            <div class="modal-actions">
                <button class="btn add-to-cart-modal" data-id="${product.id}">Add to Cart</button>
                <button class="btn">Buy Now</button>
            </div>
        </div>
    `;

    // Add event listener to modal add to cart button
    document.querySelector('.add-to-cart-modal').addEventListener('click', () => {
        addToCart(productId);
    });

    productModal.style.display = 'block';
}

// Add to cart function
function addToCart(productId) {
    const product = window.products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showAlert('Product added to cart!');
}

// Filter products by category
async function filterProductsByCategory(category) {
    const filteredProducts = await fetchProductsByCategory(category);
    displayProducts(filteredProducts);
    document.querySelectorAll('.category-item').forEach(item => {
        if (item.dataset.category === category) {
            item.style.backgroundColor = 'var(--primary-color)';
            item.style.color = 'white';
        } else {
            item.style.backgroundColor = 'white';
            item.style.color = 'var(--dark-color)';
        }
    });
}

// Show alert notification
function showAlert(message) {
    const alert = document.createElement('div');
    alert.className = 'alert-notification';
    alert.textContent = message;
    document.body.appendChild(alert);
    
    setTimeout(() => {
        alert.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        alert.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(alert);
        }, 300);
    }, 3000);
}

// Initialize event listeners
function initEventListeners() {
    // Close modal
    closeModal.addEventListener('click', () => {
        productModal.style.display = 'none';
    });

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === productModal) {
            productModal.style.display = 'none';
        }
    });

    // Load more products
    loadMoreBtn.addEventListener('click', async () => {
        const currentLimit = parseInt(loadMoreBtn.dataset.limit) || 8;
        const newLimit = currentLimit + 4;
        loadMoreBtn.dataset.limit = newLimit;
        const products = await fetchProducts(newLimit);
        displayProducts(products);
    });

    // Update cart count on page load
    updateCartCount();
}

// Single export statement at the end
export {
    displayProducts,
    displayCategories,
    showProductDetails,
    addToCart,
    filterProductsByCategory,
    showAlert,
    initEventListeners,
    updateCartCount
};