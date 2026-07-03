const API = '/api';

// Global state variables
let currentUser = null;        // Logged-in user object
let currentTicketId = null;    // Currently viewed ticket ID
let allTickets = [];           // Cache of all retrieved tickets

// =========================================================
// Auth helpers - Handle user authentication and sessions
// =========================================================

/**
 * Helper: getToken
 * Retrieves the JWT token from localStorage
 * @returns {string|null} - JWT token or null if not found
 */
function getToken() {
  return localStorage.getItem('token');
}

/**
 * Helper: saveSession
 * Saves user data and JWT token to localStorage and global state
 * @param {Object} user - User object with id, fullName, email, role
 * @param {string} token - JWT authentication token
 */
function saveSession(user, token) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  currentUser = user;
}

/**
 * Helper: clearSession
 * Removes user session data from localStorage and global state
 */
function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  currentUser = null;
}

/**
 * Helper: loadSession
 * Loads user session from localStorage if it exists
 * @returns {boolean} - True if session loaded successfully, false otherwise
 */
function loadSession() {
  const token = getToken();
  const userData = localStorage.getItem('user');
  if (token && userData) {
    currentUser = JSON.parse(userData);
    return true;
  }
  return false;
}

// =========================================================
// API request wrapper - Handles all HTTP requests to backend
// =========================================================

/**
 * Helper: request
 * Makes an HTTP request to the API with authentication token
 * Automatically includes JWT token in Authorization header
 * @param {string} method - HTTP method (GET, POST, PATCH, DELETE)
 * @param {string} path - API endpoint path
 * @param {Object|null} body - Request body for POST/PATCH requests
 * @returns {Promise<Object>} - Response data from API
 * @throws {Error} - Throws error if request fails
 */
async function request(method, path, body = null) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  // Add JWT token to Authorization header if available
  const token = getToken();
  if (token) opts.headers['Authorization'] = `Bearer ${token}`;
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(API + path, opts);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

// =========================================================
// View navigation - Switch between different app screens
// =========================================================

/**
 * Helper: showView
 * Switches to a specific view/screen and hides others
 * Handles loading data for views that need it (dashboard, new-ticket)
 * @param {string} name - View name (dashboard, ticket-detail, new-ticket, register)
 */
function showView(name) {
  // Hide all views and remove active state
  document.querySelectorAll('.view').forEach(v => {
    v.classList.remove('active');
    v.classList.add('hidden');
  });
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  // Show requested view
  const view = document.getElementById(`view-${name}`);
  if (view) {
    view.classList.remove('hidden');
    view.classList.add('active');
  }

  // Highlight nav item for current view
  const navItem = document.querySelector(`[data-view="${name}"]`);
  if (navItem) navItem.classList.add('active');

  // Load view-specific data
  if (name === 'dashboard') loadTickets();
  if (name === 'new-ticket') loadCustomersForForm();
}

// =========================================================
// UI helpers - Utility functions for displaying information
// =========================================================

/**
 * Helper: showError
 * Displays an error message in a specified element
 * @param {string} elementId - ID of element to display error in
 * @param {string} message - Error message to show
 */
function showError(elementId, message) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
}

/**
 * Helper: hideError
 * Hides an error message element
 * @param {string} elementId - ID of element to hide
 */
function hideError(elementId) {
  const el = document.getElementById(elementId);
  if (el) el.classList.add('hidden');
}

/**
 * Helper: showSuccess
 * Displays a success message that auto-hides after 4 seconds
 * @param {string} elementId - ID of element to display success in
 * @param {string} message - Success message to show
 */
function showSuccess(elementId, message) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 4000);
}

/**
 * Helper: statusBadgeClass
 * Returns CSS class name for status badge styling
 * @param {string} status - Ticket status
 * @returns {string} - CSS class name
 */
function statusBadgeClass(status) {
  return `badge-${status.toLowerCase()}`;
}

/**
 * Helper: impactBadgeClass
 * Returns CSS class name for impact badge styling
 * @param {string} impact - Ticket impact level
 * @returns {string} - CSS class name
 */
function impactBadgeClass(impact) {
  return `badge-${impact.toLowerCase()}`;
}

/**
 * Helper: formatDate
 * Formats ISO date string into human-readable format
 * @param {string} dateStr - ISO date string
 * @returns {string} - Formatted date and time
 */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

/**
 * Helper: initials
 * Generates initials from a person's name for avatar display
 * @param {string} name - Full name
 * @returns {string} - Two-letter initials in uppercase
 */
function initials(name) {
  if (!name) return '?';
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

// =========================================================
// Login and Authentication UI
// =========================================================

/**
 * Event listener: login-form submit
 * Handles user login with email and password validation
 * Authenticates user and transitions to main app view on success
 */
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  hideError('login-error');

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  try {
    const result = await request('POST', '/auth/login', { email, password });
    saveSession(result.user, result.token);
    enterApp();
  } catch (err) {
    showError('login-error', err.message);
  }
});

/**
 * Function: enterApp
 * Initializes the main app view after successful login
 * Sets up user profile display, role-based UI restrictions, and shows dashboard
 */
function enterApp() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app-screen').classList.remove('hidden');

  document.getElementById('sidebar-user-name').textContent = currentUser.fullName;
  document.getElementById('sidebar-user-role').textContent = currentUser.role === 'L1' ? 'L1 — First Level' : 'L2 — Specialist';
  document.getElementById('user-avatar').textContent = initials(currentUser.fullName);

  // L2 agents cannot create tickets or register new users
  if (currentUser.role === 'L2') {
    document.getElementById('nav-new-ticket').style.display = 'none';
    document.getElementById('nav-register').style.display = 'none';
    document.getElementById('dashboard-subtitle').textContent = 'Escalated tickets (L2)';
  }

  showView('dashboard');
}

/**
 * Event listener: logout-btn click
 * Logs out user by clearing session and returning to login screen
 */
document.getElementById('logout-btn').addEventListener('click', () => {
  clearSession();
  document.getElementById('app-screen').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
  document.getElementById('login-form').reset();
});

// =========================================================
// Navigation
// =========================================================

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    const view = item.dataset.view;
    if (view) showView(view);
  });
});

// =========================================================
// Dashboard — Ticket List
// =========================================================

async function loadTickets() {
  document.getElementById('ticket-list').innerHTML = '<div class="loading">Loading tickets…</div>';
  try {
    allTickets = await request('GET', '/tickets');
    renderTicketList(allTickets);
  } catch (err) {
    document.getElementById('ticket-list').innerHTML = `<div class="loading">${err.message}</div>`;
  }
}

function renderTicketList(tickets) {
  const list = document.getElementById('ticket-list');
  const filter = document.getElementById('status-filter').value;
  const filtered = filter ? tickets.filter(t => t.status === filter) : tickets;

  if (!filtered.length) {
    list.innerHTML = '<div class="loading">No tickets found.</div>';
    return;
  }

  list.innerHTML = filtered.map(t => `
    <div class="ticket-card" data-id="${t.ticket_id}">
      <div class="ticket-card-header">
        <span class="ticket-card-title">${escapeHtml(t.subject)}</span>
        <div class="ticket-card-badges">
          <span class="badge badge-l${t.current_level}">L${t.current_level}</span>
          <span class="badge ${statusBadgeClass(t.status)}">${t.status.replace('_', ' ')}</span>
          <span class="badge ${impactBadgeClass(t.impact)}">${t.impact}</span>
        </div>
      </div>
      <div class="ticket-card-meta">
        <span>🏢 ${escapeHtml(t.company_name)}</span>
        <span>📦 ${escapeHtml(t.product_name)}</span>
        <span>👤 ${t.assigned_to ? escapeHtml(t.assigned_to) : 'Unassigned'}</span>
        <span>🕐 ${formatDate(t.created_at)}</span>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('.ticket-card').forEach(card => {
    card.addEventListener('click', () => openTicketDetail(card.dataset.id));
  });
}

document.getElementById('status-filter').addEventListener('change', () => {
  renderTicketList(allTickets);
});

// =========================================================
// New Ticket Form
// =========================================================

async function loadCustomersForForm() {
  const customerSelect = document.getElementById('ticket-customer');
  const productSelect = document.getElementById('ticket-product');

  customerSelect.innerHTML = '<option value="">— Select customer —</option>';
  productSelect.innerHTML = '<option value="">— Select product —</option>';
  productSelect.disabled = true;

  try {
    const customers = await request('GET', '/customers');
    customers.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.nit;
      opt.textContent = c.company_name;
      customerSelect.appendChild(opt);
    });
  } catch (err) {
    showError('new-ticket-error', 'Could not load customers: ' + err.message);
  }
}

document.getElementById('ticket-customer').addEventListener('change', async function () {
  const nit = this.value;
  const productSelect = document.getElementById('ticket-product');
  productSelect.innerHTML = '<option value="">— Select product —</option>';
  productSelect.disabled = true;

  if (!nit) return;

  try {
    const products = await request('GET', `/products/by-customer/${encodeURIComponent(nit)}`);
    products.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.product_id;
      opt.textContent = p.product_name;
      productSelect.appendChild(opt);
    });
    productSelect.disabled = false;
  } catch (err) {
    showError('new-ticket-error', 'Could not load products: ' + err.message);
  }
});

document.getElementById('new-ticket-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  hideError('new-ticket-error');

  const payload = {
    productId: document.getElementById('ticket-product').value,
    subject: document.getElementById('ticket-subject').value.trim(),
    description: document.getElementById('ticket-description').value.trim(),
    type: document.getElementById('ticket-type').value,
    impact: document.getElementById('ticket-impact').value,
  };

  if (!payload.productId) {
    showError('new-ticket-error', 'Please select a customer and product.');
    return;
  }

  try {
    await request('POST', '/tickets', payload);
    document.getElementById('new-ticket-form').reset();
    document.getElementById('ticket-product').disabled = true;
    showView('dashboard');
  } catch (err) {
    showError('new-ticket-error', err.message);
  }
});

// =========================================================
// Ticket Detail
// =========================================================

async function openTicketDetail(ticketId) {
  currentTicketId = ticketId;
  showView('ticket-detail');

  try {
    const ticket = await request('GET', `/tickets/${ticketId}`);
    renderTicketDetail(ticket);
    loadComments(ticketId);
  } catch (err) {
    console.error('openTicketDetail error:', err);
    document.getElementById('detail-subject').textContent = 'Error loading ticket: ' + err.message;
  }
}

function renderTicketDetail(ticket) {
  document.getElementById('detail-subject').textContent = ticket.subject;
  document.getElementById('detail-customer').textContent = `${ticket.company_name} — ${ticket.product_name}`;
  document.getElementById('detail-description').textContent = ticket.description;
  document.getElementById('detail-created').textContent = `Created: ${formatDate(ticket.created_at)}`;
  document.getElementById('detail-updated').textContent = `Updated: ${formatDate(ticket.updated_at)}`;

  const levelBadge = document.getElementById('detail-level-badge');
  levelBadge.textContent = `L${ticket.current_level}`;
  levelBadge.className = `badge badge-l${ticket.current_level}`;

  const statusBadge = document.getElementById('detail-status-badge');
  statusBadge.textContent = ticket.status.replace('_', ' ');
  statusBadge.className = `badge ${statusBadgeClass(ticket.status)}`;

  const impactBadge = document.getElementById('detail-impact-badge');
  impactBadge.textContent = ticket.impact;
  impactBadge.className = `badge ${impactBadgeClass(ticket.impact)}`;

  const typeBadge = document.getElementById('detail-type-badge');
  typeBadge.textContent = ticket.type.replace('_', ' ');
  typeBadge.className = 'badge badge-outline';

  document.getElementById('info-product').textContent = ticket.product_name;
  document.getElementById('info-customer').textContent = ticket.company_name;
  document.getElementById('info-assigned').textContent = ticket.assigned_to || 'Unassigned';
  document.getElementById('info-level').textContent = `L${ticket.current_level}`;
  document.getElementById('info-status').textContent = ticket.status.replace('_', ' ');
  document.getElementById('info-created').textContent = formatDate(ticket.created_at);

  document.getElementById('status-select').value = ticket.status;

  // Wire up PDF download button (always visible, defined in HTML)
  document.getElementById('pdf-report-btn').onclick = () => downloadTicketReport(ticket.ticket_id);

  // Show escalate button only for L1 on level-1 open tickets
  const existingEscalate = document.getElementById('escalate-btn');
  if (existingEscalate) existingEscalate.remove();

  if (currentUser.role === 'L1' && ticket.current_level === 1 && ticket.status !== 'CLOSED') {
    const btn = document.createElement('button');
    btn.id = 'escalate-btn';
    btn.className = 'btn btn-escalate';
    btn.textContent = '⬆ Escalate to L2';
    btn.addEventListener('click', () => escalateTicket(ticket.ticket_id));
    document.getElementById('detail-actions').insertBefore(btn, document.getElementById('pdf-report-btn'));
  }

  // Show or hide status change card based on permissions
  const statusCard = document.getElementById('change-status-card');
  const canChangeStatus =
    ticket.status !== 'CLOSED' &&
    (currentUser.role === 'L1' || (currentUser.role === 'L2' && ticket.current_level === 2));
  statusCard.style.display = canChangeStatus ? 'block' : 'none';
}

async function escalateTicket(ticketId) {
  try {
    await request('PATCH', `/tickets/${ticketId}/escalate`);
    const ticket = await request('GET', `/tickets/${ticketId}`);
    renderTicketDetail(ticket);
  } catch (err) {
    alert(err.message);
  }
}

document.getElementById('save-status-btn').addEventListener('click', async () => {
  const status = document.getElementById('status-select').value;
  try {
    await request('PATCH', `/tickets/${currentTicketId}/status`, { status });
    const ticket = await request('GET', `/tickets/${currentTicketId}`);
    renderTicketDetail(ticket);
  } catch (err) {
    alert(err.message);
  }
});

// =========================================================
// Comments
// =========================================================

async function loadComments(ticketId) {
  const list = document.getElementById('comments-list');
  list.innerHTML = '<div class="loading">Loading comments…</div>';
  try {
    const comments = await request('GET', `/tickets/${ticketId}/comments`);
    renderComments(comments);
  } catch {
    list.innerHTML = '<div class="loading">Could not load comments.</div>';
  }
}

function renderComments(comments) {
  const list = document.getElementById('comments-list');
  if (!comments.length) {
    list.innerHTML = '<div class="no-comments">No comments yet. Be the first to add one.</div>';
    return;
  }

  list.innerHTML = comments.map(c => {
    const role = c.author_role.toLowerCase();
    const av = initials(c.author_name);
    return `
      <div class="comment-bubble">
        <div class="comment-avatar ${role}">${av}</div>
        <div class="comment-body">
          <div class="comment-header">
            <span class="comment-author">${escapeHtml(c.author_name)}</span>
            <span class="comment-role ${role}">${c.author_role}</span>
            <span class="comment-time">${formatDate(c.created_at)}</span>
          </div>
          <div class="comment-content">${escapeHtml(c.content)}</div>
        </div>
      </div>
    `;
  }).join('');
}

document.getElementById('comment-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  hideError('comment-error');

  const content = document.getElementById('comment-input').value.trim();
  if (!content) return;

  try {
    await request('POST', `/tickets/${currentTicketId}/comments`, { content });
    document.getElementById('comment-input').value = '';
    loadComments(currentTicketId);
  } catch (err) {
    showError('comment-error', err.message);
  }
});

// =========================================================
// Register Agent
// =========================================================

document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  hideError('register-error');
  document.getElementById('register-success').classList.add('hidden');

  const payload = {
    fullName: document.getElementById('reg-name').value.trim(),
    email: document.getElementById('reg-email').value.trim(),
    password: document.getElementById('reg-password').value,
    role: document.getElementById('reg-role').value,
  };

  try {
    await request('POST', '/auth/register', payload);
    document.getElementById('register-form').reset();
    showSuccess('register-success', `Agent "${payload.fullName}" registered successfully.`);
  } catch (err) {
    showError('register-error', err.message);
  }
});

// =========================================================
// PDF Report Download
// =========================================================

async function downloadTicketReport(ticketId) {
  try {
    const res = await fetch(`${API}/tickets/${ticketId}/report`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    if (!res.ok) throw new Error('Could not generate the report');

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ticket-${ticketId.split('-')[0].toUpperCase()}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (err) {
    alert(err.message);
  }
}

// =========================================================
// Security: escape HTML to prevent XSS
// =========================================================

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// =========================================================
// Boot: restore session if token exists
// =========================================================

if (loadSession()) {
  enterApp();
}
