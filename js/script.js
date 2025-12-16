let contacts = [];
let editContactId = null;

function generateId() {
  return Date.now();
}

// !-----------------------CRUDS----------------------!

//~ CREATE
function createContact(contact) {
  contacts.push(contact);
  saveToLocalStorage();
}

//~ READ
function getAllContacts() {
  return contacts;
}

//~ UPDATE
function updateContact(id, newData) {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;

  contact.name = newData.name;
  contact.phone = newData.phone;
  contact.email = newData.email;
  contact.address = newData.address;
  contact.group = newData.group;
  contact.notes = newData.notes;
  contact.favorite = newData.favorite;
  contact.emergency = newData.emergency;

  saveToLocalStorage();
}

//~ DELETE 
function deleteContact(id) {
  contacts = contacts.filter(c => c.id !== id);
  saveToLocalStorage();
}

//!----------------------- TOGGLE LOGIC ----------------------!
function toggleFavorite(id) {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;

  contact.favorite = !contact.favorite;
  saveToLocalStorage();
}

function toggleEmergency(id) {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;

  contact.emergency = !contact.emergency;
  saveToLocalStorage();
}

//!------------------------- EDIT LOGIC -------------------------!
function startEditContact(id) {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return null;

  editContactId = id;
  return contact;
}

function saveContact(data) {
  if (editContactId === null) {
    data.id = generateId();
    createContact(data);
  } else {
    updateContact(editContactId, data);
    editContactId = null;
  }
}

//!------------------------------- COUNT LOGIC -------------------!
function getTotalCount() {
  return contacts.length;
}

function getFavoritesCount() {
  return contacts.filter(c => c.favorite).length;
}

function getEmergencyCount() {
  return contacts.filter(c => c.emergency).length;
}

//!------------------------- UPDATE CONTACTS SUBTITLE ----------------!
function updateContactsSubtitle() {
  const subtitle = document.getElementById("contactsSubtitle");
  if (!subtitle) return;

  const count = getTotalCount();
  subtitle.textContent = `Manage and organize your ${count} contact${count !== 1 ? "s" : ""}`;
}

//!-------------------------- FILTER LOGIC --------------------------!
function getFavoriteContacts() {
  return contacts.filter(c => c.favorite);
}

function getEmergencyContacts() {
  return contacts.filter(c => c.emergency);
}

//!--------------------------- SEARCH LOGIC ----------------------!
function searchContacts(keyword) {
  if (!keyword) return contacts;

  const value = keyword.toLowerCase();

  return contacts.filter(c =>
    c.name.toLowerCase().includes(value) ||
    c.phone.includes(value) ||
    (c.email && c.email.toLowerCase().includes(value))
  );
}

//!------------------------- LOCAL STORAGE -----------------------!
function saveToLocalStorage() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}

function loadFromLocalStorage() {
  const data = localStorage.getItem("contacts");
  if (data) {
    contacts = JSON.parse(data);
  }
}

//!------------------------------ RENDER ----------------------!
function renderContacts(list = contacts) {
  const container = document.getElementById("contactsContainer");
  container.innerHTML = "";

  const emptyState = document.getElementById("emptyState");
  emptyState.style.display = list.length ? "none" : "flex";

  list.forEach(contact => {
    container.innerHTML += `
<div class="contact-card">

  <div class="contact-header">
    <div class="avatar">
      ${contact.name.charAt(0).toUpperCase()}

      ${contact.favorite ? `<span class="favorite-dot"><i class="fa-solid fa-star"></i></span>` : ""}

      ${contact.emergency ? `<span class="emergency-dot"><i class="fa-solid fa-heart-pulse"></i></span>` : ""}
    </div>

    <div class="info">
      <h6>${contact.name}</h6>
      <div class="phone">
        <span class="phone-icon"><i class="fa-solid fa-phone"></i></span>
        ${contact.phone}
      </div>
    </div>
  </div>

  <div class="contact-body">
    <div class="row-item">
      <span class="icon purple"><i class="fa-solid fa-envelope"></i></span>
      ${contact.email || "-"}
    </div>

    <div class="row-item">
      <span class="icon green"><i class="fa-solid fa-location-dot"></i></span>
      ${contact.address || "-"}
    </div>

    <div class="tags">
      ${contact.favorite ? `<span class="tag yellow">Favorite</span>` : ""}
      ${contact.emergency ? `<span class="tag red">Emergency</span>` : ""}
    </div>
  </div>

  <div class="contact-actions">

    <a class="action-btn call text-decoration-none" href="tel:${contact.phone}">
      <i class="fa-solid fa-phone"></i>
    </a>

    <a class="action-btn mail text-decoration-none" href="mailto:${contact.email || ""}">
      <i class="fa-solid fa-envelope"></i>
    </a>

    <button class="action-btn favorite ${contact.favorite ? "active" : ""}"
      onclick="toggleFavorite(${contact.id}); renderContacts();">
      <i class="fa-${contact.favorite ? "solid" : "regular"} fa-star"></i>
    </button>

    <button class="action-btn emergency ${contact.emergency ? "active" : ""}"
      onclick="toggleEmergency(${contact.id}); renderContacts();">
      <i class="fa-${contact.emergency ? "solid" : "regular"} fa-heart"></i>
    </button>

    <button class="action-btn edit" onclick="handleEdit(${contact.id})">
      <i class="fa-solid fa-pen"></i>
    </button>

    <button class="action-btn delete"
      onclick="confirmDelete(${contact.id}, '${contact.name}')">
      <i class="fa-solid fa-trash"></i>
    </button>

  </div>
</div>`;
  });

  document.getElementById("totalCount").textContent = getTotalCount();
  document.getElementById("favoritesCount").textContent = getFavoritesCount();
  document.getElementById("emergencyCount").textContent = getEmergencyCount();
  updateContactsSubtitle();

  document.getElementById("favoritesContainer").innerHTML =
    getFavoriteContacts().length === 0
      ? "<p>No favorites yet</p>"
      : getFavoriteContacts().map(c => `
<div class="side-contact">
  <div class="side-left">
    <div class="side-avatar orange">${c.name.charAt(0).toUpperCase()}</div>
    <div>
      <div class="side-name">${c.name}</div>
      <div class="side-phone">${c.phone}</div>
    </div>
  </div>
</div>`).join("");

  document.getElementById("emergencyContainer").innerHTML =
    getEmergencyContacts().length === 0
      ? "<p>No emergency contacts</p>"
      : getEmergencyContacts().map(c => `
<div class="side-contact">
  <div class="side-left">
    <div class="side-avatar red">${c.name.charAt(0).toUpperCase()}</div>
    <div>
      <div class="side-name">${c.name}</div>
      <div class="side-phone">${c.phone}</div>
    </div>
  </div>
</div>`).join("");
}

//!------------------------ SEARCH UI ---------------------!
const searchInput = document.getElementById("searchInput");
searchInput.addEventListener("input", function () {
  const result = searchContacts(this.value);
  renderContacts(result);
});

//!-------------------------- HANDLE EDIT -----------------!
function handleEdit(id) {
  const contact = startEditContact(id);
  if (!contact) return;

  document.getElementById("name").value = contact.name;
  document.getElementById("phone").value = contact.phone;
  document.getElementById("email").value = contact.email;
  document.getElementById("address").value = contact.address;
  document.getElementById("group").value = contact.group;
  document.getElementById("notes").value = contact.notes;
  document.getElementById("favorite").checked = contact.favorite;
  document.getElementById("emergency").checked = contact.emergency;

  new bootstrap.Modal(document.getElementById("addContactModal")).show();
}

//!---------------------- CONFIRM DELETE --------------------!
function confirmDelete(id, name) {
  Swal.fire({
    title: "Delete Contact?",
    text: `Are you sure you want to delete ${name}?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Yes, delete it!",
  }).then(res => {
    if (res.isConfirmed) {
      deleteContact(id);
      renderContacts();
    }
  });
}

//!------------------------- HANDLE FORM ----------------------!
const form = document.getElementById("contactForm");
form.addEventListener("submit", function (e) {
  e.preventDefault();

  saveContact({
    name: document.getElementById("name").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    email: document.getElementById("email").value.trim(),
    address: document.getElementById("address").value.trim(),
    group: document.getElementById("group").value,
    notes: document.getElementById("notes").value.trim(),
    favorite: document.getElementById("favorite").checked,
    emergency: document.getElementById("emergency").checked,
  });

  renderContacts();
  form.reset();
  editContactId = null;

  bootstrap.Modal.getInstance(
    document.getElementById("addContactModal")
  ).hide();
});

//!------------------------- INIT -------------------------!
loadFromLocalStorage();
renderContacts();
