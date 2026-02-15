// Shopping Cart JavaScript

// Initialize cart from localStorage
let cart = JSON.parse(localStorage.getItem('bakeryCart')) || [];

// Update cart count in navigation
function updateCartCount() {
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCountElements = document.querySelectorAll('.cart-count, #cart-count-nav');
    cartCountElements.forEach(el => {
        if (el) el.textContent = cartCount;
    });
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('bakeryCart', JSON.stringify(cart));
    updateCartCount();
}

// Add item to cart - MAKE THIS GLOBALLY AVAILABLE
window.addToCart = function(productName, price) {
    const priceValue = parseFloat(price.replace('$', '').replace('₹', ''));
    const existingItem = cart.find(item => item.name === productName);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: productName,
            price: priceValue,
            quantity: 1
        });
    }
    
    saveCart();
    showAddedNotification(productName);
}

// Show notification when item is added
function showAddedNotification(productName) {
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">✓</span>
            <span class="notification-text">${productName} added to cart!</span>
            <a href="cart.html" class="notification-link">View Cart</a>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Update quantity
function updateQuantity(productName, change) {
    const item = cart.find(item => item.name === productName);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productName);
        } else {
            saveCart();
            displayCart();
        }
    }
}

// Remove item from cart
function removeFromCart(productName) {
    cart = cart.filter(item => item.name !== productName);
    saveCart();
    displayCart();
}

// Display cart items
function displayCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    const emptyCartMessage = document.getElementById('empty-cart-message');
    
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        cartItemsContainer.style.display = 'none';
        emptyCartMessage.style.display = 'block';
        document.querySelector('.order-summary').style.display = 'none';
        return;
    }
    
    cartItemsContainer.style.display = 'block';
    emptyCartMessage.style.display = 'none';
    document.querySelector('.order-summary').style.display = 'block';
    
    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h3>${item.name}</h3>
                <p class="cart-item-price">₹${item.price.toFixed(2)}</p>
            </div>
            <div class="cart-item-controls">
                <div class="quantity-controls">
                    <button class="qty-btn" onclick="updateQuantity('${item.name}', -1)">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity('${item.name}', 1)">+</button>
                </div>
                <p class="item-total">₹${(item.price * item.quantity).toFixed(2)}</p>
                <button class="remove-btn" onclick="removeFromCart('${item.name}')">🗑️</button>
            </div>
        </div>
    `).join('');
    
    updateOrderSummary();
}

// Update order summary
function updateOrderSummary() {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const tax = subtotal * 0.05;
    const delivery = subtotal > 0 ? 50 : 0;
    const total = subtotal + tax + delivery;
    
    const subtotalEl = document.getElementById('subtotal');
    const taxEl = document.getElementById('tax');
    const deliveryEl = document.getElementById('delivery');
    const totalEl = document.getElementById('total');
    const checkoutTotalEl = document.getElementById('checkout-total');
    
    if (subtotalEl) subtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
    if (taxEl) taxEl.textContent = `₹${tax.toFixed(2)}`;
    if (deliveryEl) deliveryEl.textContent = `₹${delivery.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `₹${total.toFixed(2)}`;
    if (checkoutTotalEl) checkoutTotalEl.textContent = `₹${total.toFixed(2)}`;
}

// Handle checkout
const checkoutBtn = document.getElementById('checkout-btn');
const checkoutModal = document.getElementById('checkout-modal');
const confirmationModal = document.getElementById('confirmation-modal');
const closeModalBtns = document.querySelectorAll('.close-modal');
const checkoutForm = document.getElementById('checkout-form');

if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        checkoutModal.style.display = 'flex';
        updateOrderSummary();
    });
}

closeModalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        checkoutModal.style.display = 'none';
    });
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === checkoutModal) {
        checkoutModal.style.display = 'none';
    }
});

// Payment method selection
const paymentRadios = document.querySelectorAll('input[name="payment"]');
const upiDetails = document.getElementById('upi-details');
const cardDetails = document.getElementById('card-details');

if (paymentRadios) {
    paymentRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            upiDetails.style.display = 'none';
            cardDetails.style.display = 'none';
            
            if (e.target.value === 'upi') {
                upiDetails.style.display = 'block';
            } else if (e.target.value === 'card') {
                cardDetails.style.display = 'block';
            }
        });
    });
}

// Handle checkout form submission
if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get form values
        const customerName = document.getElementById('customer-name').value;
        const customerEmail = document.getElementById('customer-email').value;
        const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
        
        // Generate order number
        const orderNumber = 'ORD' + Date.now();
        
        // Calculate total
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        const tax = subtotal * 0.05;
        const delivery = 50;
        const total = subtotal + tax + delivery;
        
        // Display confirmation
        document.getElementById('order-number').textContent = orderNumber;
        document.getElementById('order-total').textContent = `₹${total.toFixed(2)}`;
        document.getElementById('payment-method').textContent = 
            paymentMethod === 'cod' ? 'Cash on Delivery' : 
            paymentMethod === 'upi' ? 'UPI Payment' : 
            'Credit/Debit Card';
        document.getElementById('customer-email-confirm').textContent = customerEmail;
        
        // Hide checkout modal and show confirmation
        checkoutModal.style.display = 'none';
        confirmationModal.style.display = 'flex';
        
        // Clear cart
        cart = [];
        saveCart();
        
        // Send order details (in real app, this would go to a server)
        console.log('Order placed:', {
            orderNumber,
            customerName,
            customerEmail,
            paymentMethod,
            total,
            items: cart
        });
    });
}

// Card number formatting
const cardNumberInput = document.getElementById('card-number');
if (cardNumberInput) {
    cardNumberInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\s/g, '');
        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
        e.target.value = formattedValue;
    });
}

// Expiry date formatting
const expiryInput = document.getElementById('expiry');
if (expiryInput) {
    expiryInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2, 4);
        }
        e.target.value = value;
    });
}

// Initialize cart display on page load
if (document.getElementById('cart-items')) {
    displayCart();
}

// Update cart count on all pages
updateCartCount();

// Export functions for use in HTML onclick attributes
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
