import {
  addDoc,
  deleteDoc,
  doc,
  isFirebaseReady,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  ordersCollection,
  db
} from "./firebase.js";

const form = document.getElementById("orderForm");
const ordersTableBody = document.getElementById("ordersTableBody");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const statusMessage = document.getElementById("statusMessage");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const formTitle = document.getElementById("formTitle");
const LOCAL_STORAGE_KEY = "order-management-system-local-orders";

const state = {
  orders: [],
  editingOrderId: null,
  searchTerm: "",
  statusFilter: ""
};

function setMessage(text, type = "info") {
  if (!statusMessage) return;
  statusMessage.textContent = text;
  statusMessage.className = `status-message ${type}`.trim();
}

function loadLocalOrders() {
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error(error);
    return [];
  }
}

function saveLocalOrders(orders) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(orders));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function formatDate(value) {
  if (!value) return "—";
  if (typeof value.toDate === "function") {
    return value.toDate().toLocaleString();
  }
  return new Date(value).toLocaleString();
}

function getStatusClass(status) {
  return status.toLowerCase();
}

function updateSummary() {
  document.getElementById("totalOrders").textContent = state.orders.length;
  document.getElementById("pendingOrders").textContent = state.orders.filter((order) => order.status === "Pending").length;
  document.getElementById("deliveredOrders").textContent = state.orders.filter((order) => order.status === "Delivered").length;
  const revenue = state.orders.reduce((sum, order) => sum + Number(order.quantity || 0) * Number(order.price || 0), 0);
  document.getElementById("revenueValue").textContent = formatCurrency(revenue);
}

function resetForm() {
  form.reset();
  document.getElementById("quantity").value = 1;
  document.getElementById("price").value = 10;
  state.editingOrderId = null;
  submitButton.textContent = "Save order";
  formTitle.textContent = "Add new order";
  cancelEditButton.hidden = true;
}

function renderOrders() {
  const searchValue = state.searchTerm.toLowerCase();
  const filteredOrders = state.orders.filter((order) => {
    const matchesStatus = !state.statusFilter || order.status === state.statusFilter;
    const searchable = `${order.customerName || ""} ${order.productName || ""} ${order.status || ""}`.toLowerCase();
    return matchesStatus && searchable.includes(searchValue);
  });

  if (!filteredOrders.length) {
    ordersTableBody.innerHTML = '<tr><td colspan="7" class="empty-state">No orders match the current filters.</td></tr>';
    return;
  }

  ordersTableBody.innerHTML = filteredOrders
    .map(
      (order) => `
        <tr>
          <td>${order.customerName}</td>
          <td>${order.productName}</td>
          <td>${order.quantity}</td>
          <td>${formatCurrency(order.price || 0)}</td>
          <td><span class="status-pill ${getStatusClass(order.status)}">${order.status}</span></td>
          <td>${formatDate(order.createdAt)}</td>
          <td class="actions">
            <button type="button" data-action="edit" data-id="${order.id}">Edit</button>
            <button type="button" class="danger" data-action="delete" data-id="${order.id}">Delete</button>
          </td>
        </tr>
      `
    )
    .join("");
}

function render() {
  updateSummary();
  renderOrders();
}

async function handleSubmit(event) {
  event.preventDefault();

  const formData = new FormData(form);
  const orderData = {
    customerName: formData.get("customerName").toString().trim(),
    productName: formData.get("productName").toString().trim(),
    quantity: Number(formData.get("quantity")),
    price: Number(formData.get("price")),
    status: formData.get("status").toString()
  };

  if (!orderData.customerName || !orderData.productName) {
    setMessage("Customer and product name are required.", "error");
    return;
  }

  try {
    if (isFirebaseReady) {
      if (state.editingOrderId) {
        const orderRef = doc(db, "orders", state.editingOrderId);
        await updateDoc(orderRef, orderData);
        setMessage("Order updated successfully.", "success");
      } else {
        await addDoc(ordersCollection, {
          ...orderData,
          createdAt: serverTimestamp()
        });
        setMessage("Order added successfully.", "success");
      }
    } else {
      if (state.editingOrderId) {
        state.orders = state.orders.map((order) => (order.id === state.editingOrderId ? { ...order, ...orderData } : order));
        setMessage("Order updated locally.", "success");
      } else {
        const newOrder = {
          id: `local-${Date.now()}`,
          ...orderData,
          createdAt: new Date().toISOString()
        };
        state.orders = [newOrder, ...state.orders];
        setMessage("Order added locally.", "success");
      }
      saveLocalOrders(state.orders);
    }

    resetForm();
    render();
  } catch (error) {
    console.error(error);
    setMessage("Something went wrong while saving the order.", "error");
  }
}

async function handleDelete(orderId) {
  if (!confirm("Delete this order?")) return;

  try {
    if (isFirebaseReady) {
      await deleteDoc(doc(db, "orders", orderId));
      setMessage("Order removed.", "success");
    } else {
      state.orders = state.orders.filter((order) => order.id !== orderId);
      saveLocalOrders(state.orders);
      setMessage("Order removed locally.", "success");
    }
    render();
  } catch (error) {
    console.error(error);
    setMessage("Unable to delete the order.", "error");
  }
}

function bindRealtime() {
  if (!isFirebaseReady) {
    state.orders = loadLocalOrders();
    render();
    return;
  }

  const q = query(ordersCollection, orderBy("createdAt", "desc"));
  onSnapshot(
    q,
    (snapshot) => {
      state.orders = snapshot.docs.map((document) => ({ id: document.id, ...document.data() }));
      render();
      if (!snapshot.size) {
        setMessage("No orders yet. Add the first one above.", "info");
      }
    },
    (error) => {
      console.error(error);
      setMessage("Unable to load orders from Firestore.", "error");
    }
  );
}

function startEditing(orderId) {
  const order = state.orders.find((item) => item.id === orderId);
  if (!order) return;

  state.editingOrderId = orderId;
  document.getElementById("customerName").value = order.customerName || "";
  document.getElementById("productName").value = order.productName || "";
  document.getElementById("quantity").value = order.quantity || 1;
  document.getElementById("price").value = order.price || 0;
  document.getElementById("status").value = order.status || "Pending";
  submitButton.textContent = "Update order";
  formTitle.textContent = "Edit order";
  cancelEditButton.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

form.addEventListener("submit", handleSubmit);
cancelEditButton.addEventListener("click", resetForm);

ordersTableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const orderId = button.getAttribute("data-id");
  const action = button.getAttribute("data-action");

  if (action === "delete") {
    handleDelete(orderId);
  }

  if (action === "edit") {
    startEditing(orderId);
  }
});

searchInput.addEventListener("input", (event) => {
  state.searchTerm = event.target.value;
  renderOrders();
});

statusFilter.addEventListener("change", (event) => {
  state.statusFilter = event.target.value;
  renderOrders();
});

bindRealtime();
resetForm();
