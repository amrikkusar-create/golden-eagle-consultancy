(() => {
  const loginCard = document.getElementById('login-card');
  const dashboard = document.getElementById('dashboard');
  const logout = document.getElementById('logout');
  const list = document.getElementById('bookings');
  const notice = document.getElementById('notice');
  const error = document.getElementById('login-error');

  async function api(url, options = {}) {
    const response = await fetch(url, { credentials: 'same-origin', ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401) showLogin();
      throw new Error(data.error || 'Something went wrong.');
    }
    return data;
  }
  function showLogin() {
    loginCard.classList.remove('hidden');
    dashboard.classList.add('hidden');
    logout.classList.add('hidden');
  }
  function showDashboard() {
    loginCard.classList.add('hidden');
    dashboard.classList.remove('hidden');
    logout.classList.remove('hidden');
  }
  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function formatDate(value) {
    return new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  async function loadBookings() {
    notice.textContent = 'Loading booking requests...';
    const data = await api('/api/owner/bookings');
    if (!data.bookings.length) {
      list.innerHTML = '<div class="empty">No consultation requests have been submitted yet.</div>';
    } else {
      list.innerHTML = data.bookings.map(b => `
        <article class="booking">
          <div class="booking-top"><div><span class="booking-id">REQUEST #${esc(b.id)}</span><h2>${esc(b.full_name)}</h2></div><span class="status ${esc(b.status)}">${esc(b.status)}</span></div>
          <div class="details">
            <p><b>Mobile</b><a href="tel:${esc(b.mobile)}">${esc(b.mobile)}</a></p>
            <p><b>Email</b><a href="mailto:${esc(b.email)}">${esc(b.email)}</a></p>
            <p><b>Consultation</b>${esc(b.consultation_topic)}</p>
            <p><b>Preferred date</b>${formatDate(b.preferred_date)}</p>
            <p><b>UPI transaction ID</b>${esc(b.transaction_id)}</p>
            <p><b>Submitted</b>${formatDate(b.created_at)}</p>
          </div>
          <a class="proof" href="/api/owner/bookings/${encodeURIComponent(b.id)}/screenshot" target="_blank" rel="noopener">View payment screenshot ↗</a>
          <div class="actions">
            <button data-id="${esc(b.id)}" data-status="accepted" class="accept" ${b.status === 'accepted' ? 'disabled' : ''}>Accept</button>
            <button data-id="${esc(b.id)}" data-status="rejected" class="reject" ${b.status === 'rejected' ? 'disabled' : ''}>Reject</button>
            <button data-id="${esc(b.id)}" data-status="pending" class="pending" ${b.status === 'pending' ? 'disabled' : ''}>Mark Pending</button>
          </div>
        </article>`).join('');
    }
    notice.textContent = data.bookings.length + ' request(s) found.';
  }
  document.getElementById('login-form').addEventListener('submit', async event => {
    event.preventDefault();
    error.textContent = '';
    try {
      await api('/api/owner/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: document.getElementById('owner-password').value }) });
      document.getElementById('owner-password').value = '';
      showDashboard();
      await loadBookings();
    } catch (e) { error.textContent = e.message; }
  });
  list.addEventListener('click', async event => {
    const button = event.target.closest('button[data-status]');
    if (!button) return;
    button.disabled = true;
    try {
      await api('/api/owner/bookings/' + encodeURIComponent(button.dataset.id) + '/status', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: button.dataset.status }) });
      notice.textContent = 'Booking status updated.';
      await loadBookings();
    } catch (e) { notice.textContent = e.message; button.disabled = false; }
  });
  document.getElementById('refresh').addEventListener('click', () => loadBookings().catch(e => notice.textContent = e.message));
  logout.addEventListener('click', async () => {
    try { await api('/api/owner/logout', { method: 'POST' }); } finally { showLogin(); }
  });
  api('/api/owner/session').then(() => { showDashboard(); return loadBookings(); }).catch(() => showLogin());
})();