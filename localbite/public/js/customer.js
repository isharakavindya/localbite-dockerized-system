// Simple State Management
let menuItems = [];
let cart = [];

const token = localStorage.getItem('localbite_token');

// Force user back to login if they try accessing this directly without token
if (!token) {
    window.location.href = '/login';
}

// Fetch headers we'll reuse
const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
};

document.addEventListener('DOMContentLoaded', () => {
    loadMenu();
    loadOrders();
});

// UI function to toggle sections like single-page apps do natively
function showSection(sectionId) {
    document.getElementById('menu-section').style.display = 'none';
    document.getElementById('cart-section').style.display = 'none';
    document.getElementById('orders-section').style.display = 'none';

    document.getElementById(sectionId).style.display = 'block';

    if (sectionId === 'orders-section') loadOrders();
}

async function loadMenu() {
    try {
        const response = await fetch('/api/food');
        const data = await response.json();

        if (data.success) {
            menuItems = data.data; // save to global array
            renderMenu(menuItems);
        }
    } catch (error) {
        console.error("Failed to load food menu", error);
    }
}

function renderMenu(items) {
    const grid = document.getElementById('menu-grid');
    grid.innerHTML = ''; // clear current

    if (items.length === 0) {
        grid.innerHTML = '<p>No meals available right now. We are cooking something up!</p>';
        return;
    }

    items.forEach(item => {
        // We use innerHTML to build cards efficiently
        const card = document.createElement('div');
        card.className = 'food-card';
        card.innerHTML = `
            <div class="food-img">
                ${item.image ? `<img src="/images/${item.image}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px 8px 0 0;">` : 'No Image Available'}
            </div>
            <div class="food-info">
                <h3>${item.name} <small style="color: grey; font-size: 14px;">(${item.category})</small></h3>
                <p style="color: #666; font-size: 0.9rem;">${item.description}</p>
                <div class="food-price">$${item.price.toFixed(2)}</div>
                <button onclick="addToCart(${item.id})">Add to Cart</button>
            </div >
            `;
        grid.appendChild(card);
    });
}

function filterMenu() {
    const category = document.getElementById('categoryFilter').value;
    const searchInput = document.getElementById('searchInput');
    const searchQuery = searchInput ? searchInput.value.toLowerCase() : '';

    let filtered = menuItems;

    // Filter by Category
    if (category !== 'all') {
        filtered = filtered.filter(item => item.category === category);
    }

    // Filter by Search Query
    if (searchQuery) {
        filtered = filtered.filter(item =>
            item.name.toLowerCase().includes(searchQuery) ||
            (item.description && item.description.toLowerCase().includes(searchQuery))
        );
    }

    renderMenu(filtered);
}

function addToCart(foodId) {
    // Find item
    const item = menuItems.find(i => i.id === foodId);

    // Check if it already exists in cart list to manage quantity
    const existingIndex = cart.findIndex(c => c.food_id === foodId);

    if (existingIndex > -1) {
        cart[existingIndex].quantity += 1;
    } else {
        // Deep copy needed properties to drop the extra data we don't need
        cart.push({
            food_id: item.id,
            name: item.name,
            price: item.price,
            quantity: 1
        });
    }

    alert(`${item.name} added to cart!`); // Simple feedback
    updateCartIcon();
    renderCart(); // Automatically update cart view even if not visible
}

function updateCartIcon() {
    // Calculate total quantity across all items
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

function renderCart() {
    const container = document.getElementById('cart-items');

    if (cart.length === 0) {
        container.innerHTML = '<p>Your cart is empty.</p>';
        document.getElementById('cartTotal').textContent = "0.00";
        return;
    }

    container.innerHTML = ''; // Clear existing list
    let totalAmount = 0;

    cart.forEach((item, index) => {
        const tr = document.createElement('div');
        tr.className = 'cart-item';

        const itemTotal = item.price * item.quantity;
        totalAmount += itemTotal;

        tr.innerHTML = `
            < div >
                <strong>${item.name}</strong> <br>
                <small>$${item.price.toFixed(2)} x ${item.quantity}</small>
            </div>
            <div>
                <strong>$${itemTotal.toFixed(2)}</strong>
                <button class="btn-danger btn-sm" style="margin-left: 10px;" onclick="removeFromCart(${index})">X</button>
            </div>
        `;
        container.appendChild(tr);
    });

    document.getElementById('cartTotal').textContent = totalAmount.toFixed(2);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartIcon();
    renderCart();
}

async function checkout() {
    if (cart.length === 0) {
        alert("Add some food to your cart first.");
        return;
    }

    const totalStr = document.getElementById('cartTotal').textContent;

    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: authHeaders,
            body: JSON.stringify({
                items: cart,
                total_amount: totalStr
            })
        });

        const data = await response.json();

        if (response.ok) {
            alert('Order placed successfully!');
            // Empty the cart
            cart = [];
            updateCartIcon();
            renderCart();
            // Automatically bounce user to see status of new order
            showSection('orders-section');
        } else {
            alert("Error placing order: " + data.message);
        }

    } catch (err) {
        console.error("Checkout issue:", err);
    }
}

async function loadOrders() {
    try {
        const response = await fetch('/api/orders/myorders', {
            headers: authHeaders
        });
        const data = await response.json();

        const list = document.getElementById('orders-list');
        list.innerHTML = '';

        if (data.data && data.data.length > 0) {
            data.data.forEach(order => {
                const row = document.createElement('div');
                row.className = 'order-card';
                // Formatting timestamp beautifully
                const dateInfo = new Date(order.created_at).toLocaleString();

                row.innerHTML = `
            < div class="flex" style = "margin-bottom: 10px;" >
                        <strong>Order #${order.id}</strong>
                        <span class="badge badge-${order.status}">${order.status.toUpperCase()}</span>
                    </div >
                    <p>Total Paid: $${order.total_amount}</p>
                    <p style="font-size: 12px; color: grey;">Ordered at: ${dateInfo}</p>
        `;
                list.appendChild(row);
            });
        } else {
            list.innerHTML = '<p class="text-center">You have no previous orders.</p>';
        }

    } catch (err) {
        console.error(err);
    }
}
