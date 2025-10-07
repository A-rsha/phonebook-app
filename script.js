const apiUrl = "https://jsonplaceholder.typicode.com/users";
let contacts = [];  // we store fetched contacts
let editingId = null;  // for simulation only

const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const addBtn = document.getElementById("btn");
const searchInput = document.getElementById("search");
const contactList = document.getElementById("contactlist");
const messageEl = document.getElementById("message");

function showMessage(msg, color = "green") {
  messageEl.textContent = msg;
  messageEl.style.color = color;
  setTimeout(() => {
    messageEl.textContent = "";
  }, 2000);
}

function validateContact(name, phone) {
  if (!name.trim()) return "Name cannot be empty";
  if (phone.trim().length < 5) return "Phone number too short";
  return null;
}

function renderContacts(list = contacts) {
  contactList.innerHTML = "";
  if (!list.length) {
    contactList.innerHTML = "<li>No contacts found</li>";
    return;
  }
  list.forEach(c => {
    const li = document.createElement("li");
    li.dataset.id = c.id;  // use id from API
    li.innerHTML = `
      <span>${c.name} — ${c.phone || c.username}</span>
      <div>
        <button class="edit">Edit</button>
        <button class="delete">Delete</button>
      </div>
    `;
    contactList.appendChild(li);
  });
}

async function loadContacts() {
  try {
    const res = await fetch(apiUrl);
    if (!res.ok) throw new Error("Network error");
    const data = await res.json();
    // JSONPlaceholder returns users with fields like name, phone
    contacts = data;
    renderContacts();
  } catch (err) {
    showMessage("Failed to load contacts", "red");
    console.error(err);
  }
}

// Because API is read-only, add/edit/delete are local-only simulation

function addContactLocal() {
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const err = validateContact(name, phone);
  if (err) {
    showMessage(err, "red");
    return;
  }
  // simulate new contact with local id
  const newId = Date.now().toString();  // string ID
  const newContact = { id: newId, name, phone };
  contacts.push(newContact);
  renderContacts();
  nameInput.value = phoneInput.value = "";
  showMessage("Contact added (local only)");
}

function startEditLocal(id) {
  const c = contacts.find(x => x.id == id);
  if (!c) return;
  nameInput.value = c.name;
  phoneInput.value = c.phone || "";
  editingId = id;
  addBtn.textContent = "Save";
}

function saveEditLocal() {
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const err = validateContact(name, phone);
  if (err) {
    showMessage(err, "red");
    return;
  }
  contacts = contacts.map(c => {
    if (c.id == editingId) {
      return { ...c, name, phone };
    }
    return c;
  });
  renderContacts();
  nameInput.value = phoneInput.value = "";
  addBtn.textContent = "Add";
  editingId = null;
  showMessage("Contact updated (local only)");
}

function deleteLocal(id) {
  contacts = contacts.filter(c => c.id != id);
  renderContacts();
  showMessage("Contact deleted (local only)");
}

// Event listeners
addBtn.addEventListener("click", () => {
  if (editingId) {
    saveEditLocal();
  } else {
    addContactLocal();
  }
});

contactList.addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (!li) return;
  const id = li.dataset.id;
  if (e.target.classList.contains("delete")) {
    deleteLocal(id);
  } else if (e.target.classList.contains("edit")) {
    startEditLocal(id);
  }
});

searchInput.addEventListener("input", () => {
  const q = searchInput.value.toLowerCase();
  const filtered = contacts.filter(c => {
    const nm = c.name.toLowerCase();
    const ph = (c.phone || "").toLowerCase();
    return nm.includes(q) || ph.includes(q);
  });
  renderContacts(filtered);
});

// On page load fetch contacts
document.addEventListener("DOMContentLoaded", loadContacts);


