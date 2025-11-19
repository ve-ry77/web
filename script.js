// Sample product data
const products = [
    {
        id: 1,
        title: "Headphone Nirkabel",
        category: "electronics",
        price: 1500000,
        description: "Headphone nirkabel berkualitas tinggi dengan fitur noise cancellation",
        image: "🎧",
        badge: "Terlaris"
    },
    {
        id: 2,
        title: "Smart Watch",
        category: "electronics",
        price: 3000000,
        description: "Smartwatch canggih dengan fitur monitoring kesehatan",
        image: "⌚",
        badge: "Baru"
    },
    {
        id: 3,
        title: "Kaos Desainer",
        category: "clothing",
        price: 450000,
        description: "Kaos katun premium dengan desain modern",
        image: "👕",
        badge: "Diskon"
    },
    {
        id: 4,
        title: "Jaket Kulit",
        category: "clothing",
        price: 2200000,
        description: "Jaket kulit asli untuk semua musim",
        image: "🧥",
        badge: "Terbatas"
    },
    {
        id: 5,
        title: "Kacamata Hitam",
        category: "accessories",
        price: 1200000,
        description: "Kacamata hitam dengan perlindungan UV dan frame stylish",
        image: "🕶️",
        badge: "Populer"
    },
    {
        id: 6,
        title: "Tas Ransel",
        category: "accessories",
        price: 900000,
        description: "Tas ransel tahan lama, sempurna untuk perjalanan dan kerja",
        image: "🎒",
        badge: "Trending"
    },
    {
        id: 7,
        title: "Mouse Gaming",
        category: "electronics",
        price: 750000,
        description: "Mouse gaming presisi tinggi dengan lampu RGB",
        image: "🖱️",
        badge: "Gaming"
    },
    {
        id: 8,
        title: "Sepatu Lari",
        category: "clothing",
        price: 1350000,
        description: "Sepatu lari nyaman dengan material yang breathable",
        image: "👟",
        badge: "Olahraga"
    }
];

// Global variables
let cart = [];
let currentFilter = 'all';

// Load cart from localStorage on page load
function loadCartFromStorage() {
    const savedCart = localStorage.getItem('tokoKitaCart');
    if (savedCart) {
        try {
            cart = JSON.parse(savedCart);
            updateCartDisplay();
            
            // Show notification if cart has items
            if (cart.length > 0) {
                const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
                // Delay notification to avoid showing immediately on page load
                setTimeout(() => {
                    showNotification(`Keranjang dimuat: ${totalItems} item tersimpan`, 'info');
                }, 1000);
            }
        } catch (error) {
            console.error('Error loading cart from localStorage:', error);
            cart = [];
            localStorage.removeItem('tokoKitaCart');
        }
    }
}

// Save cart to localStorage
function saveCartToStorage() {
    localStorage.setItem('tokoKitaCart', JSON.stringify(cart));
}

// DOM elements
const productsGrid = document.getElementById('productsGrid');
const cartSidebar = document.getElementById('cartSidebar');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const checkoutModal = document.getElementById('checkoutModal');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadCartFromStorage(); // Load cart from localStorage first
    renderProducts();
    setupEventListeners();
    updateCartDisplay();
});

// Setup event listeners
function setupEventListeners() {
    // Filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.category;
            renderProducts();
        });
    });

    // Search functionality
    searchInput.addEventListener('input', function() {
        const clearBtn = document.querySelector('.clear-search');
        if (this.value.trim() !== '') {
            clearBtn.style.display = 'block';
        } else {
            clearBtn.style.display = 'none';
        }
        renderProducts();
    });

    // Search on Enter key press
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            renderProducts();
            // Scroll to products section when searching
            document.getElementById('products').scrollIntoView({
                behavior: 'smooth'
            });
        }
    });

    // Checkout form
    document.getElementById('checkoutForm').addEventListener('submit', handleCheckout);
}

// Render products based on current filter and search
function renderProducts() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    let filteredProducts = products.filter(product => {
        const matchesCategory = currentFilter === 'all' || product.category === currentFilter;
        const matchesSearch = searchTerm === '' || 
                            product.title.toLowerCase().includes(searchTerm) ||
                            product.description.toLowerCase().includes(searchTerm) ||
                            product.category.toLowerCase().includes(searchTerm);
        return matchesCategory && matchesSearch;
    });

    // Clear previous results
    productsGrid.innerHTML = '';

    if (filteredProducts.length === 0) {
        // Show no results message
        productsGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: #666;">
                <i class="fas fa-search" style="font-size: 4rem; margin-bottom: 1rem; opacity: 0.3;"></i>
                <h3 style="margin-bottom: 1rem; color: #333;">Tidak ada produk ditemukan</h3>
                <p style="margin-bottom: 1.5rem;">Coba kata kunci lain atau periksa ejaan</p>
                <button onclick="clearSearch()" style="
                    background: #667eea;
                    color: white;
                    border: none;
                    padding: 0.8rem 1.5rem;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 600;
                ">Hapus Pencarian</button>
            </div>
        `;
        return;
    }

    // Show search results count
    if (searchTerm !== '') {
        const resultsHeader = document.createElement('div');
        resultsHeader.style.cssText = `
            grid-column: 1 / -1;
            text-align: center;
            margin-bottom: 1rem;
            padding: 1rem;
            background: #f8f9fa;
            border-radius: 8px;
            color: #333;
        `;
        resultsHeader.innerHTML = `
            <i class="fas fa-search" style="margin-right: 0.5rem;"></i>
            <strong>Ditemukan ${filteredProducts.length} produk untuk "${searchTerm}"</strong>
        `;
        productsGrid.appendChild(resultsHeader);
    }

    // Render products
    const productsHTML = filteredProducts.map(product => {
        // Highlight search terms in title and description
        const highlightText = (text, searchTerm) => {
            if (!searchTerm) return text;
            const regex = new RegExp(`(${searchTerm})`, 'gi');
            return text.replace(regex, '<mark style="background: #ffd700; padding: 2px 4px; border-radius: 3px;">$1</mark>');
        };

        return `
        <div class="product-card" data-category="${product.category}">
            ${product.badge ? `<div class="product-badge">${product.badge}</div>` : ''}
            <div class="product-image">
                <span style="font-size: 4rem;">${product.image}</span>
            </div>
            <div class="product-info">
                <div class="product-category">${highlightText(product.category, searchTerm)}</div>
                <h3 class="product-title">${highlightText(product.title, searchTerm)}</h3>
                <p class="product-description">${highlightText(product.description, searchTerm)}</p>
                <div class="product-price">Rp ${product.price.toLocaleString('id-ID')}</div>
                <div class="product-actions">
                    <button class="add-to-cart" onclick="addToCart(${product.id})">
                        <i class="fas fa-cart-plus"></i> Tambah ke Keranjang
                    </button>
                    <button class="wishlist-btn" onclick="toggleWishlist(${product.id})">
                        <i class="far fa-heart"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    }).join('');

    productsGrid.insertAdjacentHTML('beforeend', productsHTML);
}

// Add product to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCartDisplay();
    saveCartToStorage(); // Save to localStorage
    showNotification(`${product.title} ditambahkan ke keranjang!`);
    
    // Add animation to cart icon
    const cartIcon = document.querySelector('.cart-icon');
    cartIcon.style.transform = 'scale(1.2)';
    setTimeout(() => {
        cartIcon.style.transform = 'scale(1)';
    }, 200);
}

// Remove product from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartDisplay();
    saveCartToStorage(); // Save to localStorage
    showNotification('Item dihapus dari keranjang');
}

// Update product quantity in cart
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCartDisplay();
            saveCartToStorage(); // Save to localStorage
        }
    }
}

// Update cart display
function updateCartDisplay() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    cartCount.textContent = totalItems;
    cartTotal.textContent = totalPrice.toLocaleString('id-ID');

    // Show/hide clear cart button
    const clearCartBtn = document.querySelector('.clear-cart-btn');
    if (cart.length > 0) {
        clearCartBtn.style.display = 'flex';
    } else {
        clearCartBtn.style.display = 'none';
    }

    // Render cart items
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: #666;">
                <i class="fas fa-shopping-cart" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.3;"></i>
                <p>Keranjang Anda kosong</p>
            </div>
        `;
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-image">
                    <span style="font-size: 2rem;">${item.image}</span>
                </div>
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.title}</div>
                    <div class="cart-item-price">Rp ${item.price.toLocaleString('id-ID')}</div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                    <button class="remove-item" onclick="removeFromCart(${item.id})">
                        <i class="fas fa-trash"></i> Hapus
                    </button>
                </div>
            </div>
        `).join('');
    }
}

// Toggle cart sidebar
function toggleCart() {
    cartSidebar.classList.toggle('active');
    if (cartSidebar.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = 'auto';
    }
}

// Open checkout modal
function openCheckout() {
    if (cart.length === 0) {
        showNotification('Keranjang Anda kosong!', 'error');
        return;
    }
    
    updateOrderSummary();
    checkoutModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close checkout modal
function closeCheckout() {
    checkoutModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Update order summary in checkout
function updateOrderSummary() {
    const orderItems = document.getElementById('orderItems');
    const orderTotal = document.getElementById('orderTotal');
    
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    orderItems.innerHTML = cart.map(item => `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; padding: 0.5rem 0; border-bottom: 1px solid #f0f0f0;">
            <span>${item.title} x${item.quantity}</span>
            <span>Rp ${(item.price * item.quantity).toLocaleString('id-ID')}</span>
        </div>
    `).join('');
    
    orderTotal.textContent = totalPrice.toLocaleString('id-ID');
}

// Handle checkout form submission
function handleCheckout(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const fullName = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const address = document.getElementById('address').value;
    const payment = document.getElementById('payment').value;
    
    if (!fullName || !email || !address || !payment) {
        showNotification('Mohon isi semua field', 'error');
        return;
    }
    
    // Simulate order processing
    showNotification('Memproses pesanan Anda...', 'info');
    
    setTimeout(() => {
        // Clear cart
        cart = [];
        updateCartDisplay();
        saveCartToStorage(); // Save empty cart to localStorage
        
        // Close modals
        closeCheckout();
        toggleCart();
        
        // Show success message
        showNotification('Pesanan berhasil ditempatkan! Terima kasih atas pembelian Anda.', 'success');
        
        // Reset form
        e.target.reset();
        
        // Show order confirmation
        showOrderConfirmation(fullName, email);
    }, 2000);
}

// Show order confirmation
function showOrderConfirmation(name, email) {
    const confirmation = document.createElement('div');
    confirmation.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 2rem;
        border-radius: 15px;
        box-shadow: 0 20px 40px rgba(0,0,0,0.2);
        z-index: 1003;
        text-align: center;
        max-width: 400px;
        width: 90%;
    `;
    
    confirmation.innerHTML = `
        <div style="color: #28a745; font-size: 3rem; margin-bottom: 1rem;">
            <i class="fas fa-check-circle"></i>
        </div>
        <h3 style="margin-bottom: 1rem; color: #333;">Pesanan Dikonfirmasi!</h3>
        <p style="margin-bottom: 1rem; color: #666;">Terima kasih, ${name}!</p>
        <p style="margin-bottom: 1.5rem; color: #666;">Email konfirmasi telah dikirim ke ${email}</p>
        <button onclick="this.parentElement.remove()" style="
            background: #667eea;
            color: white;
            border: none;
            padding: 0.8rem 2rem;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
        ">Lanjut Belanja</button>
    `;
    
    document.body.appendChild(confirmation);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (confirmation.parentElement) {
            confirmation.remove();
        }
    }, 5000);
}

// Clear search function
function clearSearch() {
    searchInput.value = '';
    const clearBtn = document.querySelector('.clear-search');
    clearBtn.style.display = 'none';
    renderProducts();
    showNotification('Pencarian dihapus', 'info');
}

// Clear cart function
function clearCart() {
    if (cart.length === 0) {
        showNotification('Keranjang sudah kosong', 'info');
        return;
    }
    
    // Show confirmation dialog
    if (confirm('Apakah Anda yakin ingin mengosongkan keranjang?')) {
        cart = [];
        updateCartDisplay();
        saveCartToStorage();
        showNotification('Keranjang berhasil dikosongkan', 'success');
    }
}

// Toggle wishlist (placeholder function)
function toggleWishlist(productId) {
    const product = products.find(p => p.id === productId);
    showNotification(`${product.title} ditambahkan ke wishlist!`);
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? '#ff4757' : type === 'info' ? '#667eea' : '#28a745'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 1004;
        animation: slideInRight 0.3s ease;
        max-width: 300px;
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
            <i class="fas fa-${type === 'error' ? 'exclamation-circle' : type === 'info' ? 'info-circle' : 'check-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// Scroll to products section
function scrollToProducts() {
    document.getElementById('products').scrollIntoView({
        behavior: 'smooth'
    });
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(style);

// Close modals when clicking outside
document.addEventListener('click', function(e) {
    if (e.target === checkoutModal) {
        closeCheckout();
    }
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add scroll effect to header
window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(255, 255, 255, 0.98)';
        header.style.boxShadow = '0 2px 30px rgba(0, 0, 0, 0.15)';
    } else {
        header.style.background = 'rgba(255, 255, 255, 0.95)';
        header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
    }
});

// Add loading animation for product cards
function addLoadingAnimation() {
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Call loading animation when products are rendered
const originalRenderProducts = renderProducts;
renderProducts = function() {
    originalRenderProducts();
    setTimeout(addLoadingAnimation, 100);
};
