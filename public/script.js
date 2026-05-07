const API_URL = '/items';

// DOM Elements
const itemForm = document.getElementById('itemForm');
const nameInput = document.getElementById('name');
const descInput = document.getElementById('description');
const editIdInput = document.getElementById('editId');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const itemList = document.getElementById('itemList');
const loadingIndicator = document.getElementById('loading');

// State
let items = [];
let isEditing = false;

// Initialize
document.addEventListener('DOMContentLoaded', fetchItems);

// Form Submit Handler
itemForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = nameInput.value.trim();
    const description = descInput.value.trim();
    const id = editIdInput.value;
    
    if (!name) return;
    
    // Disable form while saving
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving...';
    
    try {
        if (isEditing && id) {
            await updateItem(id, { name, description });
        } else {
            await createItem({ name, description });
        }
        
        resetForm();
        await fetchItems();
    } catch (error) {
        console.error('Error saving item:', error);
        alert('Failed to save item. See console for details.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = isEditing ? 'Update Item' : 'Create Item';
    }
});

// Cancel Edit Handler
cancelBtn.addEventListener('click', resetForm);

// API Calls
async function fetchItems() {
    loadingIndicator.style.display = 'block';
    itemList.innerHTML = '';
    
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch');
        
        items = await response.json();
        renderItems();
    } catch (error) {
        console.error('Error fetching items:', error);
        itemList.innerHTML = '<div class="empty-state">Failed to load items. Is the server running?</div>';
    } finally {
        loadingIndicator.style.display = 'none';
    }
}

async function createItem(data) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to create');
    return await response.json();
}

async function updateItem(id, data) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to update');
    return await response.json();
}

async function deleteItem(id) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Failed to delete');
        
        await fetchItems();
    } catch (error) {
        console.error('Error deleting item:', error);
        alert('Failed to delete item.');
    }
}

// UI Functions
function renderItems() {
    itemList.innerHTML = '';
    
    if (items.length === 0) {
        itemList.innerHTML = `
            <div class="empty-state">
                <p>No items found.</p>
                <p style="font-size: 0.875rem; margin-top: 0.5rem; opacity: 0.7;">Create one above to get started.</p>
            </div>
        `;
        return;
    }
    
    items.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'item-card';
        card.style.animationDelay = `${index * 0.1}s`;
        
        card.innerHTML = `
            <div class="item-content">
                <div class="item-title">${escapeHTML(item.name)}</div>
                <div class="item-desc">${escapeHTML(item.description || 'No description')}</div>
            </div>
            <div class="item-actions">
                <button class="btn btn-edit" onclick="editItem(${item.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteItem(${item.id})">Delete</button>
            </div>
        `;
        
        itemList.appendChild(card);
    });
}

// Global function for onclick handlers
window.editItem = function(id) {
    const item = items.find(i => i.id === id);
    if (!item) return;
    
    isEditing = true;
    editIdInput.value = item.id;
    nameInput.value = item.name;
    descInput.value = item.description || '';
    
    submitBtn.textContent = 'Update Item';
    cancelBtn.classList.remove('hidden');
    
    // Scroll to form smoothly
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
    nameInput.focus();
}

window.deleteItem = deleteItem;

function resetForm() {
    isEditing = false;
    itemForm.reset();
    editIdInput.value = '';
    
    submitBtn.textContent = 'Create Item';
    cancelBtn.classList.add('hidden');
}

// Security utility
function escapeHTML(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
