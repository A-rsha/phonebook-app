const apiUrl = 'http://localhost:3000/contacts';
let contacts = [];
let editingId = null;

const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const addBtn = document.getElementById("btn");
const searchInput = document.getElementById("search");
const contactList = document.getElementById("contactlist");
const messageEl = document.getElementById("message");

function showMessage(msg) {
    messageEl.textContent = msg;
    setTimeout(() => messageEl.textContent = '', 2000);
}

function validateContact(name, phone) {
    if (!name.trim()) return 'Name cannot be empty';
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 6) return 'Phone number too short';
    return null;
}

function escapeHtml(str = '') {
    return str.replace(/[&<>"']/g, s => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[s]);
}

function renderContacts(list = contacts) {
    contactList.innerHTML = '';
    if (!list.length) {
        contactList.innerHTML = '<li>No contacts found</li>';
        return;
    }
    list.forEach(c => {
        const li = document.createElement('li');
        li.dataset.id = c.id;   
        li.innerHTML = `
            <span>${escapeHtml(c.name)} — ${escapeHtml(c.phone)}</span>
            <button class="edit">Edit</button>
            <button class="delete">Delete</button>
        `;
        contactList.appendChild(li);
    });
}

async function loadContacts() {
    try {
        const res = await fetch(apiUrl);
        if (!res.ok) throw new Error('Network error');
        contacts = await res.json();
        renderContacts();
    } catch (err) {
        console.error(err);
        showMessage('Failed to load contacts');
    }
}

async function addContactHandler() {
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const err = validateContact(name, phone);
    if (err) { showMessage(err); return; }

    const payload = { name, phone };
    addBtn.disabled = true;
    try {
        const res = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const newContact = await res.json();
        contacts.push(newContact);
        renderContacts();
        nameInput.value = phoneInput.value = '';
        showMessage('Contact added');
    } catch (err) {
        console.error(err);
        showMessage('Failed to add contact');
    } finally {
        addBtn.disabled = false;
    }
}

async function deleteContact(id) {
    if (!confirm('Are you sure?')) return;
    try {
        await fetch(`${apiUrl}/${id}`, { method: 'DELETE' });
        contacts = contacts.filter(c => c.id !== id);
        renderContacts();
        showMessage('Contact deleted');
    } catch (err) {
        console.error(err);
        showMessage('Failed to delete contact');
    }
}

function startEdit(id) {
    const c = contacts.find(x => x.id == id); 
    if (!c) return;
    nameInput.value = c.name;
    phoneInput.value = c.phone;
    editingId = id;
    addBtn.textContent = 'Save';
}

async function saveEdit() {
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const err = validateContact(name, phone);
    if (err) { showMessage(err); return; }

    addBtn.disabled = true;
    try {
        const res = await fetch(`${apiUrl}/${editingId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, phone })
        });
        const updated = await res.json();
        contacts = contacts.map(c => c.id == editingId ? updated : c);
        renderContacts();
        nameInput.value = phoneInput.value = '';
        addBtn.textContent = 'Add';
        editingId = null;
        showMessage('Contact updated');
    } catch (err) {
        console.error(err);
        showMessage('Failed to update contact');
    } finally {
        addBtn.disabled = false;
    }
}


addBtn.addEventListener("click", () => {
    if (editingId) saveEdit();
    else addContactHandler();
});

contactList.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li) return;
    const id = li.dataset.id;  
    if (e.target.classList.contains('delete')) deleteContact(id);
    else if (e.target.classList.contains('edit')) startEdit(id);
});

searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    const filtered = contacts.filter(c =>
        c.name.toLowerCase().includes(q) || c.phone.includes(q)
    );
    renderContacts(filtered);
});

document.addEventListener('DOMContentLoaded', loadContacts);



