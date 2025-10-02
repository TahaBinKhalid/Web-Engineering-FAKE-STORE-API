import { fetchProducts, fetchProductById, fetchCategories, fetchProductsByCategory } from './api.js';

// Global variables
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let products = [];
let categories = [];

// DOM Elements
const appContent = document.getElementById('app-content');
const cartCount = document.querySelector('.cart-count');

// Initialize the app based on current page
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    
    // Determine which page we're on and load appropriate content
    const path = window.location.pathname.split('/').pop();
    
    if (path === 'products.html' || path === '') {
        loadProductsPage();
    } else if (path === 'product-detail.html') {
        loadProductDetailPage();
    } else if (path === 'cart.html') {
        loadCartPage();
    } else {
        loadHomePage();
    }
});

// Functions to load different pages
async function loadHomePage() {
    const [productsData, categoriesData] = await Promise.all([
        fetchProducts(),
        fetchCategories()
    ]);
    
    products = productsData;
    categories = categoriesData;
    
    appContent.innerHTML = `
        <section class="hero">
            <div class="container">
                <h2>Welcome to ShopEasy</h2>
                <p>Discover amazing products at great prices</p>
            </div>
        </section>

        <section class="categories">
            <div class="container">
                <h3>Shop by Category</h3>
                <div class="category-list">
                    ${categories.map(category => `
                        <div class="category-card">
                            <a href="products.html?category=${category}">
                                <h4>${category.charAt(0).toUpperCase() + category.slice(1)}</h4>
                            </a>
                        </div>
                    `).join('')}
                </div>
            </div>
        </section>

        <section class="products">
            <div class="container">
                <h3>Featured Products</h3>
                <div class="product-grid">
                    ${products.map(product => createProductCard(product)).join('')}
                </div>
                <a href="products.html" class="btn">View All Products</a>
            </div>
        </section>
    `;
    
    // Add event listeners to product cards
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('add-to-cart')) {
                const productId = card.dataset.id;
                window.location.href = `product-detail.html?id=${productId}`;
            }
        });
    });
    
    // Add to cart functionality
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = button.dataset.id;
            addToCart(productId);
        });
    });
}

async function loadProductsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    const sort = urlParams.get('sort');
    
    let apiUrl = 'https://fakestoreapi.com/products';
    if (category) {
        apiUrl = `https://fakestoreapi.com/products/category/${category}`;
    }
    
    const response = await fetch(apiUrl);
    products = await response.json();
    
    // Sort products if needed
    if (sort) {
        sortProducts(sort);
    }
    
    const categoriesResponse = await fetch('https://fakestoreapi.com/products/categories');
    categories = await categoriesResponse.json();
    
    appContent.innerHTML = `
        <section class="products">
            <div class="container">
                <h2>${category ? category.charAt(0).toUpperCase() + category.slice(1) : 'All Products'}</h2>
                <div class="product-filters">
                    <select id="categoryFilter">
                        <option value="">All Categories</option>
                        ${categories.map(cat => `
                            <option value="${cat}" ${category === cat ? 'selected' : ''}>${cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                        `).join('')}
                    </select>
                    <select id="sortBy">
                        <option value="default" ${!sort || sort === 'default' ? 'selected' : ''}>Default</option>
                        <option value="price-low" ${sort === 'price-low' ? 'selected' : ''}>Price: Low to High</option>
                        <option value="price-high" ${sort === 'price-high' ? 'selected' : ''}>Price: High to Low</option>
                        <option value="name-asc" ${sort === 'name-asc' ? 'selected' : ''}>Name: A-Z</option>
                        <option value="name-desc" ${sort === 'name-desc' ? 'selected' : ''}>Name: Z-A</option>
                    </select>
                </div>
                <div class="product-grid">
                    ${products.map(product => createProductCard(product)).join('')}
                </div>
            </div>
        </section>
    `;
    
    // Add event listeners
    document.getElementById('categoryFilter').addEventListener('change', (e) => {
        const category = e.target.value;
        if (category) {
            window.location.href = `products.html?category=${category}`;
        } else {
            window.location.href = 'products.html';
        }
    });
    
    document.getElementById('sortBy').addEventListener('change', (e) => {
        const sort = e.target.value;
        const urlParams = new URLSearchParams(window.location.search);
        urlParams.set('sort', sort);
        window.location.search = urlParams.toString();
    });
    
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('add-to-cart')) {
                const productId = card.dataset.id;
                window.location.href = `product-detail.html?id=${productId}`;
            }
        });
    });
    
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = button.dataset.id;
            addToCart(productId);
        });
    });
}

async function loadProductDetailPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    if (!productId) {
        window.location.href = 'products.html';
        return;
    }
    
    // Fetch product details
    const response = await fetch(`https://fakestoreapi.com/products/${productId}`);
    const product = await response.json();
    
    // Fetch related products (from same category)
    const relatedResponse = await fetch(`https://fakestoreapi.com/products/category/${product.category}`);
    let relatedProducts = await relatedResponse.json();
    relatedProducts = relatedProducts.filter(p => p.id !== product.id).slice(0, 4);
    
    appContent.innerHTML = `
        <section class="product-detail">
            <div class="container">
                <div class="breadcrumb">
                    <a href="index.html">Home</a> &gt; 
                    <a href="products.html">Products</a> &gt; 
                    <a href="products.html?category=${product.category}">${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</a> &gt; 
                    <span>${product.title}</span>
                </div>
                
                <div class="product-detail-container">
                    <div class="product-image">
                        <img src="${product.image}" alt="${product.title}">
                    </div>
                    <div class="product-info">
                        <h1>${product.title}</h1>
                        <div class="product-rating">
                            ${renderRating(product.rating.rate)}
                            <span>(${product.rating.count} reviews)</span>
                        </div>
                        <div class="product-price">$${product.price.toFixed(2)}</div>
                        <p class="product-description">${product.description}</p>
                        
                        <div class="product-actions">
                            <div class="quantity-selector">
                                <button class="quantity-btn" id="decrease-qty">-</button>
                                <input type="number" id="product-quantity" value="1" min="1">
                                <button class="quantity-btn" id="increase-qty">+</button>
                            </div>
                            <button class="btn add-to-cart" data-id="${product.id}">Add to Cart</button>
                        </div>
                        
                        <div class="product-meta">
                            <div><strong>Category:</strong> ${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</div>
                        </div>
                    </div>
                </div>
                
                ${relatedProducts.length > 0 ? `
                <div class="related-products">
                    <h3>You may also like</h3>
                    <div class="product-grid">
                        ${relatedProducts.map(p => createProductCard(p)).join('')}
                    </div>
                </div>
                ` : ''}
            </div>
        </section>
    `;
    
    // Add event listeners for quantity selector
    document.getElementById('decrease-qty').addEventListener('click', () => {
        const quantityInput = document.getElementById('product-quantity');
        if (quantityInput.value > 1) {
            quantityInput.value = parseInt(quantityInput.value) - 1;
        }
    });
    
    document.getElementById('increase-qty').addEventListener('click', () => {
        const quantityInput = document.getElementById('product-quantity');
        quantityInput.value = parseInt(quantityInput.value) + 1;
    });
    
    // Add to cart button
    document.querySelector('.add-to-cart').addEventListener('click', () => {
        const quantity = parseInt(document.getElementById('product-quantity').value);
        addToCart(productId, quantity);
    });
    
    // Related products click handlers
    document.querySelectorAll('.related-products .product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('add-to-cart')) {
                const productId = card.dataset.id;
                window.location.href = `product-detail.html?id=${productId}`;
            }
        });
    });
    
    document.querySelectorAll('.related-products .add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = button.dataset.id;
            addToCart(productId);
        });
    });
}

async function loadCartPage() {
    if (cart.length === 0) {
        appContent.innerHTML = `
            <section class="cart-page">
                <div class="container">
                    <h2>Your Shopping Cart</h2>
                    <div class="cart-container">
                        <div class="cart-items">
                            <div class="empty-cart-message">
                                <p>Your cart is empty</p>
                                <a href="products.html" class="btn">Continue Shopping</a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        `;
        return;
    }
    
    // Fetch product details for all items in cart
    const productPromises = cart.map(item => 
        fetch(`https://fakestoreapi.com/products/${item.id}`).then(res => res.json())
    );
    
    const products = await Promise.all(productPromises);
    
    // Calculate totals
    const subtotal = cart.reduce((sum, item, index) => {
        return sum + (products[index].price * item.quantity);
    }, 0);
    
    appContent.innerHTML = `
        <section class="cart-page">
            <div class="container">
                <h2>Your Shopping Cart</h2>
                <div class="cart-container">
                    <div class="cart-items">
                        ${cart.map((item, index) => createCartItem(item, products[index])).join('')}
                    </div>
                    
                    <div class="cart-summary">
                        <h3>Order Summary</h3>
                        <div class="summary-details">
                            <div class="summary-row">
                                <span>Subtotal</span>
                                <span>$${subtotal.toFixed(2)}</span>
                            </div>
                            <div class="summary-row">
                                <span>Shipping</span>
                                <span>Free</span>
                            </div>
                            <div class="summary-row total">
                                <span>Total</span>
                                <span>$${subtotal.toFixed(2)}</span>
                            </div>
                        </div>
                        <button class="btn checkout-btn">Proceed to Checkout</button>
                    </div>
                </div>
            </div>
        </section>
    `;
    
    // Add event listeners for quantity changes and remove buttons
    document.querySelectorAll('.cart-item-quantity').forEach(input => {
        input.addEventListener('change', (e) => {
            const productId = parseInt(e.target.dataset.id);
            const newQuantity = parseInt(e.target.value);
            
            if (newQuantity < 1) {
                removeFromCart(productId);
            } else {
                updateCartItemQuantity(productId, newQuantity);
            }
        });
    });
    
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = parseInt(e.target.dataset.id);
            removeFromCart(productId);
        });
    });
    
    document.querySelector('.checkout-btn').addEventListener('click', () => {
        alert('Checkout functionality would be implemented here!');
    });
}

// Helper functions
function createProductCard(product) {
    return `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">
                <img src="${product.image}" alt="${product.title}">
            </div>
            <div class="product-info">
                <h4 class="product-title">${product.title}</h4>
                <div class="product-rating">
                    ${renderRating(product.rating.rate)}
                </div>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <button class="btn add-to-cart" data-id="${product.id}">Add to Cart</button>
            </div>
        </div>
    `;
}

function createCartItem(item, product) {
    return `
        <div class="cart-item" data-id="${item.id}">
            <div class="cart-item-image">
                <img src="${product.image}" alt="${product.title}">
            </div>
            <div class="cart-item-details">
                <h4>${product.title}</h4>
                <div class="cart-item-price">$${product.price.toFixed(2)}</div>
                <div class="cart-item-quantity-controls">
                    <input type="number" class="cart-item-quantity" 
                           data-id="${item.id}" 
                           value="${item.quantity}" min="1">
                    <button class="remove-item" data-id="${item.id}">Remove</button>
                </div>
            </div>
        </div>
    `;
}

function renderRating(rate) {
    const fullStars = Math.floor(rate);
    const hasHalfStar = rate % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    
    if (hasHalfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    
    return stars;
}

function sortProducts(sortType) {
    switch(sortType) {
        case 'price-low':
            products.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            products.sort((a, b) => b.price - a.price);
            break;
        case 'name-asc':
            products.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'name-desc':
            products.sort((a, b) => b.title.localeCompare(a.title));
            break;
        default:
            // Default sorting (no change)
            break;
    }
}

// Cart functions
function addToCart(productId, quantity = 1) {
    const existingItem = cart.find(item => item.id === parseInt(productId));
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: parseInt(productId),
            quantity: quantity
        });
    }
    
    saveCart();
    updateCartCount();
    
    // Show a notification
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = 'Item added to cart!';
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 2000);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    loadCartPage(); // Refresh the cart page
}

function updateCartItemQuantity(productId, quantity) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = quantity;
        saveCart();
        updateCartCount();
        loadCartPage(); // Refresh the cart page to update totals
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCount) {
        cartCount.textContent = count;
    }
}