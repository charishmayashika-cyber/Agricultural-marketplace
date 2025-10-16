/*
  Simple script for the basic index.html in this workspace.
  - manages farmers and orders in localStorage
  - simple filtering, register, order modal
*/
(function () {
  const LS_F = 'farmers';
  const LS_O = 'orders';

  let farmers = JSON.parse(localStorage.getItem(LS_F) || '[]');
  let orders = JSON.parse(localStorage.getItem(LS_O) || '[]');

  function save() {
    localStorage.setItem(LS_F, JSON.stringify(farmers));
    localStorage.setItem(LS_O, JSON.stringify(orders));
  }

  function esc(s) { return String(s || '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'); }

  // show/hide sections
  function show(id) {
    ['home','farmers','register','orders'].forEach(s => {
      const el = document.getElementById(s);
      if (!el) return;
      el.style.display = (s === id) ? 'block' : 'none';
    });
    if (id === 'farmers') renderFarmers();
    if (id === 'orders') renderOrders();
  }

  // render farmer list with simple filters
  function renderFarmers() {
    const out = document.getElementById('list');
    if (!out) return;
    out.innerHTML = '';
    if (!farmers.length) { out.innerHTML = '<div class="small">No farmers yet</div>'; return; }

    const loc = (document.getElementById('locFilter') || {}).value || '';
    const prod = (document.getElementById('prodFilter') || {}).value || '';
    const q = ((document.getElementById('search') || {}).value || '').toLowerCase();

    const filtered = farmers.filter(f => {
      if (loc && f.location !== loc) return false;
      if (prod && !(f.produce || []).map(p => p.toLowerCase()).includes(prod)) return false;
      if (q) {
        const combined = (f.name + ' ' + (f.description||'') + ' ' + (f.produce||[]).join(' ') + ' ' + f.location).toLowerCase();
        if (!combined.includes(q)) return false;
      }
      return true;
    });

    filtered.forEach((f, i) => {
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = `<strong>${esc(f.name)}</strong>
        <div class="small">${esc(f.location)} • ${esc(f.radius)} km</div>
        <div class="small">${esc(f.description)}</div>
        <div style="margin-top:8px"><button class="btn" onclick="openFarm(${i})">View & order</button></div>`;
      out.appendChild(div);
    });
  }

  // register a new farm
  function registerFarm() {
    const name = (document.getElementById('f_name') || {}).value || '';
    const location = (document.getElementById('f_location') || {}).value || '';
    const phone = (document.getElementById('f_phone') || {}).value || '';
    const desc = (document.getElementById('f_desc') || {}).value || '';
    const prodRaw = (document.getElementById('f_prod') || {}).value || '';
    const radius = (document.getElementById('f_radius') || {}).value || 5;
    const produce = prodRaw.split(',').map(s => s.trim()).filter(Boolean);

    if (!name.trim() || !location.trim() || !desc.trim() || produce.length === 0) {
      alert('Please fill required fields.');
      return;
    }

    farmers.push({ name: name.trim(), location: location.trim(), phone: phone.trim(), description: desc.trim(), produce, radius: Number(radius) });
    save();
    alert('Farm registered.');
    show('farmers');
  }

  // modal helpers
  function openFarm(i) {
    const f = farmers[i];
    if (!f) return;
    const box = document.getElementById('modalBox');
    if (!box) return;
    box.innerHTML = `<h3>${esc(f.name)}</h3>
      <div class="small">${esc(f.location)} • ${esc(f.radius)} km</div>
      <p class="small">${esc(f.description)}</p>
      <input id="b_name" placeholder="Your name" />
      <input id="b_email" placeholder="Your email" />
      <textarea id="b_details" placeholder="Order details"></textarea>
      <div style="margin-top:8px">
        <button class="btn" id="sendBtn">Send</button>
        <button id="closeBtn">Close</button>
      </div>`;
    document.getElementById('modal').style.display = 'flex';

    document.getElementById('sendBtn').onclick = () => placeOrder(i);
    document.getElementById('closeBtn').onclick = closeModal;
  }

  function closeModal() { const m = document.getElementById('modal'); if (m) m.style.display = 'none'; }

  function placeOrder(i) {
    const buyer = (document.getElementById('b_name') || {}).value || '';
    const email = (document.getElementById('b_email') || {}).value || '';
    const details = (document.getElementById('b_details') || {}).value || '';
    if (!buyer.trim() || !email.trim() || !details.trim()) { alert('Complete the order form.'); return; }
    const order = { id: Date.now(), farmer: (farmers[i]||{}).name||'', buyer: buyer.trim(), email: email.trim(), details: details.trim() };
    orders.push(order);
    save();
    closeModal();
    alert('Order placed.');
    renderOrders();
  }

  function renderOrders() {
    const el = document.getElementById('ordersList');
    const quick = document.getElementById('quick');
    if (!el) return;
    if (!orders.length) { el.innerHTML = 'No orders'; if (quick) quick.innerHTML = 'No recent orders'; return; }
    el.innerHTML = orders.map(o => `<div class="small"><strong>${esc(o.buyer)}</strong> → ${esc(o.farmer)}<div>${esc(o.details)}</div></div>`).join('');
    if (quick) quick.innerHTML = orders.slice(-3).map(o => `<div class="small">${esc(o.buyer)} → ${esc(o.farmer)}</div>`).join('');
  }

  function applyFilter() { show('farmers'); renderFarmers(); }

  // simple seed if empty
  if (!farmers.length) {
    farmers = [
      { name: 'Green Farm', location: 'rural', phone: '123', description: 'veg and herbs', produce: ['vegetables','herbs'], radius: 20 },
      { name: 'Sun Orchard', location: 'suburbs', phone: '456', description: 'fruits', produce: ['fruits'], radius: 15 },
      { name: 'City Herbs', location: 'downtown', phone: '789', description: 'fresh herbs', produce: ['herbs'], radius: 5 }
    ];
    save();
  }

  // expose for inline handlers
  window.show = show;
  window.registerFarm = registerFarm;
  window.openFarm = openFarm;
  window.closeModal = closeModal;
  window.place = placeOrder;
  window.apply = applyFilter;
  window.render = renderFarmers;
  window.renderOrders = renderOrders;

  // init
  document.addEventListener('DOMContentLoaded', () => {
    show('home');
    renderOrders();
  });
})();