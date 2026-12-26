(() => {
  'use strict';

  /* =========================================================
     Constants & Storage Keys
     ========================================================= */
  const STORAGE_KEY = 'chipsy_warehouse_state_v1';
  const SESSION_KEY = 'chipsy_warehouse_session_v1';
  const THEME_KEY = 'chipsy_warehouse_theme_v1';

  // SHA-256 hashes for the special settings administrator login
  const OWNER_USER_HASH = '0b671f59b63ce83c4b36edde00602a6db780522ea0228016d34e41cc20f48844';
  const OWNER_PASS_HASH = '9e98f5e4276de39835d9a6646af552d6863b04ca399d031c1e166bce3c100ee5';

  const ROLE_META = {
    owner: { label: 'مدير الإعدادات', badge: 'badge-primary', avatar: '', short: 'إدارة عليا' },
    admin: { label: 'موظف إداري', badge: 'badge-admin', avatar: 'admin', short: 'إداري' },
    retail_sup: { label: 'مشرف تجزئة', badge: 'badge-retail', avatar: 'retail', short: 'مشرف تجزئة' },
    wholesale_sup: { label: 'مشرف جملة', badge: 'badge-wholesale', avatar: 'wholesale', short: 'مشرف جملة' },
    rep: { label: 'مندوب', badge: 'badge-rep', avatar: 'rep', short: 'مندوب' },
  };

  const MOVEMENT_META = {
    in: { label: 'وارد مخزن', badge: 'badge-success', sign: 1, channel: null },
    out_retail: { label: 'صرف تجزئة', badge: 'badge-retail', sign: -1, channel: 'retail' },
    out_wholesale: { label: 'صرف جملة', badge: 'badge-wholesale', sign: -1, channel: 'wholesale' },
    return: { label: 'مرتجع للمخزن', badge: 'badge-warning', sign: 1, channel: null },
  };

  const DEFAULT_PRODUCTS = [
    { id: 'p-1', sku: 'CHP-FAM-CHZ', name: 'شيبسي عائلي جبنة متبلة', size: 'عائلي', cartons: 140, minCartons: 25, retailPrice: 145, wholesalePrice: 132 },
    { id: 'p-2', sku: 'CHP-FAM-TOM', name: 'شيبسي عائلي طماطم', size: 'عائلي', cartons: 115, minCartons: 25, retailPrice: 145, wholesalePrice: 132 },
    { id: 'p-3', sku: 'CHP-FAM-VIN', name: 'شيبسي عائلي ملح وخل', size: 'عائلي', cartons: 90, minCartons: 20, retailPrice: 145, wholesalePrice: 132 },
    { id: 'p-4', sku: 'CHP-LRG-CHL', name: 'شيبسي كبير شطة وليمون', size: 'كبير', cartons: 180, minCartons: 30, retailPrice: 120, wholesalePrice: 110 },
    { id: 'p-5', sku: 'CHP-LRG-KB', name: 'شيبسي كبير كباب', size: 'كبير', cartons: 22, minCartons: 30, retailPrice: 120, wholesalePrice: 110 },
    { id: 'p-6', sku: 'CHP-MED-CHZ', name: 'شيبسي وسط جبنة', size: 'وسط', cartons: 240, minCartons: 40, retailPrice: 95, wholesalePrice: 86 },
    { id: 'p-7', sku: 'CHP-CRK-SLT', name: 'شيبسي كرنكل ملح', size: 'وسط', cartons: 65, minCartons: 20, retailPrice: 105, wholesalePrice: 96 },
    { id: 'p-8', sku: 'CHP-SML-MX', name: 'شيبسي صغير مشكل', size: 'صغير', cartons: 18, minCartons: 35, retailPrice: 70, wholesalePrice: 63 },
  ];

  /* =========================================================
     Inline SVG Icons
     ========================================================= */
  const ICONS = {
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    userPlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
  };

  /* =========================================================
     Pure-JS SHA-256 (works offline, http, https, file://)
     ========================================================= */
  function sha256(str) {
    const utf8 = new TextEncoder().encode(str);
    const len = utf8.length;
    const bitLen = len * 8;
    const paddedLen = Math.ceil((len + 9) / 64) * 64;
    const buf = new Uint8Array(paddedLen);
    buf.set(utf8);
    buf[len] = 0x80;
    const view = new DataView(buf.buffer);
    view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(paddedLen - 4, bitLen >>> 0, false);

    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];
    let H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const W = new Uint32Array(64);
    const rotr = (n, x) => (x >>> n) | (x << (32 - n));

    for (let i = 0; i < paddedLen; i += 64) {
      for (let t = 0; t < 16; t++) W[t] = view.getUint32(i + t * 4, false);
      for (let t = 16; t < 64; t++) {
        const s0 = rotr(7, W[t - 15]) ^ rotr(18, W[t - 15]) ^ (W[t - 15] >>> 3);
        const s1 = rotr(17, W[t - 2]) ^ rotr(19, W[t - 2]) ^ (W[t - 2] >>> 10);
        W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t++) {
        const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
        const ch = (e & f) ^ (~e & g);
        const T1 = (h + S1 + ch + K[t] + W[t]) >>> 0;
        const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const T2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + T1) >>> 0;
        d = c; c = b; b = a; a = (T1 + T2) >>> 0;
      }
      H = [
        (H[0] + a) >>> 0, (H[1] + b) >>> 0, (H[2] + c) >>> 0, (H[3] + d) >>> 0,
        (H[4] + e) >>> 0, (H[5] + f) >>> 0, (H[6] + g) >>> 0, (H[7] + h) >>> 0,
      ];
    }
    return H.map((x) => x.toString(16).padStart(8, '0')).join('');
  }

  const hashPassword = (salt, pass) => sha256(`${salt}:${pass}`);

  /* =========================================================
     Utility Helpers
     ========================================================= */
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function formatMoney(num) {
    return Number(num || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ج.م';
  }

  function formatInt(num) {
    return Number(num || 0).toLocaleString('en-US');
  }

  function formatDate(iso) {
    try {
      return new Intl.DateTimeFormat('ar-EG', {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  function defaultState() {
    return {
      warehouseName: 'مخزن شيبسي الرئيسي',
      employees: [],
      products: DEFAULT_PRODUCTS.map((p) => ({ ...p })),
      movements: [],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        warehouseName: parsed.warehouseName || 'مخزن شيبسي الرئيسي',
        employees: Array.isArray(parsed.employees) ? parsed.employees : [],
        products: Array.isArray(parsed.products) ? parsed.products : defaultState().products,
        movements: Array.isArray(parsed.movements) ? parsed.movements : [],
      };
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function loadSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveSession(sess) {
    if (sess) sessionStorage.setItem(SESSION_KEY, JSON.stringify(sess));
    else sessionStorage.removeItem(SESSION_KEY);
  }

  /* =========================================================
     App State
     ========================================================= */
  let state = loadState();
  let session = loadSession(); // { type: 'owner', name: 'Dardeer', role: 'owner' } or { type: 'employee', id }
  let activeTab = 'settings';

  // UI filter states
  const ui = {
    empSearch: '',
    empFilter: 'all',
    editingEmpId: null,
    prefillRole: null,
    prefillSupId: null,
    invSearch: '',
    invFilter: 'all',
    movSearch: '',
    movFilter: 'all',
  };

  /* =========================================================
     Theme Management
     ========================================================= */
  function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    const icon = theme === 'dark' ? ICONS.sun : ICONS.moon;
    const loginBtn = document.getElementById('login-theme-btn');
    const topBtn = document.getElementById('topbar-theme-btn');
    if (loginBtn) loginBtn.innerHTML = icon;
    if (topBtn) topBtn.innerHTML = icon;
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  /* =========================================================
     Toast & Modal Helpers
     ========================================================= */
  function toast(message, type = '') {
    const stack = document.getElementById('toast-stack');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 180ms ease';
      setTimeout(() => el.remove(), 200);
    }, 2800);
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    root.classList.add('hidden');
    root.innerHTML = '';
  }

  function openModal({ title, bodyHtml, footHtml = '', onMount }) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal" role="document">
        <div class="modal-head">
          <h3>${escapeHtml(title)}</h3>
          <button type="button" class="btn-icon" data-modal-close aria-label="إغلاق">${ICONS.close}</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footHtml ? `<div class="modal-foot">${footHtml}</div>` : ''}
      </div>
    `;
    root.classList.remove('hidden');
    root.querySelectorAll('[data-modal-close]').forEach((btn) => btn.addEventListener('click', closeModal));
    if (typeof onMount === 'function') onMount(root);
  }

  function confirmDialog({ title, message, confirmLabel = 'تأكيد', danger = true, onConfirm }) {
    openModal({
      title,
      bodyHtml: `<p style="margin:0;color:var(--text-secondary);line-height:1.6;">${escapeHtml(message)}</p>`,
      footHtml: `
        <button type="button" class="btn btn-secondary" data-modal-close>إلغاء</button>
        <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="modal-confirm-btn">${escapeHtml(confirmLabel)}</button>
      `,
      onMount(root) {
        root.querySelector('#modal-confirm-btn').addEventListener('click', () => {
          closeModal();
          onConfirm();
        });
      },
    });
  }

  /* =========================================================
     Domain Helpers
     ========================================================= */
  function getCurrentUser() {
    if (!session) return null;
    if (session.type === 'owner') {
      return { id: 'owner', name: 'Dardeer', username: 'Dardeer', role: 'owner', status: 'active' };
    }
    const emp = state.employees.find((e) => e.id === session.id);
    if (!emp || emp.status !== 'active') return null;
    return emp;
  }

  function getEmployeeById(id) {
    return state.employees.find((e) => e.id === id) || null;
  }

  function getSupervisors() {
    return state.employees.filter((e) => e.role === 'retail_sup' || e.role === 'wholesale_sup');
  }

  function getRepsBySupervisor(supId) {
    return state.employees.filter((e) => e.role === 'rep' && e.supervisorId === supId);
  }

  function getRepChannel(emp) {
    if (!emp) return null;
    if (emp.role === 'retail_sup') return 'retail';
    if (emp.role === 'wholesale_sup') return 'wholesale';
    if (emp.role === 'rep') {
      const sup = getEmployeeById(emp.supervisorId);
      if (!sup) return null;
      return sup.role === 'retail_sup' ? 'retail' : sup.role === 'wholesale_sup' ? 'wholesale' : null;
    }
    return null;
  }

  function getRoleDisplayLabel(emp) {
    if (!emp) return '';
    if (emp.role === 'rep') {
      const ch = getRepChannel(emp);
      if (ch === 'retail') return 'مندوب تجزئة';
      if (ch === 'wholesale') return 'مندوب جملة';
      return 'مندوب (غير معيّن)';
    }
    return ROLE_META[emp.role]?.label || emp.role;
  }

  function getRoleBadgeClass(emp) {
    if (emp.role === 'rep') {
      const ch = getRepChannel(emp);
      if (ch === 'retail') return 'badge-retail';
      if (ch === 'wholesale') return 'badge-wholesale';
    }
    return ROLE_META[emp.role]?.badge || 'badge-neutral';
  }

  function getNavItems(user) {
    if (user.role === 'owner') {
      return [
        { id: 'settings', label: 'الإعدادات وإضافة موظف', icon: ICONS.settings },
        { id: 'hierarchy', label: 'الهيكل التنظيمي', icon: ICONS.users },
        { id: 'inventory', label: 'المخزون والأصناف', icon: ICONS.box },
        { id: 'movements', label: 'الوارد والصرف', icon: ICONS.swap },
      ];
    }
    if (user.role === 'admin') {
      return [
        { id: 'inventory', label: 'المخزون والأصناف', icon: ICONS.box },
        { id: 'movements', label: 'الوارد والصرف', icon: ICONS.swap },
        { id: 'hierarchy', label: 'الهيكل التنظيمي', icon: ICONS.users },
      ];
    }
    if (user.role === 'retail_sup' || user.role === 'wholesale_sup') {
      return [
        { id: 'my_team', label: 'فريقي والمندوبين', icon: ICONS.users },
        { id: 'movements', label: 'صرف ومرتجعات فريقي', icon: ICONS.swap },
        { id: 'inventory', label: 'المخزون والأسعار', icon: ICONS.box },
      ];
    }
    return [
      { id: 'my_account', label: 'حسابي وتبعيتي', icon: ICONS.user },
      { id: 'movements', label: 'أذوناتي وتحميلاتي', icon: ICONS.swap },
      { id: 'inventory', label: 'الأصناف والأسعار', icon: ICONS.box },
    ];
  }

  function defaultTabFor(user) {
    if (user.role === 'owner') return 'settings';
    if (user.role === 'admin') return 'inventory';
    if (user.role === 'retail_sup' || user.role === 'wholesale_sup') return 'my_team';
    return 'my_account';
  }

  /* =========================================================
     Auth & Shell Rendering
     ========================================================= */
  function showLogin() {
    document.getElementById('login-view').classList.remove('hidden');
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('login-warehouse-title').textContent = state.warehouseName || 'إدارة مخزن شيبسي';
    document.getElementById('login-error').classList.add('hidden');
    document.getElementById('login-form').reset();
    const passInput = document.getElementById('login-password');
    passInput.type = 'password';
    document.getElementById('login-pass-toggle').innerHTML = ICONS.eye;
    setTimeout(() => document.getElementById('login-username').focus(), 60);
  }

  function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('open');
  }

  function renderApp() {
    const user = getCurrentUser();
    if (!user) {
      session = null;
      saveSession(null);
      showLogin();
      return;
    }

    document.getElementById('login-view').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');

    const navItems = getNavItems(user);
    if (!navItems.some((item) => item.id === activeTab)) {
      activeTab = defaultTabFor(user);
    }

    document.getElementById('sidebar-warehouse-name').textContent = state.warehouseName || 'مخزن شيبسي';
    const avatarEl = document.getElementById('sidebar-avatar');
    avatarEl.className = `avatar ${ROLE_META[user.role]?.avatar || ''}`;
    avatarEl.textContent = (user.name || 'م').trim().charAt(0).toUpperCase();
    document.getElementById('sidebar-user-name').textContent = user.name;
    document.getElementById('sidebar-user-role').textContent = getRoleDisplayLabel(user);
    document.getElementById('logout-btn').innerHTML = `${ICONS.logout}<span>تسجيل الخروج</span>`;

    const navList = document.getElementById('nav-list');
    navList.innerHTML = navItems
      .map(
        (item) => `
        <button type="button" class="nav-item ${item.id === activeTab ? 'active' : ''}" data-tab="${item.id}">
          ${item.icon}
          <span>${escapeHtml(item.label)}</span>
        </button>`
      )
      .join('');
    navList.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        closeSidebar();
        renderApp();
      });
    });

    const activeItem = navItems.find((i) => i.id === activeTab);
    document.getElementById('topbar-title').textContent = activeItem ? activeItem.label : state.warehouseName;
    const badge = document.getElementById('topbar-role-badge');
    badge.className = `badge ${getRoleBadgeClass(user)}`;
    badge.textContent = getRoleDisplayLabel(user);

    const content = document.getElementById('content-root');
    if (activeTab === 'settings' && user.role === 'owner') renderSettings(content);
    else if (activeTab === 'hierarchy' && (user.role === 'owner' || user.role === 'admin')) renderHierarchy(content, user);
    else if (activeTab === 'inventory') renderInventory(content, user);
    else if (activeTab === 'movements') renderMovements(content, user);
    else if (activeTab === 'my_team') renderMyTeam(content, user);
    else if (activeTab === 'my_account') renderMyAccount(content, user);
  }

  /* =========================================================
     View 1: Settings & Employee Management (Dardeer only)
     ========================================================= */
  function renderSettings(root) {
    const admins = state.employees.filter((e) => e.role === 'admin');
    const retailSups = state.employees.filter((e) => e.role === 'retail_sup');
    const wholesaleSups = state.employees.filter((e) => e.role === 'wholesale_sup');
    const reps = state.employees.filter((e) => e.role === 'rep');

    const editing = ui.editingEmpId ? getEmployeeById(ui.editingEmpId) : null;
    const selectedRole = editing ? editing.role : (ui.prefillRole || 'admin');
    const selectedSupId = editing ? (editing.supervisorId || '') : (ui.prefillSupId || '');

    const supOptionsRetail = retailSups
      .map((s) => `<option value="${escapeHtml(s.id)}" ${s.id === selectedSupId ? 'selected' : ''}>${escapeHtml(s.name)}${s.zone ? ` — ${escapeHtml(s.zone)}` : ''}</option>`)
      .join('');
    const supOptionsWholesale = wholesaleSups
      .map((s) => `<option value="${escapeHtml(s.id)}" ${s.id === selectedSupId ? 'selected' : ''}>${escapeHtml(s.name)}${s.zone ? ` — ${escapeHtml(s.zone)}` : ''}</option>`)
      .join('');
    const hasSupervisors = retailSups.length + wholesaleSups.length > 0;

    root.innerHTML = `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">إجمالي الموظفين</div>
          <div class="stat-value">${state.employees.length}</div>
          <div class="stat-sub">${state.employees.filter((e) => e.status === 'active').length} نشط حالياً</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">موظفون إداريون</div>
          <div class="stat-value" style="color:var(--admin)">${admins.length}</div>
          <div class="stat-sub">إدارة المخزون والحركة</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">المشرفون</div>
          <div class="stat-value" style="color:var(--wholesale)">${retailSups.length + wholesaleSups.length}</div>
          <div class="stat-sub">${retailSups.length} تجزئة • ${wholesaleSups.length} جملة</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">المندوبون</div>
          <div class="stat-value" style="color:var(--retail)">${reps.length}</div>
          <div class="stat-sub">${reps.filter((r) => getRepChannel(r) === 'retail').length} تجزئة • ${reps.filter((r) => getRepChannel(r) === 'wholesale').length} جملة</div>
        </div>
      </div>

      <!-- Add / Edit Employee Form -->
      <section class="panel" id="emp-form-panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">${editing ? `تعديل بيانات الموظف: ${escapeHtml(editing.name)}` : 'إضافة موظف جديد'}</h2>
            <p class="panel-sub">أنشئ حسابات للموظفين الإداريين، ومشرفي التجزئة والجملة، والمندوبين المرتبطين بكل مشرف.</p>
          </div>
          ${editing ? `<span class="badge badge-warning">وضع التعديل</span>` : `<span class="badge badge-primary">صفحة الإعدادات</span>`}
        </div>

        <form id="emp-form" novalidate>
          <div id="emp-form-error" class="alert alert-danger hidden" style="margin-bottom:14px;"></div>

          <div class="form-grid">
            <div class="field">
              <label for="emp-name">الاسم الكامل *</label>
              <input id="emp-name" class="input" type="text" placeholder="مثال: أحمد محمد علي" value="${escapeHtml(editing?.name || '')}" required />
            </div>

            <div class="field">
              <label for="emp-username">اسم المستخدم (للدخول) *</label>
              <input id="emp-username" class="input" type="text" dir="ltr" placeholder="مثال: ahmed_sup" value="${escapeHtml(editing?.username || '')}" required />
            </div>

            <div class="field">
              <label for="emp-password">${editing ? 'كلمة مرور جديدة (اختياري)' : 'كلمة المرور *'}</label>
              <div class="password-wrap">
                <input id="emp-password" class="input" type="password" dir="ltr" placeholder="${editing ? 'اتركها فارغة للإبقاء على الحالية' : 'أدخل كلمة مرور للموظف'}" ${editing ? '' : 'required'} />
                <button id="emp-pass-toggle" type="button" class="password-toggle" aria-label="إظهار كلمة المرور">${ICONS.eye}</button>
              </div>
            </div>

            <div class="field">
              <label for="emp-role">الوظيفة / الدور *</label>
              <select id="emp-role" class="select">
                <option value="admin" ${selectedRole === 'admin' ? 'selected' : ''}>موظف إداري</option>
                <option value="retail_sup" ${selectedRole === 'retail_sup' ? 'selected' : ''}>مشرف تجزئة</option>
                <option value="wholesale_sup" ${selectedRole === 'wholesale_sup' ? 'selected' : ''}>مشرف جملة</option>
                <option value="rep" ${selectedRole === 'rep' ? 'selected' : ''}>مندوب (تابع لمشرف)</option>
              </select>
            </div>

            <div class="field ${selectedRole === 'rep' ? '' : 'hidden'}" id="emp-sup-field">
              <label for="emp-supervisor">المشرف المباشر (التبعية) *</label>
              <select id="emp-supervisor" class="select" ${hasSupervisors ? '' : 'disabled'}>
                <option value="">— اختر المشرف —</option>
                ${retailSups.length ? `<optgroup label="مشرفو التجزئة">${supOptionsRetail}</optgroup>` : ''}
                ${wholesaleSups.length ? `<optgroup label="مشرفو الجملة">${supOptionsWholesale}</optgroup>` : ''}
              </select>
              <p id="emp-channel-hint" class="field-hint">
                ${hasSupervisors ? 'سيتم تحديد نوع المندوب (تجزئة/جملة) تلقائياً حسب المشرف.' : 'أضف مشرف تجزئة أو مشرف جملة أولاً لتتمكن من ربط المندوب به.'}
              </p>
            </div>

            <div class="field">
              <label for="emp-phone">رقم الهاتف</label>
              <input id="emp-phone" class="input" type="tel" dir="ltr" placeholder="01xxxxxxxxx" value="${escapeHtml(editing?.phone || '')}" />
            </div>

            <div class="field">
              <label for="emp-zone">المنطقة / خط السير</label>
              <input id="emp-zone" class="input" type="text" placeholder="مثال: مدينة نصر، المعادي" value="${escapeHtml(editing?.zone || '')}" />
            </div>

            <div class="field">
              <label for="emp-status">حالة الحساب</label>
              <select id="emp-status" class="select">
                <option value="active" ${(editing?.status || 'active') === 'active' ? 'selected' : ''}>نشط (مسموح بالدخول)</option>
                <option value="inactive" ${editing?.status === 'inactive' ? 'selected' : ''}>موقوف (لا يمكنه الدخول)</option>
              </select>
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary">
              ${editing ? ICONS.edit : ICONS.userPlus}
              <span>${editing ? 'حفظ التعديلات' : 'إضافة الموظف'}</span>
            </button>
            ${
              editing || ui.prefillRole
                ? `<button type="button" class="btn btn-secondary" id="emp-cancel-btn">إلغاء</button>`
                : ''
            }
          </div>
        </form>
      </section>

      <!-- Employees List -->
      <section class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">دليل الموظفين المسجلين</h2>
            <p class="panel-sub">ابحث أو صفّ الموظفين حسب الوظيفة مع إمكانية التعديل أو إيقاف الحساب أو الحذف.</p>
          </div>
        </div>

        <div class="toolbar">
          <div class="search-box">
            ${ICONS.search}
            <input id="emp-search" class="input" type="search" placeholder="ابحث بالاسم أو اسم المستخدم أو المنطقة..." value="${escapeHtml(ui.empSearch)}" />
          </div>
          <div class="chip-strip" id="emp-filters">
            ${[
              ['all', `الكل (${state.employees.length})`],
              ['admin', `إداريون (${admins.length})`],
              ['retail_sup', `مشرفو تجزئة (${retailSups.length})`],
              ['wholesale_sup', `مشرفو جملة (${wholesaleSups.length})`],
              ['rep', `مندوبون (${reps.length})`],
            ]
              .map(([k, lbl]) => `<button type="button" class="chip ${ui.empFilter === k ? 'active' : ''}" data-filter="${k}">${lbl}</button>`)
              .join('')}
          </div>
        </div>

        <div id="emp-table-container"></div>
      </section>

      <!-- Warehouse Settings & Backup -->
      <section class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">إعدادات المخزن والنسخ الاحتياطي</h2>
            <p class="panel-sub">البيانات تُحفظ في متصفحك الحالي. احرص على تصدير نسخة احتياطية بانتظام أو عند النقل لجهاز آخر.</p>
          </div>
        </div>

        <div class="backup-grid">
          <div class="backup-box">
            <div>
              <h4>اسم المخزن</h4>
              <p>يظهر في شاشة الدخول والقائمة الجانبية والتقارير.</p>
            </div>
            <div style="display:flex;gap:8px;">
              <input id="warehouse-name-input" class="input" type="text" value="${escapeHtml(state.warehouseName)}" />
              <button id="save-wh-name-btn" type="button" class="btn btn-secondary btn-sm">حفظ</button>
            </div>
          </div>

          <div class="backup-box">
            <div>
              <h4>تصدير نسخة احتياطية (JSON)</h4>
              <p>تنزيل جميع الموظفين والأصناف والأذونات في ملف واحد.</p>
            </div>
            <button id="export-btn" type="button" class="btn btn-secondary btn-sm">${ICONS.download}<span>تصدير البيانات</span></button>
          </div>

          <div class="backup-box">
            <div>
              <h4>استيراد نسخة احتياطية</h4>
              <p>استعادة البيانات من ملف JSON محفوظ مسبقاً.</p>
            </div>
            <button id="import-btn" type="button" class="btn btn-secondary btn-sm">${ICONS.upload}<span>استيراد ملف</span></button>
          </div>

          <div class="backup-box">
            <div>
              <h4>إعادة ضبط بيانات المخزن</h4>
              <p>مسح الموظفين والحركة وإرجاع أصناف شيبسي الافتراضية.</p>
            </div>
            <button id="reset-btn" type="button" class="btn btn-danger btn-sm">${ICONS.trash}<span>إعادة الضبط</span></button>
          </div>
        </div>
      </section>
    `;

    // Password toggle
    const passInput = root.querySelector('#emp-password');
    const passToggle = root.querySelector('#emp-pass-toggle');
    passToggle.addEventListener('click', () => {
      const showing = passInput.type === 'text';
      passInput.type = showing ? 'password' : 'text';
      passToggle.innerHTML = showing ? ICONS.eye : ICONS.eyeOff;
    });

    // Dynamic supervisor dropdown visibility & channel hint
    const roleSel = root.querySelector('#emp-role');
    const supField = root.querySelector('#emp-sup-field');
    const supSel = root.querySelector('#emp-supervisor');
    const channelHint = root.querySelector('#emp-channel-hint');

    function updateSupHint() {
      const isRep = roleSel.value === 'rep';
      supField.classList.toggle('hidden', !isRep);
      if (!isRep) return;
      if (!hasSupervisors) {
        channelHint.textContent = 'أضف مشرف تجزئة أو مشرف جملة أولاً لتتمكن من ربط المندوب به.';
        return;
      }
      const chosen = getEmployeeById(supSel.value);
      if (chosen) {
        channelHint.textContent = `سيُسجّل هذا المندوب تلقائياً كـ: ${chosen.role === 'retail_sup' ? 'مندوب تجزئة' : 'مندوب جملة'} (تابع لـ ${chosen.name}).`;
      } else {
        channelHint.textContent = 'سيتم تحديد نوع المندوب (تجزئة/جملة) تلقائياً حسب المشرف.';
      }
    }
    roleSel.addEventListener('change', updateSupHint);
    supSel.addEventListener('change', updateSupHint);
    updateSupHint();

    // Cancel edit / prefill
    const cancelBtn = root.querySelector('#emp-cancel-btn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        ui.editingEmpId = null;
        ui.prefillRole = null;
        ui.prefillSupId = null;
        renderSettings(root);
      });
    }

    // Submit employee form
    root.querySelector('#emp-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const errBox = root.querySelector('#emp-form-error');
      const showErr = (msg) => {
        errBox.textContent = msg;
        errBox.classList.remove('hidden');
      };
      errBox.classList.add('hidden');

      const name = root.querySelector('#emp-name').value.trim();
      const username = root.querySelector('#emp-username').value.trim();
      const password = root.querySelector('#emp-password').value;
      const role = roleSel.value;
      const supervisorId = role === 'rep' ? supSel.value : null;
      const phone = root.querySelector('#emp-phone').value.trim();
      const zone = root.querySelector('#emp-zone').value.trim();
      const status = root.querySelector('#emp-status').value;

      if (!name) return showErr('يرجى إدخال الاسم الكامل للموظف.');
      if (!username || username.length < 3) return showErr('يرجى إدخال اسم مستخدم مكوّن من 3 أحرف على الأقل.');
      if (/\s/.test(username)) return showErr('اسم المستخدم يجب ألا يحتوي على مسافات.');
      if (sha256(username.toLowerCase()) === OWNER_USER_HASH) {
        return showErr('اسم المستخدم هذا محجوز لحساب الإعدادات الرئيسي.');
      }

      const duplicate = state.employees.find(
        (emp) => emp.username.toLowerCase() === username.toLowerCase() && emp.id !== ui.editingEmpId
      );
      if (duplicate) return showErr('اسم المستخدم مسجل بالفعل لموظف آخر، اختر اسماً مختلفاً.');

      if (!editing && (!password || password.length < 4)) {
        return showErr('يرجى إدخال كلمة مرور لا تقل عن 4 أحرف أو أرقام.');
      }
      if (editing && password && password.length < 4) {
        return showErr('كلمة المرور الجديدة يجب ألا تقل عن 4 أحرف أو أرقام.');
      }
      if (role === 'rep' && !supervisorId) {
        return showErr('يرجى اختيار المشرف المباشر التابع له المندوب (أضف مشرفاً أولاً إن لم يوجد).');
      }

      if (editing) {
        // Prevent changing role of a supervisor who still has reps assigned without warning
        const wasSup = editing.role === 'retail_sup' || editing.role === 'wholesale_sup';
        const attachedReps = wasSup ? getRepsBySupervisor(editing.id) : [];
        const changingFromSup = wasSup && role !== 'retail_sup' && role !== 'wholesale_sup';
        if (changingFromSup && attachedReps.length > 0) {
          return showErr(`لا يمكن تغيير وظيفة هذا المشرف حالياً لأن لديه ${attachedReps.length} مندوب تابع له. أعد ربط المندوبين بمشرف آخر أولاً.`);
        }

        editing.name = name;
        editing.username = username;
        if (password) editing.passwordHash = hashPassword(editing.id, password);
        editing.role = role;
        editing.supervisorId = role === 'rep' ? supervisorId : null;
        editing.phone = phone;
        editing.zone = zone;
        editing.status = status;
        saveState();
        ui.editingEmpId = null;
        toast('تم تحديث بيانات الموظف بنجاح', 'success');
      } else {
        const id = uid('emp');
        state.employees.unshift({
          id,
          name,
          username,
          passwordHash: hashPassword(id, password),
          role,
          supervisorId: role === 'rep' ? supervisorId : null,
          phone,
          zone,
          status,
          createdAt: new Date().toISOString(),
        });
        saveState();
        ui.prefillRole = null;
        ui.prefillSupId = null;
        toast(`تمت إضافة "${name}" بنجاح`, 'success');
      }
      renderSettings(root);
    });

    // Render employees table
    function paintEmployeeTable() {
      const container = root.querySelector('#emp-table-container');
      const q = ui.empSearch.trim().toLowerCase();
      const filtered = state.employees.filter((emp) => {
        if (ui.empFilter !== 'all' && emp.role !== ui.empFilter) return false;
        if (!q) return true;
        const sup = emp.supervisorId ? getEmployeeById(emp.supervisorId) : null;
        const hay = `${emp.name} ${emp.username} ${emp.phone || ''} ${emp.zone || ''} ${sup?.name || ''}`.toLowerCase();
        return hay.includes(q);
      });

      if (state.employees.length === 0) {
        container.innerHTML = `<div class="empty-state">لا يوجد موظفون مضافون بعد. ابدأ بإضافة موظف إداري أو مشرف تجزئة/جملة من النموذج بالأعلى.</div>`;
        return;
      }
      if (filtered.length === 0) {
        container.innerHTML = `<div class="empty-state">لا توجد نتائج مطابقة للبحث أو التصفية الحالية.</div>`;
        return;
      }

      container.innerHTML = `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>الموظف</th>
                <th>اسم المستخدم</th>
                <th>الوظيفة</th>
                <th>التبعية / الفريق</th>
                <th>الهاتف / المنطقة</th>
                <th>الحالة</th>
                <th>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              ${filtered
                .map((emp) => {
                  let relation = '—';
                  if (emp.role === 'rep') {
                    const sup = getEmployeeById(emp.supervisorId);
                    relation = sup
                      ? `<span class="cell-main">${escapeHtml(sup.name)}</span><div class="cell-sub">${sup.role === 'retail_sup' ? 'قطاع التجزئة' : 'قطاع الجملة'}</div>`
                      : `<span class="badge badge-danger">بدون مشرف</span>`;
                  } else if (emp.role === 'retail_sup' || emp.role === 'wholesale_sup') {
                    const count = getRepsBySupervisor(emp.id).length;
                    relation = `<span class="num">${count}</span> مندوب تابع`;
                  } else {
                    relation = '<span class="muted">الإدارة العامة</span>';
                  }
                  return `
                    <tr>
                      <td>
                        <div class="cell-main">${escapeHtml(emp.name)}</div>
                      </td>
                      <td class="mono" dir="ltr">${escapeHtml(emp.username)}</td>
                      <td><span class="badge ${getRoleBadgeClass(emp)}">${escapeHtml(getRoleDisplayLabel(emp))}</span></td>
                      <td>${relation}</td>
                      <td>
                        <div dir="ltr" style="text-align:start">${escapeHtml(emp.phone || '—')}</div>
                        ${emp.zone ? `<div class="cell-sub">${escapeHtml(emp.zone)}</div>` : ''}
                      </td>
                      <td>
                        <button type="button" class="badge ${emp.status === 'active' ? 'badge-success' : 'badge-neutral'}" style="border:none;cursor:pointer;" data-toggle-status="${escapeHtml(emp.id)}" title="اضغط لتبديل الحالة">
                          ${emp.status === 'active' ? 'نشط' : 'موقوف'}
                        </button>
                      </td>
                      <td>
                        <div class="actions-cell">
                          <button type="button" class="btn btn-secondary btn-sm" data-edit-emp="${escapeHtml(emp.id)}" title="تعديل">${ICONS.edit}<span>تعديل</span></button>
                          <button type="button" class="btn btn-danger btn-sm" data-del-emp="${escapeHtml(emp.id)}" title="حذف">${ICONS.trash}</button>
                        </div>
                      </td>
                    </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `;

      container.querySelectorAll('[data-toggle-status]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const emp = getEmployeeById(btn.dataset.toggleStatus);
          if (!emp) return;
          emp.status = emp.status === 'active' ? 'inactive' : 'active';
          saveState();
          toast(emp.status === 'active' ? `تم تفعيل حساب ${emp.name}` : `تم إيقاف حساب ${emp.name}`, 'success');
          paintEmployeeTable();
        });
      });

      container.querySelectorAll('[data-edit-emp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ui.editingEmpId = btn.dataset.editEmp;
          ui.prefillRole = null;
          ui.prefillSupId = null;
          renderSettings(root);
          document.getElementById('emp-form-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });

      container.querySelectorAll('[data-del-emp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const emp = getEmployeeById(btn.dataset.delEmp);
          if (!emp) return;
          const attached = emp.role === 'retail_sup' || emp.role === 'wholesale_sup' ? getRepsBySupervisor(emp.id) : [];
          const extra = attached.length
            ? ` يوجد ${attached.length} مندوب تابع لهذا المشرف وسيصبحون "بدون مشرف" حتى تعيد ربطهم.`
            : '';
          confirmDialog({
            title: 'حذف الموظف',
            message: `هل أنت متأكد من حذف "${emp.name}" نهائياً من النظام؟${extra}`,
            confirmLabel: 'حذف نهائياً',
            onConfirm() {
              if (attached.length) {
                attached.forEach((r) => { r.supervisorId = null; });
              }
              state.employees = state.employees.filter((e) => e.id !== emp.id);
              if (ui.editingEmpId === emp.id) ui.editingEmpId = null;
              saveState();
              toast(`تم حذف "${emp.name}"`, 'success');
              renderSettings(root);
            },
          });
        });
      });
    }

    root.querySelector('#emp-search').addEventListener('input', (e) => {
      ui.empSearch = e.target.value;
      paintEmployeeTable();
    });
    root.querySelectorAll('#emp-filters .chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        ui.empFilter = chip.dataset.filter;
        root.querySelectorAll('#emp-filters .chip').forEach((c) => c.classList.toggle('active', c === chip));
        paintEmployeeTable();
      });
    });
    paintEmployeeTable();

    // Backup & Warehouse Name Controls
    root.querySelector('#save-wh-name-btn').addEventListener('click', () => {
      const val = root.querySelector('#warehouse-name-input').value.trim();
      if (!val) return toast('يرجى كتابة اسم للمخزن', 'error');
      state.warehouseName = val;
      saveState();
      document.getElementById('sidebar-warehouse-name').textContent = val;
      toast('تم تحديث اسم المخزن', 'success');
    });

    root.querySelector('#export-btn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chipsy-warehouse-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast('تم تنزيل النسخة الاحتياطية بنجاح', 'success');
    });

    root.querySelector('#import-btn').addEventListener('click', () => {
      document.getElementById('import-file-input').click();
    });

    root.querySelector('#reset-btn').addEventListener('click', () => {
      confirmDialog({
        title: 'إعادة ضبط البيانات',
        message: 'سيتم حذف جميع الموظفين وسجل الحركة وإعادة أصناف شيبسي الافتراضية. يُنصح بتصدير نسخة احتياطية قبل المتابعة.',
        confirmLabel: 'إعادة الضبط',
        onConfirm() {
          state = defaultState();
          ui.editingEmpId = null;
          ui.prefillRole = null;
          ui.prefillSupId = null;
          saveState();
          toast('تمت إعادة ضبط بيانات المخزن', 'success');
          renderApp();
        },
      });
    });

    if (ui.prefillRole && !editing) {
      setTimeout(() => root.querySelector('#emp-name')?.focus(), 80);
    }
  }

  /* =========================================================
     View 2: Organization Hierarchy
     ========================================================= */
  function renderHierarchy(root, user) {
    const canManage = user.role === 'owner';
    const admins = state.employees.filter((e) => e.role === 'admin');
    const retailSups = state.employees.filter((e) => e.role === 'retail_sup');
    const wholesaleSups = state.employees.filter((e) => e.role === 'wholesale_sup');
    const unassignedReps = state.employees.filter((e) => e.role === 'rep' && !getEmployeeById(e.supervisorId));

    const supCardHtml = (sup) => {
      const reps = getRepsBySupervisor(sup.id);
      const isRetail = sup.role === 'retail_sup';
      return `
        <article class="supervisor-card">
          <div class="supervisor-head">
            <div class="user-chip">
              <div class="avatar ${isRetail ? 'retail' : 'wholesale'}">${escapeHtml(sup.name.charAt(0))}</div>
              <div class="user-chip-info">
                <div class="user-chip-name">${escapeHtml(sup.name)}</div>
                <div class="user-chip-role">${escapeHtml(sup.zone || 'بدون منطقة محددة')}${sup.phone ? ` • ${escapeHtml(sup.phone)}` : ''}</div>
              </div>
            </div>
            <span class="badge ${isRetail ? 'badge-retail' : 'badge-wholesale'}">${reps.length} مندوب</span>
          </div>
          <div class="supervisor-body">
            ${
              reps.length
                ? reps
                    .map(
                      (r) => `
                <div class="rep-row">
                  <div style="min-width:0">
                    <div class="cell-main">${escapeHtml(r.name)}</div>
                    <div class="cell-sub">${escapeHtml(r.zone || r.username)}${r.phone ? ` • <span dir="ltr">${escapeHtml(r.phone)}</span>` : ''}</div>
                  </div>
                  <span class="badge ${r.status === 'active' ? 'badge-success' : 'badge-neutral'}">${r.status === 'active' ? 'نشط' : 'موقوف'}</span>
                </div>`
                    )
                    .join('')
                : `<div class="muted" style="font-size:12.5px;text-align:center;padding:12px 0;">لا يوجد مندوبون مرتبطون بهذا المشرف بعد.</div>`
            }
          </div>
          ${
            canManage
              ? `<div class="supervisor-foot">
                   <button type="button" class="btn btn-secondary btn-sm" data-add-rep-for="${escapeHtml(sup.id)}">${ICONS.plus}<span>إضافة مندوب لهذا المشرف</span></button>
                 </div>`
              : ''
          }
        </article>`;
    };

    root.innerHTML = `
      <section class="panel sector-section">
        <div class="sector-header">
          <h2 class="sector-title">الإدارة <span class="badge badge-admin">${admins.length}</span></h2>
        </div>
        ${
          admins.length
            ? `<div class="admin-grid">
                ${admins
                  .map(
                    (a) => `
                  <div class="person-card">
                    <div class="avatar admin">${escapeHtml(a.name.charAt(0))}</div>
                    <div class="person-meta">
                      <div class="person-name">${escapeHtml(a.name)}</div>
                      <div class="person-detail" dir="ltr" style="text-align:start">${escapeHtml(a.username)}${a.phone ? ` • ${escapeHtml(a.phone)}` : ''}</div>
                    </div>
                    <span class="badge ${a.status === 'active' ? 'badge-success' : 'badge-neutral'}">${a.status === 'active' ? 'نشط' : 'موقوف'}</span>
                  </div>`
                  )
                  .join('')}
              </div>`
            : `<div class="muted" style="font-size:13px;">لا يوجد موظفون إداريون مسجلون بعد.</div>`
        }
      </section>

      <section class="panel sector-section">
        <div class="sector-header">
          <h2 class="sector-title">قطاع التجزئة (المشرفون والمندوبون التابعون لهم) <span class="badge badge-retail">${retailSups.length} مشرف</span></h2>
        </div>
        ${
          retailSups.length
            ? `<div class="supervisors-grid">${retailSups.map(supCardHtml).join('')}</div>`
            : `<div class="muted" style="font-size:13px;">لا يوجد مشرفو تجزئة مسجلون بعد.</div>`
        }
      </section>

      <section class="panel sector-section">
        <div class="sector-header">
          <h2 class="sector-title">قطاع الجملة (المشرفون والمندوبون التابعون لهم) <span class="badge badge-wholesale">${wholesaleSups.length} مشرف</span></h2>
        </div>
        ${
          wholesaleSups.length
            ? `<div class="supervisors-grid">${wholesaleSups.map(supCardHtml).join('')}</div>`
            : `<div class="muted" style="font-size:13px;">لا يوجد مشرفو جملة مسجلون بعد.</div>`
        }
      </section>

      ${
        unassignedReps.length
          ? `<section class="panel sector-section">
               <div class="sector-header">
                 <h2 class="sector-title">مندوبون بدون مشرف <span class="badge badge-danger">${unassignedReps.length}</span></h2>
               </div>
               <div class="admin-grid">
                 ${unassignedReps
                   .map(
                     (r) => `
                   <div class="person-card">
                     <div class="avatar rep">${escapeHtml(r.name.charAt(0))}</div>
                     <div class="person-meta">
                       <div class="person-name">${escapeHtml(r.name)}</div>
                       <div class="person-detail">${escapeHtml(r.zone || r.username)}</div>
                     </div>
                     ${canManage ? `<button type="button" class="btn btn-secondary btn-sm" data-reassign="${escapeHtml(r.id)}">ربط</button>` : ''}
                   </div>`
                   )
                   .join('')}
               </div>
             </section>`
          : ''
      }
    `;

    root.querySelectorAll('[data-add-rep-for]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.editingEmpId = null;
        ui.prefillRole = 'rep';
        ui.prefillSupId = btn.dataset.addRepFor;
        activeTab = 'settings';
        renderApp();
      });
    });

    root.querySelectorAll('[data-reassign]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.editingEmpId = btn.dataset.reassign;
        activeTab = 'settings';
        renderApp();
      });
    });
  }

  /* =========================================================
     View 3: Inventory (Products & Stock)
     ========================================================= */
  function renderInventory(root, user) {
    const canEdit = user.role === 'owner' || user.role === 'admin';
    const viewerChannel = getRepChannel(user); // 'retail' | 'wholesale' | null (full)
    const totalCartons = state.products.reduce((s, p) => s + Number(p.cartons || 0), 0);
    const lowCount = state.products.filter((p) => Number(p.cartons) <= Number(p.minCartons)).length;
    const estWholesaleValue = state.products.reduce((s, p) => s + Number(p.cartons || 0) * Number(p.wholesalePrice || 0), 0);

    root.innerHTML = `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">عدد الأصناف</div>
          <div class="stat-value">${state.products.length}</div>
          <div class="stat-sub">أصناف شيبسي مسجلة</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">إجمالي الرصيد</div>
          <div class="stat-value">${formatInt(totalCartons)}</div>
          <div class="stat-sub">كرتونة متوفرة</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">أصناف قاربت على النفاد</div>
          <div class="stat-value" style="color:${lowCount ? 'var(--danger)' : 'var(--success)'}">${lowCount}</div>
          <div class="stat-sub">${lowCount ? 'تحتاج طلبية وارد' : 'الرصيد ممتاز'}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">${viewerChannel === 'retail' ? 'سعر التجزئة' : 'قيمة المخزون (جملة)'}</div>
          <div class="stat-value" style="font-size:20px;">${viewerChannel === 'retail' ? 'معتمد' : formatMoney(estWholesaleValue)}</div>
          <div class="stat-sub">${viewerChannel === 'retail' ? 'عرض خاص بقطاع التجزئة' : 'تقديري حسب سعر الجملة'}</div>
        </div>
      </div>

      <section class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">مخزون أصناف شيبسي</h2>
            <p class="panel-sub">${canEdit ? 'أضف الأصناف أو عدّل الأسعار أو سجّل حركة وارد وصرف سريعة.' : `عرض الرصيد المتاح والأسعار المخصصة لقطاع ${viewerChannel === 'retail' ? 'التجزئة' : 'الجملة'}.`}</p>
          </div>
          ${
            canEdit
              ? `<button id="add-product-btn" type="button" class="btn btn-primary btn-sm">${ICONS.plus}<span>إضافة صنف</span></button>`
              : ''
          }
        </div>

        <div class="toolbar">
          <div class="search-box">
            ${ICONS.search}
            <input id="inv-search" class="input" type="search" placeholder="ابحث باسم الصنف أو الكود..." value="${escapeHtml(ui.invSearch)}" />
          </div>
          <div class="chip-strip" id="inv-filters">
            <button type="button" class="chip ${ui.invFilter === 'all' ? 'active' : ''}" data-filter="all">الكل</button>
            <button type="button" class="chip ${ui.invFilter === 'low' ? 'active' : ''}" data-filter="low">نقص مخزون (${lowCount})</button>
            <button type="button" class="chip ${ui.invFilter === 'عائلي' ? 'active' : ''}" data-filter="عائلي">عائلي</button>
            <button type="button" class="chip ${ui.invFilter === 'كبير' ? 'active' : ''}" data-filter="كبير">كبير</button>
            <button type="button" class="chip ${ui.invFilter === 'وسط' ? 'active' : ''}" data-filter="وسط">وسط</button>
            <button type="button" class="chip ${ui.invFilter === 'صغير' ? 'active' : ''}" data-filter="صغير">صغير</button>
          </div>
        </div>

        <div id="inv-table-container"></div>
      </section>
    `;

    function paintProducts() {
      const container = root.querySelector('#inv-table-container');
      const q = ui.invSearch.trim().toLowerCase();
      const filtered = state.products.filter((p) => {
        if (ui.invFilter === 'low' && Number(p.cartons) > Number(p.minCartons)) return false;
        if (['عائلي', 'كبير', 'وسط', 'صغير'].includes(ui.invFilter) && p.size !== ui.invFilter) return false;
        if (!q) return true;
        return `${p.name} ${p.sku} ${p.size}`.toLowerCase().includes(q);
      });

      if (filtered.length === 0) {
        container.innerHTML = `<div class="empty-state">لا توجد أصناف مطابقة للبحث الحالي.</div>`;
        return;
      }

      container.innerHTML = `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>الصنف</th>
                <th>الكود</th>
                <th>الحجم</th>
                <th>الرصيد (كرتونة)</th>
                ${viewerChannel !== 'wholesale' ? '<th>سعر التجزئة</th>' : ''}
                ${viewerChannel !== 'retail' ? '<th>سعر الجملة</th>' : ''}
                ${canEdit ? '<th>إجراءات</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${filtered
                .map((p) => {
                  const isLow = Number(p.cartons) <= Number(p.minCartons);
                  return `
                    <tr>
                      <td><div class="cell-main">${escapeHtml(p.name)}</div></td>
                      <td class="mono" dir="ltr">${escapeHtml(p.sku)}</td>
                      <td><span class="badge badge-neutral">${escapeHtml(p.size)}</span></td>
                      <td>
                        <span class="badge ${isLow ? 'badge-danger' : 'badge-success'} mono">${formatInt(p.cartons)}</span>
                        ${isLow ? `<div class="cell-sub" style="color:var(--danger)">أقل من الحد (${p.minCartons})</div>` : ''}
                      </td>
                      ${viewerChannel !== 'wholesale' ? `<td class="num">${formatMoney(p.retailPrice)}</td>` : ''}
                      ${viewerChannel !== 'retail' ? `<td class="num">${formatMoney(p.wholesalePrice)}</td>` : ''}
                      ${
                        canEdit
                          ? `<td>
                               <div class="actions-cell">
                                 <button type="button" class="btn btn-success btn-sm" data-quick-in="${escapeHtml(p.id)}" title="وارد مخزن">+ وارد</button>
                                 <button type="button" class="btn btn-secondary btn-sm" data-edit-prod="${escapeHtml(p.id)}" title="تعديل">${ICONS.edit}</button>
                                 <button type="button" class="btn btn-danger btn-sm" data-del-prod="${escapeHtml(p.id)}" title="حذف">${ICONS.trash}</button>
                               </div>
                             </td>`
                          : ''
                      }
                    </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `;

      container.querySelectorAll('[data-quick-in]').forEach((btn) => {
        btn.addEventListener('click', () => openMovementModal(user, { productId: btn.dataset.quickIn, type: 'in' }));
      });
      container.querySelectorAll('[data-edit-prod]').forEach((btn) => {
        btn.addEventListener('click', () => openProductModal(btn.dataset.editProd));
      });
      container.querySelectorAll('[data-del-prod]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = state.products.find((item) => item.id === btn.dataset.delProd);
          if (!p) return;
          confirmDialog({
            title: 'حذف الصنف',
            message: `هل أنت متأكد من حذف الصنف "${p.name}" من قائمة المخزون؟`,
            confirmLabel: 'حذف الصنف',
            onConfirm() {
              state.products = state.products.filter((item) => item.id !== p.id);
              saveState();
              toast(`تم حذف "${p.name}"`, 'success');
              renderApp();
            },
          });
        });
      });
    }

    if (canEdit) {
      root.querySelector('#add-product-btn').addEventListener('click', () => openProductModal(null));
    }
    root.querySelector('#inv-search').addEventListener('input', (e) => {
      ui.invSearch = e.target.value;
      paintProducts();
    });
    root.querySelectorAll('#inv-filters .chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        ui.invFilter = chip.dataset.filter;
        root.querySelectorAll('#inv-filters .chip').forEach((c) => c.classList.toggle('active', c === chip));
        paintProducts();
      });
    });
    paintProducts();
  }

  function openProductModal(productId) {
    const prod = productId ? state.products.find((p) => p.id === productId) : null;
    openModal({
      title: prod ? `تعديل صنف: ${prod.name}` : 'إضافة صنف شيبسي جديد',
      bodyHtml: `
        <form id="prod-form" class="form-grid-2" novalidate>
          <div class="field" style="grid-column:1 / -1">
            <label for="pf-name">اسم الصنف والنكهة *</label>
            <input id="pf-name" class="input" type="text" placeholder="مثال: شيبسي عائلي فراخ مشوية" value="${escapeHtml(prod?.name || '')}" required />
          </div>
          <div class="field">
            <label for="pf-sku">الكود (SKU) *</label>
            <input id="pf-sku" class="input" type="text" dir="ltr" placeholder="CHP-FAM-CHK" value="${escapeHtml(prod?.sku || '')}" required />
          </div>
          <div class="field">
            <label for="pf-size">الحجم</label>
            <select id="pf-size" class="select">
              ${['عائلي', 'كبير', 'وسط', 'صغير'].map((sz) => `<option value="${sz}" ${(prod?.size || 'عائلي') === sz ? 'selected' : ''}>${sz}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="pf-cartons">الرصيد (كرتونة) *</label>
            <input id="pf-cartons" class="input mono" type="number" min="0" step="1" value="${prod?.cartons ?? 0}" required />
          </div>
          <div class="field">
            <label for="pf-min">حد التنبيه (كرتونة)</label>
            <input id="pf-min" class="input mono" type="number" min="0" step="1" value="${prod?.minCartons ?? 20}" />
          </div>
          <div class="field">
            <label for="pf-retail">سعر كرتونة التجزئة (ج.م) *</label>
            <input id="pf-retail" class="input mono" type="number" min="0" step="0.5" value="${prod?.retailPrice ?? 120}" required />
          </div>
          <div class="field">
            <label for="pf-wholesale">سعر كرتونة الجملة (ج.م) *</label>
            <input id="pf-wholesale" class="input mono" type="number" min="0" step="0.5" value="${prod?.wholesalePrice ?? 110}" required />
          </div>
          <div id="prod-err" class="alert alert-danger hidden" style="grid-column:1 / -1"></div>
        </form>
      `,
      footHtml: `
        <button type="button" class="btn btn-secondary" data-modal-close>إلغاء</button>
        <button type="button" class="btn btn-primary" id="prod-save-btn">${prod ? 'حفظ التعديلات' : 'إضافة الصنف'}</button>
      `,
      onMount(root) {
        root.querySelector('#prod-save-btn').addEventListener('click', () => {
          const err = root.querySelector('#prod-err');
          const name = root.querySelector('#pf-name').value.trim();
          const sku = root.querySelector('#pf-sku').value.trim();
          const size = root.querySelector('#pf-size').value;
          const cartons = Number(root.querySelector('#pf-cartons').value);
          const minCartons = Number(root.querySelector('#pf-min').value);
          const retailPrice = Number(root.querySelector('#pf-retail').value);
          const wholesalePrice = Number(root.querySelector('#pf-wholesale').value);

          if (!name || !sku) {
            err.textContent = 'يرجى إدخال اسم الصنف والكود.';
            return err.classList.remove('hidden');
          }
          if (!Number.isInteger(cartons) || cartons < 0) {
            err.textContent = 'الرصيد يجب أن يكون عدداً صحيحاً موجباً أو صفراً.';
            return err.classList.remove('hidden');
          }

          if (prod) {
            Object.assign(prod, { name, sku, size, cartons, minCartons, retailPrice, wholesalePrice });
            toast('تم تعديل الصنف بنجاح', 'success');
          } else {
            state.products.unshift({ id: uid('p'), name, sku, size, cartons, minCartons, retailPrice, wholesalePrice });
            toast(`تمت إضافة "${name}"`, 'success');
          }
          saveState();
          closeModal();
          renderApp();
        });
      },
    });
  }

  /* =========================================================
     View 4: Stock Movements & Dispatch Orders
     ========================================================= */
  function getVisibleMovements(user) {
    if (user.role === 'owner' || user.role === 'admin') return state.movements;
    if (user.role === 'retail_sup' || user.role === 'wholesale_sup') {
      const teamIds = new Set([user.id, ...getRepsBySupervisor(user.id).map((r) => r.id)]);
      return state.movements.filter((m) => teamIds.has(m.employeeId) || m.supervisorId === user.id || m.createdById === user.id);
    }
    return state.movements.filter((m) => m.employeeId === user.id);
  }

  function renderMovements(root, user) {
    const canCreate = user.role !== 'rep';
    const visible = getVisibleMovements(user);
    const totalIn = visible.filter((m) => m.type === 'in' || m.type === 'return').reduce((s, m) => s + m.qty, 0);
    const totalOut = visible.filter((m) => m.type === 'out_retail' || m.type === 'out_wholesale').reduce((s, m) => s + m.qty, 0);
    const totalOutVal = visible.filter((m) => m.type === 'out_retail' || m.type === 'out_wholesale').reduce((s, m) => s + m.total, 0);

    root.innerHTML = `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">إجمالي الأذونات</div>
          <div class="stat-value">${visible.length}</div>
          <div class="stat-sub">حركة مسجلة</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">وارد ومرتجعات</div>
          <div class="stat-value" style="color:var(--success)">${formatInt(totalIn)}</div>
          <div class="stat-sub">كرتونة</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">إجمالي المنصرف</div>
          <div class="stat-value" style="color:var(--primary)">${formatInt(totalOut)}</div>
          <div class="stat-sub">كرتونة</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">قيمة المنصرف</div>
          <div class="stat-value" style="font-size:20px;">${formatMoney(totalOutVal)}</div>
          <div class="stat-sub">حسب سعر القطاع</div>
        </div>
      </div>

      <section class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">${user.role === 'rep' ? 'سجل أذوناتي وتحميلاتي' : 'سجل حركة المخزون والأذونات'}</h2>
            <p class="panel-sub">تسجيل الوارد للمخزن أو أذونات الصرف والمرتجعات المرتبطة بالمشرفين والمندوبين.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;" class="no-print">
            <button id="print-mov-btn" type="button" class="btn btn-secondary btn-sm">${ICONS.print}<span>طباعة</span></button>
            ${canCreate ? `<button id="new-mov-btn" type="button" class="btn btn-primary btn-sm">${ICONS.plus}<span>إذن جديد</span></button>` : ''}
          </div>
        </div>

        <div class="toolbar">
          <div class="search-box">
            ${ICONS.search}
            <input id="mov-search" class="input" type="search" placeholder="ابحث بالصنف أو المندوب أو الملاحظة..." value="${escapeHtml(ui.movSearch)}" />
          </div>
          <div class="chip-strip" id="mov-filters">
            ${[
              ['all', 'الكل'],
              ['in', 'وارد'],
              ['out_retail', 'صرف تجزئة'],
              ['out_wholesale', 'صرف جملة'],
              ['return', 'مرتجع'],
            ]
              .map(([k, lbl]) => `<button type="button" class="chip ${ui.movFilter === k ? 'active' : ''}" data-filter="${k}">${lbl}</button>`)
              .join('')}
          </div>
        </div>

        <div id="mov-table-container"></div>
      </section>
    `;

    function paintMovements() {
      const container = root.querySelector('#mov-table-container');
      const q = ui.movSearch.trim().toLowerCase();
      const filtered = visible.filter((m) => {
        if (ui.movFilter !== 'all' && m.type !== ui.movFilter) return false;
        if (!q) return true;
        return `${m.productName} ${m.employeeName || ''} ${m.supervisorName || ''} ${m.note || ''}`.toLowerCase().includes(q);
      });

      if (visible.length === 0) {
        container.innerHTML = `<div class="empty-state">لا توجد حركات مسجلة بعد.${canCreate ? ' اضغط "إذن جديد" لتسجيل أول وارد أو صرف.' : ''}</div>`;
        return;
      }
      if (filtered.length === 0) {
        container.innerHTML = `<div class="empty-state">لا توجد أذونات مطابقة للتصفية الحالية.</div>`;
        return;
      }

      container.innerHTML = `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>التاريخ</th>
                <th>النوع</th>
                <th>الصنف</th>
                <th>الكمية</th>
                <th>القيمة</th>
                <th>المندوب / المشرف</th>
                <th>ملاحظة</th>
              </tr>
            </thead>
            <tbody>
              ${filtered
                .map((m) => {
                  const meta = MOVEMENT_META[m.type] || { label: m.type, badge: 'badge-neutral' };
                  return `
                    <tr>
                      <td style="white-space:nowrap;font-size:12.5px;">${escapeHtml(formatDate(m.createdAt))}</td>
                      <td><span class="badge ${meta.badge}">${escapeHtml(meta.label)}</span></td>
                      <td><div class="cell-main">${escapeHtml(m.productName)}</div></td>
                      <td class="mono" style="font-weight:700">${meta.sign > 0 ? '+' : '−'}${formatInt(m.qty)} كرتونة</td>
                      <td class="num">${formatMoney(m.total)}</td>
                      <td>
                        <div class="cell-main">${escapeHtml(m.employeeName || '—')}</div>
                        ${m.supervisorName ? `<div class="cell-sub">مشرف: ${escapeHtml(m.supervisorName)}</div>` : ''}
                      </td>
                      <td class="muted" style="font-size:12.5px;">${escapeHtml(m.note || '—')}</td>
                    </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    root.querySelector('#print-mov-btn').addEventListener('click', () => window.print());
    if (canCreate) {
      root.querySelector('#new-mov-btn').addEventListener('click', () => openMovementModal(user));
    }
    root.querySelector('#mov-search').addEventListener('input', (e) => {
      ui.movSearch = e.target.value;
      paintMovements();
    });
    root.querySelectorAll('#mov-filters .chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        ui.movFilter = chip.dataset.filter;
        root.querySelectorAll('#mov-filters .chip').forEach((c) => c.classList.toggle('active', c === chip));
        paintMovements();
      });
    });
    paintMovements();
  }

  function openMovementModal(user, preset = {}) {
    if (state.products.length === 0) {
      return toast('أضف صنفاً في المخزون أولاً قبل تسجيل أي حركة.', 'error');
    }
    const isSup = user.role === 'retail_sup' || user.role === 'wholesale_sup';
    const allowedTypes = isSup
      ? user.role === 'retail_sup'
        ? [['out_retail', 'صرف تجزئة (لفريقي)'], ['return', 'مرتجع للمخزن']]
        : [['out_wholesale', 'صرف جملة (لفريقي)'], ['return', 'مرتجع للمخزن']]
      : [
          ['out_retail', 'صرف تجزئة'],
          ['out_wholesale', 'صرف جملة'],
          ['in', 'وارد مخزن'],
          ['return', 'مرتجع للمخزن'],
        ];
    const defaultType = preset.type || allowedTypes[0][0];

    const assignableEmps = isSup
      ? [user, ...getRepsBySupervisor(user.id)]
      : state.employees.filter((e) => e.role === 'rep' || e.role === 'retail_sup' || e.role === 'wholesale_sup');

    openModal({
      title: 'تسجيل إذن مخزن جديد',
      bodyHtml: `
        <form id="mov-form" style="display:flex;flex-direction:column;gap:13px;" novalidate>
          <div class="form-grid-2">
            <div class="field">
              <label for="mf-type">نوع الحركة *</label>
              <select id="mf-type" class="select">
                ${allowedTypes.map(([k, lbl]) => `<option value="${k}" ${k === defaultType ? 'selected' : ''}>${lbl}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="mf-qty">الكمية (كرتونة) *</label>
              <input id="mf-qty" class="input mono" type="number" min="1" step="1" value="1" required />
            </div>
          </div>

          <div class="field">
            <label for="mf-prod">الصنف *</label>
            <select id="mf-prod" class="select">
              ${state.products
                .map((p) => `<option value="${escapeHtml(p.id)}" ${p.id === preset.productId ? 'selected' : ''}>${escapeHtml(p.name)} (متاح: ${p.cartons})</option>`)
                .join('')}
            </select>
          </div>

          <div class="field" id="mf-emp-field">
            <label for="mf-emp">${isSup ? 'المندوب (من فريقك)' : 'المندوب / المشرف (اختياري للوارد)'}</label>
            <select id="mf-emp" class="select">
              ${!isSup ? '<option value="">— بدون تحديد موظف —</option>' : ''}
              ${assignableEmps
                .map((e) => `<option value="${escapeHtml(e.id)}">${escapeHtml(e.name)} — ${escapeHtml(getRoleDisplayLabel(e))}</option>`)
                .join('')}
            </select>
          </div>

          <div class="field">
            <label for="mf-note">ملاحظات / رقم السيارة أو الفاتورة</label>
            <input id="mf-note" class="input" type="text" placeholder="مثال: تحميل خط مدينة نصر الصباحي" />
          </div>

          <div class="amount-preview">
            <span class="muted">إجمالي القيمة التقديرية:</span>
            <strong id="mf-total-preview" class="mono">0 ج.م</strong>
          </div>

          <div id="mov-err" class="alert alert-danger hidden"></div>
        </form>
      `,
      footHtml: `
        <button type="button" class="btn btn-secondary" data-modal-close>إلغاء</button>
        <button type="button" class="btn btn-primary" id="mov-save-btn">اعتماد الإذن</button>
      `,
      onMount(root) {
        const typeEl = root.querySelector('#mf-type');
        const qtyEl = root.querySelector('#mf-qty');
        const prodEl = root.querySelector('#mf-prod');
        const empEl = root.querySelector('#mf-emp');
        const empField = root.querySelector('#mf-emp-field');
        const totalEl = root.querySelector('#mf-total-preview');

        function calcPrice(prod, type) {
          return type === 'out_retail' ? Number(prod.retailPrice) : Number(prod.wholesalePrice);
        }

        function refreshPreview() {
          const prod = state.products.find((p) => p.id === prodEl.value);
          const qty = Math.max(0, Number(qtyEl.value) || 0);
          empField.classList.toggle('hidden', typeEl.value === 'in');
          if (!prod) return;
          totalEl.textContent = formatMoney(qty * calcPrice(prod, typeEl.value));
        }

        typeEl.addEventListener('change', refreshPreview);
        qtyEl.addEventListener('input', refreshPreview);
        prodEl.addEventListener('change', refreshPreview);
        refreshPreview();

        root.querySelector('#mov-save-btn').addEventListener('click', () => {
          const err = root.querySelector('#mov-err');
          const type = typeEl.value;
          const qty = Number(qtyEl.value);
          const prod = state.products.find((p) => p.id === prodEl.value);
          const emp = type === 'in' ? null : getEmployeeById(empEl.value);
          const note = root.querySelector('#mf-note').value.trim();

          if (!prod) return;
          if (!Number.isInteger(qty) || qty <= 0) {
            err.textContent = 'الكمية يجب أن تكون عدداً صحيحاً أكبر من صفر.';
            return err.classList.remove('hidden');
          }

          const meta = MOVEMENT_META[type];
          const nextStock = Number(prod.cartons) + meta.sign * qty;
          if (nextStock < 0) {
            err.textContent = `الرصيد غير كافٍ! المتاح حالياً من "${prod.name}" هو ${prod.cartons} كرتونة فقط.`;
            return err.classList.remove('hidden');
          }

          let sup = null;
          if (emp) {
            if (emp.role === 'rep') sup = getEmployeeById(emp.supervisorId);
            else sup = emp;
          }

          prod.cartons = nextStock;
          const unitPrice = calcPrice(prod, type);
          state.movements.unshift({
            id: uid('mov'),
            type,
            productId: prod.id,
            productName: prod.name,
            qty,
            unitPrice,
            total: qty * unitPrice,
            employeeId: emp ? emp.id : null,
            employeeName: emp ? emp.name : null,
            supervisorId: sup ? sup.id : null,
            supervisorName: sup ? sup.name : null,
            note,
            createdById: user.id,
            createdByName: user.name,
            createdAt: new Date().toISOString(),
          });
          saveState();
          closeModal();
          toast('تم اعتماد إذن المخزن وتحديث الرصيد بنجاح', 'success');
          renderApp();
        });
      },
    });
  }

  /* =========================================================
     View 5: Supervisor's Team View
     ========================================================= */
  function renderMyTeam(root, user) {
    const isRetail = user.role === 'retail_sup';
    const reps = getRepsBySupervisor(user.id);
    const teamIds = new Set([user.id, ...reps.map((r) => r.id)]);
    const teamMovs = state.movements.filter(
      (m) => (m.type === 'out_retail' || m.type === 'out_wholesale') && (teamIds.has(m.employeeId) || m.supervisorId === user.id)
    );
    const totalDispatched = teamMovs.reduce((s, m) => s + m.qty, 0);

    root.innerHTML = `
      <div class="profile-banner">
        <div class="user-chip">
          <div class="avatar ${isRetail ? 'retail' : 'wholesale'}" style="width:46px;height:46px;font-size:18px;">${escapeHtml(user.name.charAt(0))}</div>
          <div>
            <div style="font-size:17px;font-weight:800;">${escapeHtml(user.name)}</div>
            <div class="muted" style="font-size:13px;">${isRetail ? 'مشرف قطاع التجزئة' : 'مشرف قطاع الجملة'}${user.zone ? ` • ${escapeHtml(user.zone)}` : ''}</div>
          </div>
        </div>
        <div class="profile-meta-list">
          <div class="profile-meta-item">عدد المندوبين: <strong>${reps.length}</strong></div>
          <div class="profile-meta-item">المنصرف للفريق: <strong>${formatInt(totalDispatched)} كرتونة</strong></div>
        </div>
      </div>

      <section class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">المندوبون التابعون لي</h2>
            <p class="panel-sub">تعرض هذه الصفحة المندوبين المرتبطين بك فقط.</p>
          </div>
          <button id="sup-dispatch-btn" type="button" class="btn btn-primary btn-sm">${ICONS.plus}<span>تسجيل إذن صرف</span></button>
        </div>

        ${
          reps.length
            ? `<div class="table-wrap">
                 <table>
                   <thead>
                     <tr>
                       <th>اسم المندوب</th>
                       <th>اسم المستخدم</th>
                       <th>الهاتف</th>
                       <th>المنطقة</th>
                       <th>إجمالي المسحوب (كرتونة)</th>
                       <th>الحالة</th>
                     </tr>
                   </thead>
                   <tbody>
                     ${reps
                       .map((r) => {
                         const pulled = state.movements
                           .filter((m) => m.employeeId === r.id && (m.type === 'out_retail' || m.type === 'out_wholesale'))
                           .reduce((s, m) => s + m.qty, 0);
                         return `
                           <tr>
                             <td class="cell-main">${escapeHtml(r.name)}</td>
                             <td class="mono" dir="ltr">${escapeHtml(r.username)}</td>
                             <td dir="ltr" style="text-align:start">${escapeHtml(r.phone || '—')}</td>
                             <td>${escapeHtml(r.zone || '—')}</td>
                             <td class="mono" style="font-weight:700">${formatInt(pulled)}</td>
                             <td><span class="badge ${r.status === 'active' ? 'badge-success' : 'badge-neutral'}">${r.status === 'active' ? 'نشط' : 'موقوف'}</span></td>
                           </tr>`;
                       })
                       .join('')}
                   </tbody>
                 </table>
               </div>`
            : `<div class="empty-state">لا يوجد مندوبون مرتبطون بحسابك حالياً. تواصل مع إدارة النظام لإضافتهم تحت إشرافك.</div>`
        }
      </section>
    `;

    root.querySelector('#sup-dispatch-btn').addEventListener('click', () => openMovementModal(user));
  }

  /* =========================================================
     View 6: Sales Rep Account View
     ========================================================= */
  function renderMyAccount(root, user) {
    const sup = getEmployeeById(user.supervisorId);
    const ch = getRepChannel(user);
    const myMovs = state.movements.filter((m) => m.employeeId === user.id);
    const pulled = myMovs.filter((m) => m.type === 'out_retail' || m.type === 'out_wholesale').reduce((s, m) => s + m.qty, 0);
    const returned = myMovs.filter((m) => m.type === 'return').reduce((s, m) => s + m.qty, 0);

    root.innerHTML = `
      <div class="profile-banner">
        <div class="user-chip">
          <div class="avatar rep" style="width:48px;height:48px;font-size:19px;">${escapeHtml(user.name.charAt(0))}</div>
          <div>
            <div style="font-size:18px;font-weight:800;">${escapeHtml(user.name)}</div>
            <div style="margin-top:4px;"><span class="badge ${getRoleBadgeClass(user)}">${escapeHtml(getRoleDisplayLabel(user))}</span></div>
          </div>
        </div>
        <div class="profile-meta-list">
          <div class="profile-meta-item">المشرف المباشر: <strong>${escapeHtml(sup ? sup.name : 'غير محدد')}</strong></div>
          <div class="profile-meta-item">القطاع: <strong>${ch === 'retail' ? 'تجزئة' : ch === 'wholesale' ? 'جملة' : '—'}</strong></div>
          <div class="profile-meta-item">المنطقة: <strong>${escapeHtml(user.zone || '—')}</strong></div>
        </div>
      </div>

      <div class="stats-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));">
        <div class="stat-card">
          <div class="stat-label">عدد الأذونات</div>
          <div class="stat-value">${myMovs.length}</div>
          <div class="stat-sub">أذونات مرتبطة بحسابك</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">إجمالي التحميل</div>
          <div class="stat-value" style="color:var(--primary)">${formatInt(pulled)}</div>
          <div class="stat-sub">كرتونة</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">المرتجعات</div>
          <div class="stat-value" style="color:var(--warning)">${formatInt(returned)}</div>
          <div class="stat-sub">كرتونة</div>
        </div>
      </div>

      <section class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">آخر التحميلات والأذونات</h2>
            <p class="panel-sub">بيانات التواصل مع مشرفك المباشر: ${sup && sup.phone ? `<span dir="ltr">${escapeHtml(sup.phone)}</span>` : 'غير مسجل'}.</p>
          </div>
        </div>
        ${
          myMovs.length
            ? `<div class="table-wrap">
                 <table>
                   <thead>
                     <tr>
                       <th>التاريخ</th>
                       <th>النوع</th>
                       <th>الصنف</th>
                       <th>الكمية</th>
                       <th>القيمة</th>
                     </tr>
                   </thead>
                   <tbody>
                     ${myMovs
                       .slice(0, 10)
                       .map((m) => {
                         const meta = MOVEMENT_META[m.type] || { label: m.type, badge: 'badge-neutral' };
                         return `
                           <tr>
                             <td style="font-size:12.5px;">${escapeHtml(formatDate(m.createdAt))}</td>
                             <td><span class="badge ${meta.badge}">${escapeHtml(meta.label)}</span></td>
                             <td class="cell-main">${escapeHtml(m.productName)}</td>
                             <td class="mono">${formatInt(m.qty)} كرتونة</td>
                             <td class="num">${formatMoney(m.total)}</td>
                           </tr>`;
                       })
                       .join('')}
                   </tbody>
                 </table>
               </div>`
            : `<div class="empty-state">لا توجد أذونات تحميل مسجلة لحسابك حتى الآن.</div>`
        }
      </section>
    `;
  }

  /* =========================================================
     Event Wiring & Initialization
     ========================================================= */
  document.getElementById('login-theme-btn').addEventListener('click', toggleTheme);
  document.getElementById('topbar-theme-btn').addEventListener('click', toggleTheme);

  document.getElementById('login-pass-toggle').addEventListener('click', () => {
    const input = document.getElementById('login-password');
    const btn = document.getElementById('login-pass-toggle');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.innerHTML = show ? ICONS.eyeOff : ICONS.eye;
  });

  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const errEl = document.getElementById('login-error');
    const showErr = (msg) => {
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
    };
    errEl.classList.add('hidden');

    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    if (!username || !password) {
      return showErr('يرجى إدخال اسم المستخدم وكلمة المرور.');
    }

    // 1. Check special settings admin login (Dardeer)
    if (sha256(username.toLowerCase()) === OWNER_USER_HASH && sha256(password) === OWNER_PASS_HASH) {
      session = { type: 'owner' };
      saveSession(session);
      activeTab = 'settings';
      ui.editingEmpId = null;
      toast('مرحباً Dardeer — تم الدخول إلى صفحة الإعدادات', 'success');
      return renderApp();
    }

    // 2. Check registered employees
    const emp = state.employees.find((item) => item.username.toLowerCase() === username.toLowerCase());
    if (!emp || emp.passwordHash !== hashPassword(emp.id, password)) {
      return showErr('اسم المستخدم أو كلمة المرور غير صحيحة.');
    }
    if (emp.status !== 'active') {
      return showErr('هذا الحساب موقوف حالياً. يرجى التواصل مع إدارة المخزن.');
    }

    session = { type: 'employee', id: emp.id };
    saveSession(session);
    activeTab = defaultTabFor(emp);
    toast(`مرحباً ${emp.name}`, 'success');
    renderApp();
  });

  document.getElementById('logout-btn').addEventListener('click', () => {
    session = null;
    saveSession(null);
    ui.editingEmpId = null;
    ui.prefillRole = null;
    ui.prefillSupId = null;
    closeSidebar();
    showLogin();
  });

  document.getElementById('mobile-menu-btn').innerHTML = ICONS.menu;
  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebar-backdrop').classList.toggle('open');
  });
  document.getElementById('sidebar-backdrop').addEventListener('click', closeSidebar);

  document.getElementById('modal-root').addEventListener('click', (e) => {
    if (e.target.id === 'modal-root') closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeSidebar();
    }
  });

  document.getElementById('import-file-input').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!Array.isArray(data.employees) || !Array.isArray(data.products) || !Array.isArray(data.movements)) {
          throw new Error('Invalid schema');
        }
        state = {
          warehouseName: data.warehouseName || 'مخزن شيبسي الرئيسي',
          employees: data.employees,
          products: data.products,
          movements: data.movements,
        };
        saveState();
        toast('تم استيراد النسخة الاحتياطية بنجاح', 'success');
        renderApp();
      } catch {
        toast('تعذر قراءة ملف النسخة الاحتياطية. تأكد أنه ملف JSON صحيح.', 'error');
      }
    };
    reader.readAsText(file);
  });

  // Boot
  applyTheme(getPreferredTheme());
  if (getCurrentUser()) {
    activeTab = defaultTabFor(getCurrentUser());
    renderApp();
  } else {
    showLogin();
  }
})();
