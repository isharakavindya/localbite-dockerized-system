const token = localStorage.getItem('localbite_token');

// Force user back to login if they try accessing this directly without token
if (!token) {
    window.location.href = '/login';
}

const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
};

document.addEventListener('DOMContentLoaded', () => {
    loadFoodItems();
    loadAllOrders();
});

function showSection(sectionId) {
    document.getElementById('manage-food').style.display = 'none';
    document.getElementById('manage-orders').style.display = 'none';
    document.getElementById(sectionId).style.display = 'block';

    if (sectionId === 'manage-food') {
        loadFoodItems();
    } else {
        loadAllOrders();
    }
}

function toggleAddForm() {
    const form = document.getElementById('add-food-form');
    // Using string comparison because display is basically a string state
    if (form.style.display === 'none') {
        form.style.display = 'block';
    } else {
        form.style.display = 'none';
    }
}

// --- FOOD MANAGEMENT ---

async function loadFoodItems() {
    try {
        const response = await fetch('/api/food');
        const data = await response.json();

        const tbody = document.getElementById('food-table-body');
        tbody.innerHTML = '';

        if (data.success && data.data.length > 0) {
            window.foodItemsData = data.data;
            data.data.forEach(item => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${item.id}</td>
                    <td>${item.name}</td>
                    <td>${item.category}</td>
                    <td>$${Number(item.price).toFixed(2)}</td>
                    <td class="text-center">
                        <button class="btn-sm" style="background: rgba(255, 152, 0, 0.1); color: var(--secondary); border: 1px solid rgba(255, 152, 0, 0.3); margin-right: 5px;" onclick="editFood(${item.id})">Edit</button>
                        <button class="btn-danger btn-sm" onclick="deleteFood(${item.id})">Del</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        } else {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">No menu items found. Add some!</td></tr>';
        }
    } catch (error) {
        console.error("Error loading food items:", error);
    }
}

async function addFood(event) {
    event.preventDefault(); // Stop page reload

    const newFood = {
        name: document.getElementById('foodName').value,
        category: document.getElementById('foodCategory').value,
        price: parseFloat(document.getElementById('foodPrice').value),
        description: document.getElementById('foodDescription').value,
        image: 'placeholder.jpg'
    };

    try {
        const response = await fetch('/api/food', {
            method: 'POST',
            headers: authHeaders, // Admin token required
            body: JSON.stringify(newFood)
        });

        const data = await response.json();

        if (response.ok && data.success) {
            alert('Item added successfully!');
            // Reset form
            document.getElementById('add-food-form').style.display = 'none';
            const addForm = document.querySelector('#add-food-form form');
            if (addForm) addForm.reset();
            loadFoodItems(); // Refresh table
        } else {
            alert(data.message || 'Failed to add item');
        }
    } catch (error) {
        console.error("Error adding food:", error);
    }
}

async function deleteFood(id) {
    if (!confirm('Are you sure you want to delete this menu item?')) {
        return;
    }

    try {
        const response = await fetch(`/api/food/${id}`, {
            method: 'DELETE',
            headers: authHeaders
        });

        const data = await response.json();

        if (response.ok && data.success) {
            alert('Item deleted.');
            loadFoodItems(); // Refresh table dynamically 
        } else {
            alert(data.message || 'Error deleting item');
        }
    } catch (error) {
        console.error("Error deleting food:", error);
        alert('Server connection error.');
    }
}

function editFood(id) {
    const item = window.foodItemsData.find(f => f.id === id);
    if (!item) return;

    document.getElementById('editFoodId').value = item.id;
    document.getElementById('editFoodName').value = item.name;
    document.getElementById('editFoodCategory').value = item.category;
    document.getElementById('editFoodPrice').value = item.price;
    document.getElementById('editFoodDescription').value = item.description || '';

    document.getElementById('add-food-form').style.display = 'none';
    document.getElementById('edit-food-form').style.display = 'block';

    document.getElementById('edit-food-form').scrollIntoView({ behavior: 'smooth' });
}

function cancelEdit() {
    document.getElementById('edit-food-form').style.display = 'none';
    document.getElementById('editFoodId').value = '';
}

async function submitEditFood(event) {
    event.preventDefault();
    const id = document.getElementById('editFoodId').value;
    const updateData = {
        name: document.getElementById('editFoodName').value,
        category: document.getElementById('editFoodCategory').value,
        price: parseFloat(document.getElementById('editFoodPrice').value),
        description: document.getElementById('editFoodDescription').value
    };

    try {
        const response = await fetch(`/api/food/${id}`, {
            method: 'PUT',
            headers: authHeaders,
            body: JSON.stringify(updateData)
        });
        const data = await response.json();

        if (response.ok && data.success) {
            alert('Item revised successfully!');
            cancelEdit();
            loadFoodItems(); // Refresh dynamically
        } else {
            alert(data.message || 'Error updating item');
        }
    } catch (err) {
        console.error("Error editing food:", err);
    }
}

// --- ORDER MANAGEMENT ---

async function loadAllOrders() {
    try {
        const response = await fetch('/api/orders', {
            headers: authHeaders // Requires Admin JWT token
        });

        const data = await response.json();

        const tbody = document.getElementById('orders-table-body');
        tbody.innerHTML = '';

        if (data.success && data.data.length > 0) {
            data.data.forEach(order => {
                const tr = document.createElement('tr');
                const date = new Date(order.created_at).toLocaleString();

                tr.innerHTML = `
                    <td>#${order.id}</td>
                    <td>${order.customer_name}</td>
                    <td>${date}</td>
                    <td>$${order.total_amount}</td>
                    <td>
                        <span class="badge badge-${order.status}" id="status-badge-${order.id}">${order.status}</span>
                    </td>
                    <td>
                        <select class="status-update" onchange="updateOrderStatus(${order.id}, this.value)">
                            <option value="" disabled selected>Change Status</option>
                            <option value="pending">Pending</option>
                            <option value="preparing">Preparing</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        } else {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No orders yet.</td></tr>';
        }

    } catch (err) {
        console.error('Failed to load orders', err);
    }
}

async function updateOrderStatus(orderId, newStatus) {
    if (!newStatus) return; // Ignore if empty selection

    try {
        const response = await fetch(`/api/orders/${orderId}/status`, {
            method: 'PUT',
            headers: authHeaders,
            body: JSON.stringify({ status: newStatus })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            // Find the badge span and update its text and color class locally without full reload
            const badge = document.getElementById(`status-badge-${orderId}`);
            if (badge) {
                badge.className = `badge badge-${newStatus}`;
                badge.textContent = newStatus;
            }
            alert('Status updated successfully');
        } else {
            alert(data.message || 'Error updating status');
        }
    } catch (error) {
        console.error('Failed to update status:', error);
        alert('Server connection error.');
    }
}
