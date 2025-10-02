const API_BASE_URL = 'https://fakestoreapi.com';

// 1. Fetch all products
async function fetchProducts(limit = 8) {
    try {
        const response = await fetch(`${API_BASE_URL}/products?limit=${limit}`);
        if (!response.ok) throw new Error('Network response was not ok');
        return await response.json();
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
}

// 2. Fetch single product by ID
async function fetchProductById(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/products/${id}`);
        if (!response.ok) throw new Error('Network response was not ok');
        return await response.json();
    } catch (error) {
        console.error('Error fetching product:', error);
        return null;
    }
}

// 3. Fetch all categories
async function fetchCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/products/categories`);
        if (!response.ok) throw new Error('Network response was not ok');
        return await response.json();
    } catch (error) {
        console.error('Error fetching categories:', error);
        return [];
    }
}

// 4. Fetch products by category
async function fetchProductsByCategory(category) {
    try {
        const response = await fetch(`${API_BASE_URL}/products/category/${category}`);
        if (!response.ok) throw new Error('Network response was not ok');
        return await response.json();
    } catch (error) {
        console.error('Error fetching products by category:', error);
        return [];
    }
}

export {
    fetchProducts,
    fetchProductById,
    fetchCategories,
    fetchProductsByCategory
};