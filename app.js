'use strict';
/* Gym Management System — single-page demo. All data lives in this browser (localStorage). */

const DB_KEY = 'gms-demo-v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n, l = 2) => String(n).padStart(l, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const nowStamp = () => { const d = new Date(); return `${ymd(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const parseD = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffDays = (a, b) => Math.round((parseD(a) - parseD(b)) / 864e5);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const peso = n => '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pesoShort = n => n >= 1e6 ? '₱' + (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? '₱' + Math.round(n / 1e3) + 'k' : '₱' + Math.round(n);
const fDate = s => s ? parseD(s).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
const fDateTime = s => new Date(s).toLocaleString('en-PH', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const monthLabel = k => { const [y, m] = k.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' }); };
const uid = () => Math.random().toString(36).slice(2, 10);
const initials = n => n.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const num = v => Math.max(0, Math.round((parseFloat(v) || 0) * 100) / 100);

const METHODS = ['Cash', 'GCash', 'Maya', 'Card', 'Bank Transfer'];
const PRODUCTS = [['Bottled Water', 25], ['Protein Shake', 120], ['Energy Drink', 60], ['Towel Rental', 30], ['Pre-workout Scoop', 50]];
const ACCENTS = { orange: '#ff7a1a', lime: '#c6f432', teal: '#22d3b6', blue: '#4c8dff', red: '#ff4d5a' };

/* ---------- Icons ---------- */
const ICONS = {
  logo: '<path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/>',
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>',
  locker: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M12 2v20M8.5 10v2.5M15.5 10v2.5"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/>',
  wallet: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3v3a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5"/>',
  spark: '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  receipt: '<path d="M4 2v20l3-2 3 2 3-2 3 2 3-2 3 2V2l-3 2-3-2-3 2-3-2-3 2z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  coins: '<circle cx="8" cy="8" r="6"/><path d="M18.1 10.4A6 6 0 1 1 10.3 18M7 6h1v4"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ---------- Data ---------- */
let db;
function load() {
  try { db = JSON.parse(localStorage.getItem(DB_KEY)); } catch { db = null; }
  if (!db || !db.members) { db = seed(); save(); }
}
function save() { localStorage.setItem(DB_KEY, JSON.stringify(db)); }

const FIRST = ['Juan', 'Maria', 'Jose', 'Ana', 'Mark', 'Kristine', 'John Paul', 'Angelica', 'Christian', 'Jessa', 'Rhea', 'Paolo', 'Carlo', 'Bea', 'Miguel', 'Patricia', 'Joshua', 'Nicole', 'Kevin', 'Camille', 'Ramon', 'Liza', 'Jerome', 'Aileen', 'Daniel', 'Sheila', 'Ronald', 'Grace', 'Vince', 'Mae', 'Adrian', 'Janelle', 'Gabriel', 'Lara', 'Noel', 'Trisha'];
const LAST = ['Santos', 'Reyes', 'Cruz', 'Bautista', 'Garcia', 'Mendoza', 'Torres', 'Villanueva', 'Ramos', 'Aquino', 'Castillo', 'Navarro', 'Dela Cruz', 'Flores', 'Gonzales', 'Lim', 'Tan', 'Abad', 'Aguilar', 'Valdez', 'Domingo', 'Pascual', 'Salazar', 'Fernandez'];

function contrib(basic) {
  return { sss: Math.round(basic * 0.05), philhealth: Math.round(basic * 0.025), pagibig: 200 };
}

function seed() {
  let s = 20261203;
  const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = a => a[Math.floor(rnd() * a.length)];
  const T = today();
  const nowH = new Date().getHours();
  const methodW = ['Cash', 'Cash', 'Cash', 'GCash', 'GCash', 'Maya', 'Card', 'Bank Transfer'];

  const plans = [
    { id: 'p1', name: 'Daily Pass', days: 1, price: 100, desc: 'Single-day gym access for walk-ins' },
    { id: 'p2', name: 'Weekly Pass', days: 7, price: 500, desc: 'Seven straight days of gym access' },
    { id: 'p3', name: 'Monthly Basic', days: 30, price: 1200, desc: 'Gym floor and equipment' },
    { id: 'p4', name: 'Monthly Plus', days: 30, price: 1800, desc: 'Gym access plus group classes' },
    { id: 'p5', name: 'Student Monthly', days: 30, price: 900, desc: 'Valid school ID required' },
    { id: 'p6', name: 'Quarterly', days: 90, price: 3300, desc: 'Three months of gym floor access' },
  ];
  const planW = ['p3', 'p3', 'p3', 'p4', 'p4', 'p5', 'p5', 'p6', 'p2'];
  const members = [], payments = [], used = new Set();

  for (let i = 1; i <= 120; i++) {
    let name; do { name = pick(FIRST) + ' ' + pick(LAST); } while (used.has(name)); used.add(name);
    const joined = addDays(T, -(i % 14 === 0 ? ri(0, parseD(T).getDate() - 1) : ri(10, 420)));
    const pid = pick(planW);
    const plan = rnd() < 0.05 ? null : plans.find(p => p.id === pid);
    let expiry = null, balance = 0;
    if (plan) {
      expiry = addDays(T, rnd() < 0.78 ? ri(0, plan.days) : ri(-60, -1));
      if (diffDays(expiry, joined) < plan.days) expiry = addDays(joined, plan.days);
      if (rnd() < 0.12) balance = rnd() < 0.5 ? plan.price : Math.round(plan.price / 2);
    }
    const m = { id: uid(), code: 'M-' + pad(i, 4), name, phone: `09${ri(10, 99)} ${ri(100, 999)} ${ri(1000, 9999)}`, email: '', planId: plan ? plan.id : null, joined, expiry, balance, notes: '' };
    members.push(m);
    if (plan) {
      let d = addDays(expiry, -plan.days), first = true;
      while (diffDays(d, joined) >= 0 && diffDays(T, d) <= 400) {
        if (d <= T) {
          const amt = first ? plan.price - balance : plan.price;
          const h = d === T ? ri(6, Math.max(6, nowH)) : ri(6, 21);
          if (amt > 0) payments.push({ id: uid(), at: `${d}T${pad(h)}:${pad(ri(0, 59))}`, payer: name, memberId: m.id, type: 'Membership', item: plan.name, method: pick(methodW), amount: amt });
        }
        first = false; d = addDays(d, -plan.days);
      }
    }
  }
  for (let k = 365; k >= 0; k--) {
    const d = addDays(T, -k);
    const maxH = k === 0 ? Math.max(6, nowH) : 21;
    for (let j = ri(0, 4); j > 0; j--) payments.push({ id: uid(), at: `${d}T${pad(ri(6, maxH))}:${pad(ri(0, 59))}`, payer: 'Walk-in guest', memberId: null, type: 'Walk-in', item: 'Daily Pass', method: pick(methodW), amount: 100 });
    for (let j = ri(0, 3); j > 0; j--) { const [it, pr] = pick(PRODUCTS); const q = ri(1, 2); payments.push({ id: uid(), at: `${d}T${pad(ri(6, maxH))}:${pad(ri(0, 59))}`, payer: 'Counter sale', memberId: null, type: 'Product', item: q > 1 ? `${it} ×${q}` : it, method: 'Cash', amount: pr * q }); }
  }

  const lockers = [];
  const pool = members.filter(m => m.planId);
  for (let i = 1; i <= 50; i++) {
    const L = { id: uid(), code: 'L-' + pad(i, 3), memberId: null, expiry: null, fee: 150 };
    if (i > 16 && i <= 48) {
      const m = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
      L.memberId = m.id; L.expiry = addDays(T, ri(-18, 30));
      for (let st = addDays(L.expiry, -30); diffDays(T, st) <= 120; st = addDays(st, -30)) {
        if (st <= T) payments.push({ id: uid(), at: `${st}T${pad(ri(6, st === T ? Math.max(6, nowH) : 21))}:${pad(ri(0, 59))}`, payer: m.name, memberId: m.id, type: 'Locker', item: `Locker ${L.code} (1 mo)`, method: pick(methodW), amount: 150 });
      }
    }
    lockers.push(L);
  }

  payments.sort((a, b) => a.at.localeCompare(b.at));
  payments.forEach((p, i) => { p.receipt = 'RC-' + pad(i + 1, 6); });

  const staff = [['Ramon Villanueva', 'Gym Manager', 32000], ['Carlo Mendoza', 'Fitness Coach', 22000], ['Bea Santos', 'Fitness Coach', 22000], ['Kevin Lim', 'Fitness Coach', 21000], ['Aileen Cruz', 'Front Desk', 17000], ['Jessa Ramos', 'Front Desk', 16500], ['Noel Abad', 'Maintenance', 14500], ['Liza Domingo', 'Cleaner', 13500]];
  const employees = staff.map(([name, role, rate], i) => ({ id: uid(), code: 'E-' + pad(i + 1, 3), name, role, rate }));
  const payroll = [];
  const base = parseD(T);
  for (let back = 2; back >= 0; back--) {
    const x = new Date(base.getFullYear(), base.getMonth() - back, 1);
    const period = `${x.getFullYear()}-${pad(x.getMonth() + 1)}`;
    employees.forEach(e => {
      const extra = rnd() < 0.3 ? ri(5, 30) * 100 : 0;
      payroll.push({ id: uid(), empId: e.id, period, basic: e.rate, extra, absences: rnd() < 0.2 ? ri(1, 3) * Math.round(e.rate / 26) : 0, ...contrib(e.rate), other: 0, status: back > 0 || rnd() < 0.4 ? 'Paid' : 'Draft' });
    });
  }

  const logs = payments.slice(-14).reverse().map(p => ({ at: p.at, text: `Recorded ${p.type.toLowerCase()} payment ${p.receipt} · ${p.payer} · ${peso(p.amount)}` }));
  logs.push({ at: nowStamp(), text: 'Demo data loaded' });

  return { v: 1, settings: { gymName: 'Iron Haven Gym', address: 'Butuan City', accent: 'orange', theme: 'dark', lockerFee: 150, rcSeq: payments.length }, plans, members, payments, lockers, employees, payroll, logs };
}

/* ---------- Domain helpers ---------- */
const planById = id => db.plans.find(p => p.id === id);
const memberById = id => db.members.find(m => m.id === id);
const empById = id => db.employees.find(e => e.id === id);
function mStatus(m) {
  if (!m.planId || !m.expiry) return 'none';
  if (m.expiry < today()) return 'expired';
  if (m.balance > 0) return 'unpaid';
  return 'active';
}
const isActive = m => ['active', 'unpaid'].includes(mStatus(m));
const STATUS = { active: 'Active', unpaid: 'Unpaid', expired: 'Expired', none: 'No plan', open: 'Open', paid: 'Paid', draft: 'Draft' };
const badge = st => `<span class="badge b-${st}">${STATUS[st] || st}</span>`;
function lStatus(L) { if (!L.memberId) return 'open'; return L.expiry < today() ? 'expired' : 'active'; }
const lockerOf = mid => db.lockers.find(L => L.memberId === mid);
const payNet = p => p.basic + p.extra - p.absences - p.sss - p.philhealth - p.pagibig - p.other;
const payDed = p => p.absences + p.sss + p.philhealth + p.pagibig + p.other;

function log(text) { db.logs.unshift({ at: nowStamp(), text }); db.logs.length = Math.min(db.logs.length, 500); }
function addPayment(p) {
  db.settings.rcSeq++;
  const pay = { id: uid(), at: nowStamp(), receipt: 'RC-' + pad(db.settings.rcSeq, 6), ...p };
  db.payments.push(pay);
  log(`Recorded ${p.type.toLowerCase()} payment ${pay.receipt} · ${p.payer} · ${peso(p.amount)}`);
  return pay;
}
function renewMember(m, plan, paid, method) {
  const T = today();
  const base = m.expiry && m.expiry >= T ? m.expiry : T;
  m.planId = plan.id;
  m.expiry = addDays(base, plan.days);
  m.balance = Math.max(0, (m.balance || 0) + plan.price - paid);
  let pay = null;
  if (paid > 0) pay = addPayment({ payer: m.name, memberId: m.id, type: 'Membership', item: plan.name, method, amount: paid });
  log(`Renewed ${m.name} on ${plan.name} until ${fDate(m.expiry)}`);
  return pay;
}

function stats() {
  const T = today(), mk = T.slice(0, 7), ms = db.members;
  const expiring = ms.filter(m => m.expiry && m.expiry >= T && diffDays(m.expiry, T) <= 7);
  const expired = ms.filter(m => mStatus(m) === 'expired');
  const none = ms.filter(m => mStatus(m) === 'none');
  const withBal = ms.filter(m => m.balance > 0);
  const monthPays = db.payments.filter(p => p.at.startsWith(mk));
  const todayPays = db.payments.filter(p => p.at.startsWith(T));
  return {
    active: ms.filter(isActive).length, total: ms.length, expiring, expired, none, withBal,
    outstanding: withBal.reduce((a, m) => a + m.balance, 0),
    monthPays, monthRev: monthPays.reduce((a, p) => a + p.amount, 0),
    todayPays, todayRev: todayPays.reduce((a, p) => a + p.amount, 0),
    newThisMonth: ms.filter(m => m.joined.startsWith(mk)).length,
  };
}
function lockerStats() {
  const c = { total: db.lockers.length, active: 0, open: 0, expired: 0 };
  db.lockers.forEach(L => c[lStatus(L)]++);
  return c;
}
function revenueByMonth(n = 12) {
  const out = [], d = parseD(today());
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
    out.push({ k: `${x.getFullYear()}-${pad(x.getMonth() + 1)}`, label: MONTHS[x.getMonth()], total: 0 });
  }
  const idx = Object.fromEntries(out.map((o, i) => [o.k, i]));
  db.payments.forEach(p => { const i = idx[p.at.slice(0, 7)]; if (i !== undefined) out[i].total += p.amount; });
  return out;
}

/* ---------- UI helpers ---------- */
const view = () => $('#view');
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); }
const ph = (title, sub, actions = '', eyebrow = '') => `<div class="ph"><div>${eyebrow ? `<div class="eyebrow">${eyebrow}</div>` : ''}<h1>${title}</h1><p>${sub}</p></div><div class="ph-actions">${actions}</div></div>`;
const stat = (lbl, val, sub, ic, tone = '') => `<div class="stat ${tone}"><div class="lbl">${lbl}</div><div class="ico">${icon(ic)}</div><div class="val">${val}</div><div class="sub">${sub}</div></div>`;
const who = (name, sub) => `<div class="who"><div class="avatar">${esc(initials(name))}</div><div><strong>${esc(name)}</strong><small>${esc(sub)}</small></div></div>`;
const opts = (list, sel) => list.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(sel) ? ' selected' : ''}>${esc(l)}</option>`).join('');
const methodOpts = sel => opts(METHODS.map(m => [m, m]), sel || 'Cash');
const memberOpts = (sel, filter = () => true) => opts([['', 'Select member…'], ...db.members.filter(filter).sort((a, b) => a.name.localeCompare(b.name)).map(m => [m.id, `${m.name} · ${m.code}`])], sel);
const planOpts = (sel, withNone) => opts([...(withNone ? [['', 'No plan yet']] : []), ...db.plans.map(p => [p.id, `${p.name} · ${peso(p.price)} / ${p.days} day${p.days > 1 ? 's' : ''}`])], sel);

function modal({ title, body, submit = 'Save', onSubmit, wide, left = '', onOpen }) {
  const d = $('#modal');
  d.className = wide ? 'wide' : '';
  d.innerHTML = `<form class="modal-form" novalidate><header><h3>${title}</h3><button type="button" class="icon-btn" data-close aria-label="Close">✕</button></header><div class="modal-body">${body}</div><footer><div class="left">${left}</div><button type="button" class="btn ghost" data-close>${submit ? 'Cancel' : 'Close'}</button>${submit ? `<button class="btn primary" type="submit">${submit}</button>` : ''}</footer></form>`;
  $$('[data-close]', d).forEach(b => b.onclick = () => d.close());
  const f = $('form', d);
  f.onsubmit = e => {
    e.preventDefault();
    if (!onSubmit) return d.close();
    const data = Object.fromEntries(new FormData(f));
    $$('input[type=checkbox]', f).forEach(c => { data[c.name] = c.checked; });
    if (onSubmit(data, f) !== false) { d.close(); save(); render(); }
  };
  if (d.open) d.close();
  d.showModal();
  if (onOpen) onOpen(f);
  return f;
}
const closeModal = () => $('#modal').open && $('#modal').close();

function printHTML(html) { closeModal(); $('#print').innerHTML = html; setTimeout(() => window.print(), 50); }
function download(name, text, type = 'text/csv') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const csv = rows => '﻿' + rows.map(r => r.map(v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\n');

/* ---------- Charts ---------- */
function niceMax(v) { if (v <= 0) return 100; const p = Math.pow(10, Math.floor(Math.log10(v))); return Math.ceil(v / p * 1.1) * p; }
function areaChart(data) {
  const W = 640, H = 230, L = 52, R = 12, Tp = 12, B = 28;
  const max = niceMax(Math.max(...data.map(d => d.total)));
  const x = i => L + i * (W - L - R) / (data.length - 1), y = v => Tp + (H - Tp - B) * (1 - v / max);
  const pts = data.map((d, i) => [x(i), y(d.total)]);
  let path = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2; path += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`; }
  const area = `${path} L${x(data.length - 1)},${H - B} L${L},${H - B} Z`;
  const grid = [0, .25, .5, .75, 1].map(f => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(max * f)}" y2="${y(max * f)}"/><text x="${L - 8}" y="${y(max * f) + 4}" text-anchor="end">${pesoShort(max * f)}</text>`).join('');
  const labels = data.map((d, i) => `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${d.label}</text>`).join('');
  const dots = pts.map(([px, py], i) => `<circle cx="${px}" cy="${py}" r="3" fill="var(--accent)"><title>${data[i].label}: ${peso(data[i].total)}</title></circle>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Revenue per month"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".35"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>${grid}<path d="${area}" fill="url(#ag)"/><path class="line" d="${path}"/>${dots}${labels}</svg>`;
}
function barChart(data) {
  const W = 640, H = 230, L = 52, R = 12, Tp = 12, B = 28;
  const max = niceMax(Math.max(...data.map(d => d.total)));
  const bw = (W - L - R) / data.length, y = v => Tp + (H - Tp - B) * (1 - v / max);
  const grid = [0, .25, .5, .75, 1].map(f => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(max * f)}" y2="${y(max * f)}"/><text x="${L - 8}" y="${y(max * f) + 4}" text-anchor="end">${pesoShort(max * f)}</text>`).join('');
  const bars = data.map((d, i) => `<rect class="bar" x="${L + i * bw + bw * .18}" y="${y(d.total)}" width="${bw * .64}" height="${H - B - y(d.total)}" rx="4"><title>${d.label}: ${peso(d.total)}</title></rect><text x="${L + i * bw + bw / 2}" y="${H - 8}" text-anchor="middle">${d.label}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Revenue per month">${grid}${bars}</svg>`;
}
const hbars = (rows, total) => rows.map(([l, v]) => `<div class="hbar"><div class="hbar-top"><span>${esc(l)}</span><strong>${peso(v)}</strong></div><div class="hbar-track"><div class="hbar-fill" style="width:${total ? (v / total * 100).toFixed(1) : 0}%"></div></div></div>`).join('') || '<p class="muted">No payments yet.</p>';

/* ---------- Views ---------- */
const NAV = [
  ['Overview', [['dashboard', 'Dashboard', 'dashboard']]],
  ['Operations', [['members', 'Members', 'users'], ['payments', 'Payments', 'card'], ['plans', 'Plans', 'tag'], ['lockers', 'Lockers', 'locker']]],
  ['Business', [['reports', 'Reports', 'chart'], ['payroll', 'Payroll', 'wallet']]],
  ['Workspace', [['assistant', 'Assistant', 'spark'], ['activity', 'Activity log', 'activity'], ['settings', 'Settings', 'settings']]],
];
const state = { members: { q: '', status: 'all', plan: 'all' }, payments: { q: '', type: 'all', method: 'all', month: '' }, lockers: { q: '', status: 'all' }, payroll: { period: today().slice(0, 7) }, closeout: today(), chat: [] };

function vDashboard() {
  const s = stats(), L = lockerStats(), rev = revenueByMonth(12);
  const T = today(), longDate = parseD(T).toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' });
  const recent = db.payments.slice(-6).reverse();
  const follow = (lbl, n, q) => `<a class="follow" href="#/members?status=${q}">${lbl}<b>${n} ${icon('arrow')}</b></a>`;
  return `${ph('Overview', 'A clear view of your members, payments and facility.', `<button class="btn" data-act="recordPayment">${icon('receipt')} Record payment</button><button class="btn primary" data-act="addMember">${icon('userplus')} Add member</button>`, longDate)}
  <div class="stats">
    ${stat('Active members', s.active, `of ${s.total} registered`, 'users', 'accent')}
    ${stat('Expiring in 7 days', s.expiring.length, 'Follow up before they lapse', 'clock', 'warn')}
    ${stat('Outstanding balances', peso(s.outstanding), `${s.withBal.length} members with a balance`, 'alert')}
    ${stat('Revenue this month', peso(s.monthRev), monthLabel(T.slice(0, 7)), 'coins')}
    ${stat('Collected today', peso(s.todayRev), `${s.todayPays.length} payments recorded`, 'receipt')}
    ${stat('New members', s.newThisMonth, 'Joined this month', 'userplus')}
  </div>
  <div class="grid-2-1">
    <section class="card"><div class="card-h"><div><h3>Revenue</h3><p>All payments, last 12 months</p></div><span class="pill">${peso(rev.reduce((a, d) => a + d.total, 0))}</span></div>${areaChart(rev)}</section>
    <section class="card"><div class="card-h"><div><h3>Membership follow-up</h3><p>Who needs a text or a call</p></div></div>
      ${follow('Expiring in 7 days', s.expiring.length, 'expiring')}${follow('Expired memberships', s.expired.length, 'expired')}${follow('With unpaid balance', s.withBal.length, 'balance')}${follow('Registered, no plan', s.none.length, 'none')}
    </section>
  </div>
  <div class="grid-2">
    <section class="card"><div class="card-h"><div><h3>Lockers</h3><p>Rentals at a glance</p></div><a class="btn sm" href="#/lockers">Open map</a></div>
      <div class="mini-stats"><div class="mini"><small>Occupied</small><strong>${L.active + L.expired} / ${L.total}</strong></div><div class="mini"><small>Available</small><strong>${L.open}</strong></div><div class="mini"><small>Rent overdue</small><strong style="color:var(--bad)">${L.expired}</strong></div></div>
    </section>
    <section class="card"><div class="card-h"><div><h3>Quick access</h3><p>Jump to common tasks</p></div></div>
      <div class="quick">
        <button data-act="addMember"><span><strong>Add member</strong><small>New profile and plan</small></span>${icon('plus')}</button>
        <button data-act="recordPayment"><span><strong>Record payment</strong><small>Walk-in, renewal, product</small></span>${icon('plus')}</button>
        <button data-act="go" data-href="#/lockers"><span><strong>Assign locker</strong><small>Rent out a locker</small></span>${icon('arrow')}</button>
        <button data-act="go" data-href="#/reports"><span><strong>Cashier closeout</strong><small>Today's collections</small></span>${icon('arrow')}</button>
      </div>
    </section>
  </div>
  <section class="card table-card"><div class="toolbar"><strong>Latest payments</strong><span class="spacer"></span><a class="btn sm" href="#/payments">View all</a></div>
    <div class="table-wrap"><table><thead><tr><th>Date</th><th>Payer</th><th>Type</th><th>Method</th><th>Amount</th></tr></thead><tbody>
    ${recent.map(p => `<tr><td>${fDateTime(p.at)}</td><td>${esc(p.payer)}</td><td>${esc(p.type)}</td><td>${esc(p.method)}</td><td class="money">${peso(p.amount)}</td></tr>`).join('')}
    </tbody></table></div></section>`;
}

function filteredMembers() {
  const { q, status, plan } = state.members, T = today(), t = q.trim().toLowerCase();
  return db.members.filter(m => {
    if (t && !(`${m.name} ${m.code} ${m.phone}`.toLowerCase().includes(t))) return false;
    if (plan !== 'all' && m.planId !== plan) return false;
    const st = mStatus(m);
    if (status === 'expiring') return m.expiry && m.expiry >= T && diffDays(m.expiry, T) <= 7;
    if (status === 'balance') return m.balance > 0;
    if (status === 'active') return isActive(m);
    if (status !== 'all' && st !== status) return false;
    return true;
  }).sort((a, b) => (a.expiry || '9999').localeCompare(b.expiry || '9999'));
}
function memberRows() {
  const list = filteredMembers(), T = today();
  if (!list.length) return { rows: `<tr><td colspan="7" class="empty">No members match these filters.</td></tr>`, n: 0 };
  return {
    n: list.length,
    rows: list.map(m => {
      const st = mStatus(m), left = m.expiry ? diffDays(m.expiry, T) : null;
      const leftTxt = left === null ? '' : left >= 0 ? `${left} day${left === 1 ? '' : 's'} left` : `${-left} days ago`;
      return `<tr><td>${who(m.name, m.phone)}</td><td class="mono">${m.code}</td><td>${esc(planById(m.planId)?.name || 'None')}</td><td>${fDate(m.expiry)}<br><small class="muted">${leftTxt}</small></td><td>${m.balance > 0 ? `<span class="money" style="color:var(--warn)">${peso(m.balance)}</span>` : '<span class="muted">—</span>'}</td><td>${badge(st)}</td>
      <td class="actions"><button class="btn sm" data-act="viewMember" data-id="${m.id}">${icon('eye')} View</button><button class="btn sm primary" data-act="renew" data-id="${m.id}">Renew</button></td></tr>`;
    }).join(''),
  };
}
function vMembers(params) {
  if (params.get('status')) state.members.status = params.get('status');
  const f = state.members, r = memberRows();
  return `${ph('Members', 'Member profiles, plans, expiry dates and balances.', `<button class="btn" data-act="exportMembers">${icon('download')} Export</button><button class="btn primary" data-act="addMember">${icon('plus')} Add member</button>`)}
  <section class="card table-card">
    <div class="toolbar">
      <label class="search">${icon('search')}<input id="mSearch" type="search" placeholder="Search name, ID or phone" value="${esc(f.q)}" aria-label="Search members"></label>
      <select id="mStatus" aria-label="Status">${opts([['all', 'All statuses'], ['active', 'Active'], ['unpaid', 'Unpaid'], ['expiring', 'Expiring in 7 days'], ['expired', 'Expired'], ['balance', 'With balance'], ['none', 'No plan']], f.status)}</select>
      <select id="mPlan" aria-label="Plan">${opts([['all', 'All plans'], ...db.plans.map(p => [p.id, p.name])], f.plan)}</select>
    </div>
    <div class="table-wrap"><table><thead><tr><th>Member</th><th>ID</th><th>Plan</th><th>Expiry</th><th>Balance</th><th>Status</th><th class="actions">Actions</th></tr></thead><tbody id="mRows">${r.rows}</tbody></table></div>
    <div class="table-foot"><span id="mCount">${r.n} of ${db.members.length} members</span><span>Sorted by expiry date</span></div>
  </section>`;
}
function bindMembers() {
  const upd = () => { const r = memberRows(); $('#mRows').innerHTML = r.rows; $('#mCount').textContent = `${r.n} of ${db.members.length} members`; };
  $('#mSearch').oninput = e => { state.members.q = e.target.value; upd(); };
  $('#mStatus').onchange = e => { state.members.status = e.target.value; history.replaceState(null, '', '#/members'); upd(); };
  $('#mPlan').onchange = e => { state.members.plan = e.target.value; upd(); };
}

function filteredPayments() {
  const { q, type, method, month } = state.payments, t = q.trim().toLowerCase();
  return db.payments.filter(p => (!t || `${p.payer} ${p.receipt} ${p.item}`.toLowerCase().includes(t)) && (type === 'all' || p.type === type) && (method === 'all' || p.method === method) && (!month || p.at.startsWith(month))).reverse();
}
function paymentRows() {
  const list = filteredPayments(), shown = list.slice(0, 250);
  const total = list.reduce((a, p) => a + p.amount, 0);
  return {
    foot: `Showing ${shown.length} of ${list.length} payments · Total ${peso(total)}`,
    rows: shown.length ? shown.map(p => `<tr><td>${fDateTime(p.at)}</td><td>${esc(p.payer)}</td><td>${esc(p.type)}</td><td class="muted">${esc(p.item)}</td><td>${esc(p.method)}</td><td class="mono">${p.receipt}</td><td class="money">${peso(p.amount)}</td><td class="actions"><button class="btn sm" data-act="receipt" data-id="${p.id}">${icon('receipt')} Receipt</button></td></tr>`).join('') : `<tr><td colspan="8" class="empty">No payments match these filters.</td></tr>`,
  };
}
function vPayments() {
  const f = state.payments, r = paymentRows();
  return `${ph('Payments', 'Record payments and print receipts.', `<button class="btn" data-act="exportPayments">${icon('download')} Export</button><button class="btn primary" data-act="recordPayment">${icon('plus')} Record payment</button>`)}
  <section class="card table-card">
    <div class="toolbar">
      <label class="search">${icon('search')}<input id="pSearch" type="search" placeholder="Search payer, receipt or item" value="${esc(f.q)}" aria-label="Search payments"></label>
      <select id="pType" aria-label="Type">${opts([['all', 'All types'], ...['Membership', 'Walk-in', 'Product', 'Locker', 'Balance', 'Other'].map(x => [x, x])], f.type)}</select>
      <select id="pMethod" aria-label="Method">${opts([['all', 'All methods'], ...METHODS.map(x => [x, x])], f.method)}</select>
      <input id="pMonth" type="month" value="${f.month}" aria-label="Month">
    </div>
    <div class="table-wrap"><table><thead><tr><th>Date</th><th>Payer</th><th>Type</th><th>Item</th><th>Method</th><th>Receipt no.</th><th>Amount</th><th class="actions">Actions</th></tr></thead><tbody id="pRows">${r.rows}</tbody></table></div>
    <div class="table-foot"><span id="pFoot">${r.foot}</span></div>
  </section>`;
}
function bindPayments() {
  const upd = () => { const r = paymentRows(); $('#pRows').innerHTML = r.rows; $('#pFoot').textContent = r.foot; };
  $('#pSearch').oninput = e => { state.payments.q = e.target.value; upd(); };
  $('#pType').onchange = e => { state.payments.type = e.target.value; upd(); };
  $('#pMethod').onchange = e => { state.payments.method = e.target.value; upd(); };
  $('#pMonth').onchange = e => { state.payments.month = e.target.value; upd(); };
}

function vPlans() {
  return `${ph('Membership plans', 'The memberships and passes your gym offers.', `<button class="btn primary" data-act="addPlan">${icon('plus')} Add plan</button>`)}
  <section class="card table-card"><div class="table-wrap"><table><thead><tr><th>Name</th><th>Duration</th><th>Price</th><th>Description</th><th>Active members</th><th class="actions">Actions</th></tr></thead><tbody>
  ${db.plans.map(p => `<tr><td><strong>${esc(p.name)}</strong></td><td>${p.days} day${p.days > 1 ? 's' : ''}</td><td class="money">${peso(p.price)}</td><td class="muted">${esc(p.desc)}</td><td>${db.members.filter(m => m.planId === p.id && isActive(m)).length}</td>
  <td class="actions"><button class="btn sm" data-act="editPlan" data-id="${p.id}">${icon('edit')} Edit</button><button class="btn sm danger" data-act="removePlan" data-id="${p.id}">${icon('trash')} Remove</button></td></tr>`).join('') || '<tr><td colspan="6" class="empty">No plans yet. Add your first plan.</td></tr>'}
  </tbody></table></div></section>`;
}

function lockerTiles() {
  const { q, status } = state.lockers, t = q.trim().toLowerCase(), T = today();
  const list = db.lockers.filter(L => { const st = lStatus(L), m = memberById(L.memberId); return (status === 'all' || st === status) && (!t || `${L.code} ${m?.name || ''}`.toLowerCase().includes(t)); });
  if (!list.length) return '<p class="empty">No lockers match.</p>';
  return list.map(L => {
    const st = lStatus(L), m = memberById(L.memberId);
    const left = L.expiry ? diffDays(L.expiry, T) : 0;
    const meta = st === 'open' ? `Available · ${peso(L.fee)}/mo` : st === 'active' ? `${icon('clock').replace('class="i"', 'class="i" style="width:12px;height:12px;vertical-align:-2px"')} ${left} day${left === 1 ? '' : 's'} left` : `Expired ${-left} day${left === -1 ? '' : 's'} ago`;
    return `<button class="locker ${st}" data-act="locker" data-id="${L.id}"><span class="dot"></span><span class="code">${L.code}</span><span class="meta">Locker</span><span class="owner">${m ? esc(m.name) : 'Available'}</span><span class="meta">${meta}</span>${badge(st)}</button>`;
  }).join('');
}
function vLockers() {
  const c = lockerStats(), f = state.lockers;
  return `${ph('Lockers', 'Assign locker rentals and track the time left on each.', `<button class="btn" data-act="addLocker">${icon('plus')} Add locker</button><button class="btn primary" data-act="assignLocker">${icon('locker')} Assign locker</button>`)}
  <div class="stats">${stat('Total lockers', c.total, 'In the facility', 'locker')}${stat('Active rentals', c.active, 'Paid and in use', 'check', 'good')}${stat('Available', c.open, 'Ready to rent', 'plus')}${stat('Expired rentals', c.expired, 'Collect or release', 'alert', 'bad')}</div>
  <section class="card"><div class="card-h"><div><h3>Locker map</h3><p>Click a locker to assign, renew or release it.</p></div><div class="legend"><span>Available</span><span class="l-active">Active</span><span class="l-expired">Expired</span></div></div>
    <div class="toolbar" style="padding:0 0 14px;border:0"><label class="search">${icon('search')}<input id="lSearch" type="search" placeholder="Search locker or member" value="${esc(f.q)}" aria-label="Search lockers"></label><select id="lStatus" aria-label="Locker status">${opts([['all', 'All lockers'], ['open', 'Available'], ['active', 'Active'], ['expired', 'Expired']], f.status)}</select></div>
    <div class="locker-grid" id="lGrid">${lockerTiles()}</div>
  </section>`;
}
function bindLockers() {
  $('#lSearch').oninput = e => { state.lockers.q = e.target.value; $('#lGrid').innerHTML = lockerTiles(); };
  $('#lStatus').onchange = e => { state.lockers.status = e.target.value; $('#lGrid').innerHTML = lockerTiles(); };
}

function closeoutData(day) {
  const pays = db.payments.filter(p => p.at.startsWith(day));
  const byMethod = METHODS.map(m => [m, pays.filter(p => p.method === m).reduce((a, p) => a + p.amount, 0)]);
  const types = [...new Set(pays.map(p => p.type))];
  const byType = types.map(t => [t, pays.filter(p => p.type === t).reduce((a, p) => a + p.amount, 0)]).sort((a, b) => b[1] - a[1]);
  return { pays, total: pays.reduce((a, p) => a + p.amount, 0), byMethod, byType };
}
function vReports() {
  const s = stats(), rev = revenueByMonth(12), all = db.payments.reduce((a, p) => a + p.amount, 0);
  const yr = today().slice(0, 4), yearRev = db.payments.filter(p => p.at.startsWith(yr)).reduce((a, p) => a + p.amount, 0);
  const c = closeoutData(state.closeout);
  const mTypes = [...new Set(s.monthPays.map(p => p.type))].map(t => [t, s.monthPays.filter(p => p.type === t).reduce((a, p) => a + p.amount, 0)]).sort((a, b) => b[1] - a[1]);
  return `${ph('Reports', 'How the gym is performing, plus data exports.', `<button class="btn primary" data-act="printSummary">${icon('printer')} Print summary</button>`)}
  <div class="stats">${stat('Total revenue', peso(all), 'All recorded payments', 'coins', 'accent')}${stat(`Revenue ${yr}`, peso(yearRev), 'This calendar year', 'chart')}${stat('This month', peso(s.monthRev), `${s.monthPays.length} payments`, 'receipt')}${stat('Active members', s.active, `of ${s.total} registered`, 'users')}</div>
  <section class="card" style="margin-bottom:16px"><div class="card-h"><div><h3>Daily cashier closeout</h3><p>Count the drawer and e-wallets against this.</p></div><input type="date" id="coDate" value="${state.closeout}" max="${today()}" aria-label="Closeout date"></div>
    <div class="stats" style="margin:0">${stat('Total collected', peso(c.total), fDate(state.closeout), 'coins', 'accent')}${stat('Transactions', c.pays.length, 'Payments recorded', 'receipt')}${c.byMethod.map(([m, v]) => stat(m, peso(v), m === 'Cash' ? 'Should be in the drawer' : 'Check the account', m === 'Cash' ? 'wallet' : 'card')).join('')}</div>
  </section>
  <div class="grid-2-1">
    <section class="card"><div class="card-h"><div><h3>Monthly revenue</h3><p>Last 12 months</p></div></div>${barChart(rev)}</section>
    <section class="card"><div class="card-h"><div><h3>This month by type</h3><p>${monthLabel(today().slice(0, 7))}</p></div></div>${hbars(mTypes, s.monthRev)}</section>
  </div>
  <section class="card"><div class="card-h"><div><h3>Exports</h3><p>Open these in Excel or Google Sheets, or keep a backup.</p></div></div>
    <div class="ph-actions"><button class="btn" data-act="exportMembers">${icon('download')} Members (CSV)</button><button class="btn" data-act="exportPayments">${icon('download')} Payments (CSV)</button><button class="btn" data-act="exportBackup">${icon('download')} Full backup (JSON)</button></div>
  </section>`;
}
function bindReports() { $('#coDate').onchange = e => { state.closeout = e.target.value || today(); render(); }; }

function vPayroll() {
  const per = state.payroll.period;
  const rows = db.payroll.filter(p => p.period === per);
  const net = rows.reduce((a, p) => a + payNet(p), 0), paid = rows.filter(p => p.status === 'Paid').length;
  return `${ph('Payroll', 'Manage staff, compute pay and print the payroll register.', `<input type="month" id="prPeriod" value="${per}" aria-label="Payroll month"><button class="btn" data-act="printPayroll">${icon('printer')} Print register</button><button class="btn" data-act="addEmployee">${icon('userplus')} Add employee</button><button class="btn primary" data-act="genPayroll">${icon('plus')} Generate payroll</button>`)}
  <div class="stats">${stat('Employees', db.employees.length, 'On the roster', 'users')}${stat('Payroll entries', rows.length, monthLabel(per), 'receipt')}${stat('Net payroll', peso(net), 'Take-home total', 'wallet', 'accent')}${stat('Paid entries', `${paid}/${rows.length}`, rows.length - paid ? `${rows.length - paid} still to release` : 'All released', 'check', 'good')}</div>
  <section class="card table-card" style="margin-bottom:16px"><div class="toolbar"><strong>${monthLabel(per)} payroll register</strong><span class="spacer"></span><span class="hint">Monthly rate · deductions include SSS, PhilHealth, Pag-IBIG and absences</span></div>
    <div class="table-wrap"><table><thead><tr><th>Employee</th><th>Role</th><th>Basic</th><th>OT / bonus</th><th>Deductions</th><th>Net pay</th><th>Status</th><th class="actions">Actions</th></tr></thead><tbody>
    ${rows.map(p => { const e = empById(p.empId); if (!e) return ''; return `<tr><td>${who(e.name, e.code)}</td><td>${esc(e.role)}</td><td>${peso(p.basic)}</td><td>${peso(p.extra)}</td><td>${peso(payDed(p))}</td><td class="money">${peso(payNet(p))}</td><td>${badge(p.status.toLowerCase())}</td>
    <td class="actions"><button class="btn sm" data-act="editPay" data-id="${p.id}">${icon('edit')} Edit</button>${p.status === 'Draft' ? `<button class="btn sm primary" data-act="markPaid" data-id="${p.id}">Mark paid</button>` : `<button class="btn sm" data-act="payslip" data-id="${p.id}">${icon('printer')} Payslip</button>`}</td></tr>`; }).join('') || `<tr><td colspan="8" class="empty">No payroll for ${monthLabel(per)} yet. Click “Generate payroll” to create drafts for every employee.</td></tr>`}
    </tbody></table></div></section>
  <section class="card table-card"><div class="toolbar"><strong>Employees</strong></div><div class="table-wrap"><table><thead><tr><th>Employee</th><th>Role</th><th>Monthly rate</th><th class="actions">Actions</th></tr></thead><tbody>
    ${db.employees.map(e => `<tr><td>${who(e.name, e.code)}</td><td>${esc(e.role)}</td><td>${peso(e.rate)}</td><td class="actions"><button class="btn sm" data-act="editEmployee" data-id="${e.id}">${icon('edit')} Edit</button><button class="btn sm danger" data-act="removeEmployee" data-id="${e.id}">${icon('trash')}</button></td></tr>`).join('') || '<tr><td colspan="4" class="empty">No employees yet.</td></tr>'}
  </tbody></table></div></section>`;
}
function bindPayroll() { $('#prPeriod').onchange = e => { state.payroll.period = e.target.value || today().slice(0, 7); render(); }; }

/* Assistant: answers are computed from the data in this browser. */
function answer(q) {
  const t = q.toLowerCase().trim(), s = stats(), T = today();
  const list = (arr, f, link = '#/members') => arr.length ? `<ul>${arr.slice(0, 8).map(f).join('')}</ul>${arr.length > 8 ? `<p class="muted">…and ${arr.length - 8} more. <a href="${link}">See the full list</a></p>` : ''}` : '';
  const sumOf = arr => arr.reduce((a, p) => a + p.amount, 0);
  const exact = db.members.filter(m => t.includes(m.name.toLowerCase()) || t.includes(m.code.toLowerCase()));
  const lookup = exact.length ? exact : db.members.filter(m => /find|who is|sino|hanap|lookup|search|check/.test(t) && m.name.toLowerCase().split(' ').some(w => w.length > 3 && t.split(/\W+/).includes(w)));
  if (lookup.length) {
    return lookup.slice(0, 3).map(m => { const L = lockerOf(m.id); const last = db.payments.filter(p => p.memberId === m.id).slice(-1)[0];
      return `<p><strong>${esc(m.name)}</strong> (${m.code}) · ${badge(mStatus(m))}</p><ul><li>Plan: ${esc(planById(m.planId)?.name || 'None')}, expires ${fDate(m.expiry)}</li><li>Balance: ${peso(m.balance)}</li><li>Locker: ${L ? L.code + ' until ' + fDate(L.expiry) : 'none'}</li><li>Last payment: ${last ? peso(last.amount) + ' on ' + fDate(last.at) : 'none recorded'}</li><li>Phone: ${esc(m.phone || '—')}</li></ul>`; }).join('');
  }
  if (/expired|paso na/.test(t)) return `<p><strong>${s.expired.length}</strong> memberships have expired.</p>${list([...s.expired].sort((a, b) => b.expiry.localeCompare(a.expiry)), m => `<li>${esc(m.name)}: expired ${fDate(m.expiry)} (${esc(planById(m.planId)?.name)})</li>`, '#/members?status=expired')}`;
  if (/expir|renew|mag-?e?expire/.test(t)) return `<p><strong>${s.expiring.length}</strong> memberships expire in the next 7 days.</p>${list([...s.expiring].sort((a, b) => a.expiry.localeCompare(b.expiry)), m => `<li>${esc(m.name)}: ${fDate(m.expiry)} · ${esc(m.phone)}</li>`, '#/members?status=expiring')}`;
  if (/balance|unpaid|utang|owe|collect from|bayad/.test(t)) return `<p>${s.withBal.length} members owe a total of <strong>${peso(s.outstanding)}</strong>.</p>${list([...s.withBal].sort((a, b) => b.balance - a.balance), m => `<li>${esc(m.name)}: ${peso(m.balance)}</li>`, '#/members?status=balance')}`;
  if (/walk/.test(t)) { const w = s.todayPays.filter(p => p.type === 'Walk-in'), wm = s.monthPays.filter(p => p.type === 'Walk-in'); return `<p>Walk-ins today: <strong>${w.length}</strong> (${peso(sumOf(w))}). This month: <strong>${wm.length}</strong> (${peso(sumOf(wm))}).</p>`; }
  if (/revenue|kita|income|sales|earn|collect|benta/.test(t)) {
    if (/today|ngayon/.test(t)) { const c = closeoutData(T); return `<p>Collected today: <strong>${peso(c.total)}</strong> from ${c.pays.length} payments.</p><ul>${c.byMethod.filter(x => x[1]).map(([m, v]) => `<li>${m}: ${peso(v)}</li>`).join('')}</ul>`; }
    const rev = revenueByMonth(13);
    if (/last month|nakaraang/.test(t)) { const lm = rev[11]; return `<p>Revenue for ${monthLabel(lm.k)}: <strong>${peso(lm.total)}</strong>.</p>`; }
    if (/year|taon/.test(t)) { const y = T.slice(0, 4); return `<p>Revenue for ${y} so far: <strong>${peso(sumOf(db.payments.filter(p => p.at.startsWith(y))))}</strong>.</p>`; }
    const cur = rev[12], prev = rev[11], dayN = parseD(T).getDate();
    return `<p>Revenue this month (${monthLabel(cur.k)}): <strong>${peso(cur.total)}</strong> from ${s.monthPays.length} payments, ${dayN} days in.</p><p class="muted">Last month's full total was ${peso(prev.total)}.</p>`;
  }
  if (/new|bago/.test(t)) { const n = db.members.filter(m => m.joined.startsWith(T.slice(0, 7))); return `<p><strong>${n.length}</strong> new members joined this month.</p>${list(n, m => `<li>${esc(m.name)}: joined ${fDate(m.joined)}</li>`)}`; }
  if (/active|how many member|ilan/.test(t)) return `<p>There are <strong>${s.active}</strong> active members out of ${s.total} registered.</p><ul>${db.plans.map(p => `<li>${esc(p.name)}: ${db.members.filter(m => m.planId === p.id && isActive(m)).length}</li>`).join('')}</ul>`;
  if (/locker/.test(t)) { const c = lockerStats(); const exp = db.lockers.filter(L => lStatus(L) === 'expired'); return `<p>${c.total} lockers: <strong>${c.active}</strong> active, <strong>${c.open}</strong> available, <strong>${c.expired}</strong> overdue.</p>${list(exp, L => `<li>${L.code}: ${esc(memberById(L.memberId)?.name)}, expired ${fDate(L.expiry)}</li>`, '#/lockers')}`; }
  if (/payroll|salary|sahod|staff|employee/.test(t)) { const per = T.slice(0, 7), rows = db.payroll.filter(p => p.period === per); return `<p>${monthLabel(per)} payroll: <strong>${peso(rows.reduce((a, p) => a + payNet(p), 0))}</strong> net for ${rows.length} employees. ${rows.filter(p => p.status === 'Draft').length} entries still in draft.</p>`; }
  if (/plan|popular|sikat/.test(t)) { const r = db.plans.map(p => [p, db.members.filter(m => m.planId === p.id && isActive(m)).length]).sort((a, b) => b[1] - a[1]); return `<p>Most popular plan right now: <strong>${esc(r[0][0].name)}</strong> with ${r[0][1]} active members.</p><ul>${r.map(([p, n]) => `<li>${esc(p.name)}: ${n}</li>`).join('')}</ul>`; }
  if (/activity|recent|latest|happen/.test(t)) return `<p>Latest activity:</p><ul>${db.logs.slice(0, 6).map(l => `<li>${fDateTime(l.at)}: ${esc(l.text)}</li>`).join('')}</ul>`;
  return `<p>I can answer questions about this gym's data. Try:</p><ul><li>How many active members are there?</li><li>Who is expiring this week?</li><li>Revenue today / this month / last month</li><li>Who has an unpaid balance?</li><li>Locker status</li><li>Type a member's name to look them up</li></ul>`;
}
const CHIPS = ['How many active members are there?', 'Who is expiring this week?', 'What is the revenue this month?', 'How much did we collect today?', 'Who has an unpaid balance?', 'Show locker status', 'Which plan is most popular?', 'Show recent activity'];
function vAssistant() {
  return `${ph('Assistant', 'Ask about members, revenue, lockers or payroll in plain words (English or Taglish).')}
  <div class="grid-2-1">
    <section class="card"><div class="card-h"><h3>Ask the gym assistant</h3></div>
      <form class="ask-row" id="askForm"><input id="askInput" placeholder="e.g. Who is expiring this week?" autocomplete="off" aria-label="Question"><button class="btn primary" type="submit">${icon('send')} Ask</button></form>
      <div class="chat" id="chat">${state.chat.map(c => `<div class="msg q">${esc(c.q)}</div><div class="msg a">${c.a}</div>`).join('') || '<div class="msg a"><p>Ask me anything about your gym. I read the members, payments, lockers and payroll saved here and answer with real numbers.</p></div>'}</div>
    </section>
    <section class="card"><div class="card-h"><h3>Try asking</h3></div><div class="chips">${CHIPS.map(c => `<button class="chip" data-act="ask" data-q="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <p class="hint" style="margin-top:16px">Answers are calculated from the records in this system, so the numbers always match the reports. It works offline. A cloud AI model can be connected later for open-ended questions.</p>
    </section>
  </div>`;
}
function ask(q) { if (!q.trim()) return; state.chat.unshift({ q, a: answer(q) }); state.chat.length = Math.min(state.chat.length, 20); render(); $('#askInput')?.focus(); }
function bindAssistant() { $('#askForm').onsubmit = e => { e.preventDefault(); ask($('#askInput').value); }; }

function vActivity() {
  return `${ph('Activity log', 'Every change made in the system, newest first.', `<button class="btn danger" data-act="clearLogs">${icon('trash')} Clear log</button>`)}
  <section class="card table-card"><div class="toolbar"><label class="search">${icon('search')}<input id="aSearch" type="search" placeholder="Search activity" aria-label="Search activity"></label></div><div id="aList">${logList('')}</div></section>`;
}
const logList = q => { const t = q.toLowerCase(); const l = db.logs.filter(x => x.text.toLowerCase().includes(t)).slice(0, 200); return l.map(x => `<div class="log-item"><time>${fDateTime(x.at)}</time><span>${esc(x.text)}</span></div>`).join('') || '<p class="empty">Nothing logged.</p>'; };
function bindActivity() { $('#aSearch').oninput = e => { $('#aList').innerHTML = logList(e.target.value); }; }

function vSettings() {
  const st = db.settings;
  return `${ph('Settings', 'Branding, fees and your data.')}
  <div class="grid-2">
    <section class="card"><div class="card-h"><h3>Gym details</h3></div>
      <form id="setForm" class="form-grid">
        <label class="field full"><span>Gym name</span><input name="gymName" value="${esc(st.gymName)}" required></label>
        <label class="field full"><span>Address (shown on receipts)</span><input name="address" value="${esc(st.address || '')}"></label>
        <label class="field"><span>Locker fee per month (₱)</span><input name="lockerFee" type="number" min="0" step="1" value="${st.lockerFee}"></label>
        <div class="field"><span>Accent color</span><div class="swatches">${Object.entries(ACCENTS).map(([k, c]) => `<button type="button" class="swatch${st.accent === k ? ' on' : ''}" style="background:${c}" data-act="accent" data-id="${k}" aria-label="${k}"></button>`).join('')}</div></div>
        <div class="full"><button class="btn primary" type="submit">Save changes</button></div>
      </form>
    </section>
    <section class="card"><div class="card-h"><div><h3>Your data</h3><p>Everything is saved in this browser on this device.</p></div></div>
      <div class="ph-actions" style="margin-bottom:14px"><button class="btn" data-act="exportBackup">${icon('download')} Download backup</button><label class="btn">${icon('upload')} Restore backup<input type="file" id="importFile" accept="application/json" hidden></label></div>
      <div class="ph-actions"><button class="btn" data-act="resetDemo">${icon('refresh')} Reload demo data</button><button class="btn danger" data-act="startEmpty">${icon('trash')} Start with empty data</button></div>
      <p class="note" style="margin-top:16px">This is the demo build. For a real gym, the same screens run on an online database so the front desk, owner and phone all see the same records, with staff logins.</p>
    </section>
  </div>`;
}
function bindSettings() {
  $('#setForm').onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (!d.gymName.trim()) return toast('Gym name is required');
    Object.assign(db.settings, { gymName: d.gymName.trim(), address: d.address.trim(), lockerFee: num(d.lockerFee) });
    log('Updated gym settings'); save(); render(); toast('Settings saved');
  };
  $('#importFile').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    try { const data = JSON.parse(await file.text()); if (!data.members || !data.payments) throw 0; db = data; log('Restored data from backup'); save(); render(); toast('Backup restored'); }
    catch { toast('That file is not a valid backup'); }
  };
}

/* ---------- Actions ---------- */
const A = {
  go: (_, el) => { location.hash = el.dataset.href; },
  addMember() {
    const f = modal({
      title: 'Add member', submit: 'Add member',
      body: `<div class="form-grid">
        <label class="field full"><span>Full name</span><input name="name" autofocus></label>
        <label class="field"><span>Mobile number</span><input name="phone" inputmode="tel" placeholder="09xx xxx xxxx"></label>
        <label class="field"><span>Email (optional)</span><input name="email" type="email"></label>
        <label class="field"><span>Plan</span><select name="planId">${planOpts('p3', true)}</select></label>
        <label class="field"><span>Start date</span><input name="start" type="date" value="${today()}"></label>
        <label class="check full"><input type="checkbox" name="pay" checked> Record payment now</label>
        <label class="field"><span>Amount paid (₱)</span><input name="amount" type="number" min="0" step="1"></label>
        <label class="field"><span>Method</span><select name="method">${methodOpts()}</select></label>
        <label class="field full"><span>Notes</span><textarea name="notes" placeholder="Goals, injuries, emergency contact…"></textarea></label>
        <p class="hint full" id="newExp"></p></div>`,
      onOpen(f) {
        const upd = () => { const p = planById(f.planId.value); if (p && !f.amount.dataset.touched) f.amount.value = p.price; $('#newExp').textContent = p ? `Membership runs until ${fDate(addDays(f.start.value || today(), p.days))}. Anything unpaid is added to the balance.` : 'No plan: the profile is saved without a membership.'; };
        f.amount.oninput = () => { f.amount.dataset.touched = 1; };
        f.planId.onchange = () => { delete f.amount.dataset.touched; upd(); }; f.start.onchange = upd; upd();
      },
      onSubmit(d) {
        if (!d.name.trim()) { toast('Enter the member’s name'); return false; }
        const plan = planById(d.planId);
        const n = db.members.reduce((mx, m) => Math.max(mx, parseInt(m.code.slice(2)) || 0), 0) + 1;
        const m = { id: uid(), code: 'M-' + pad(n, 4), name: d.name.trim(), phone: d.phone.trim(), email: d.email.trim(), planId: null, joined: today(), expiry: null, balance: 0, notes: d.notes.trim() };
        db.members.push(m);
        log(`Added member ${m.name} (${m.code})`);
        if (plan) {
          const paid = d.pay ? num(d.amount) : 0;
          m.planId = plan.id; m.expiry = addDays(d.start || today(), plan.days); m.balance = Math.max(0, plan.price - paid);
          if (paid > 0) addPayment({ payer: m.name, memberId: m.id, type: 'Membership', item: plan.name, method: d.method, amount: paid });
        }
        toast(`${m.name} added`);
      },
    });
  },
  viewMember(id) {
    const m = memberById(id); if (!m) return;
    const pays = db.payments.filter(p => p.memberId === id).reverse(), L = lockerOf(id), T = today();
    const left = m.expiry ? diffDays(m.expiry, T) : null;
    modal({
      title: `${esc(m.name)} · ${m.code}`, wide: true, submit: '',
      left: `<button type="button" class="btn danger" data-act="deleteMember" data-id="${id}">${icon('trash')} Delete</button><button type="button" class="btn" data-act="editMember" data-id="${id}">${icon('edit')} Edit</button>${m.balance > 0 ? `<button type="button" class="btn" data-act="payBalance" data-id="${id}">Pay balance</button>` : ''}<button type="button" class="btn primary" data-act="renew" data-id="${id}">Renew</button>`,
      body: `<div class="kv">
        <div><small>Status</small>${badge(mStatus(m))}</div>
        <div><small>Plan</small><strong>${esc(planById(m.planId)?.name || 'None')}</strong></div>
        <div><small>Expiry</small><strong>${fDate(m.expiry)}</strong>${left !== null ? `<br><span class="hint">${left >= 0 ? left + ' days left' : -left + ' days ago'}</span>` : ''}</div>
        <div><small>Balance</small><strong>${peso(m.balance)}</strong></div>
        <div><small>Phone</small><strong>${esc(m.phone || '—')}</strong></div>
        <div><small>Locker</small><strong>${L ? `${L.code} · ${fDate(L.expiry)}` : 'None'}</strong></div>
        <div><small>Member since</small><strong>${fDate(m.joined)}</strong></div>
        <div><small>Total paid</small><strong>${peso(pays.reduce((a, p) => a + p.amount, 0))}</strong></div>
        <div><small>Email</small><strong>${esc(m.email || '—')}</strong></div>
      </div>
      ${m.notes ? `<p class="note">${esc(m.notes)}</p>` : ''}
      <div class="section-title">Payment history</div>
      <div class="table-wrap"><table><thead><tr><th>Date</th><th>Item</th><th>Method</th><th>Amount</th><th class="actions"></th></tr></thead><tbody>
      ${pays.slice(0, 30).map(p => `<tr><td>${fDateTime(p.at)}</td><td>${esc(p.item)}</td><td>${esc(p.method)}</td><td class="money">${peso(p.amount)}</td><td class="actions"><button type="button" class="btn sm" data-act="receipt" data-id="${p.id}">Receipt</button></td></tr>`).join('') || '<tr><td colspan="5" class="empty">No payments yet.</td></tr>'}
      </tbody></table></div>`,
    });
  },
  editMember(id) {
    const m = memberById(id);
    modal({
      title: `Edit ${esc(m.name)}`,
      body: `<div class="form-grid">
        <label class="field full"><span>Full name</span><input name="name" value="${esc(m.name)}"></label>
        <label class="field"><span>Mobile number</span><input name="phone" value="${esc(m.phone)}"></label>
        <label class="field"><span>Email</span><input name="email" type="email" value="${esc(m.email)}"></label>
        <label class="field"><span>Expiry date</span><input name="expiry" type="date" value="${m.expiry || ''}"${m.planId ? '' : ' disabled'}></label>
        <label class="field"><span>Balance (₱)</span><input name="balance" type="number" min="0" step="1" value="${m.balance}"></label>
        <label class="field full"><span>Notes</span><textarea name="notes">${esc(m.notes)}</textarea></label>
        <p class="hint full">Use Renew to change plans. Edit expiry or balance only to correct a mistake.</p></div>`,
      onSubmit(d) {
        if (!d.name.trim()) { toast('Name is required'); return false; }
        Object.assign(m, { name: d.name.trim(), phone: d.phone.trim(), email: d.email.trim(), notes: d.notes.trim(), balance: num(d.balance) });
        if (m.planId && d.expiry) m.expiry = d.expiry;
        log(`Edited member ${m.name} (${m.code})`); toast('Member updated');
      },
    });
  },
  deleteMember(id) {
    const m = memberById(id);
    if (!confirm(`Delete ${m.name}? Their payment records stay in Payments.`)) return;
    db.members = db.members.filter(x => x.id !== id);
    db.lockers.forEach(L => { if (L.memberId === id) { L.memberId = null; L.expiry = null; } });
    log(`Deleted member ${m.name} (${m.code})`); closeModal(); save(); render(); toast('Member deleted');
  },
  renew(id) {
    const m = memberById(id);
    modal({
      title: `Renew ${esc(m.name)}`, submit: 'Renew membership',
      body: `<div class="form-grid">
        <label class="field full"><span>Plan</span><select name="planId">${planOpts(m.planId || 'p3')}</select></label>
        <label class="field"><span>Amount paid (₱)</span><input name="amount" type="number" min="0" step="1"></label>
        <label class="field"><span>Method</span><select name="method">${methodOpts()}</select></label>
        <p class="note full" id="renewInfo"></p></div>`,
      onOpen(f) {
        const upd = () => { const p = planById(f.planId.value), T = today(); const base = m.expiry && m.expiry >= T ? m.expiry : T; if (!f.amount.dataset.touched) f.amount.value = p.price; const owe = Math.max(0, m.balance + p.price - num(f.amount.value)); $('#renewInfo').innerHTML = `New expiry: <strong>${fDate(addDays(base, p.days))}</strong>${m.expiry && m.expiry >= T ? ' (added on top of the current expiry)' : ''}. Balance after: <strong>${peso(owe)}</strong>.`; };
        f.planId.onchange = () => { delete f.amount.dataset.touched; upd(); }; f.amount.oninput = () => { f.amount.dataset.touched = 1; upd(); }; upd();
      },
      onSubmit(d) { const pay = renewMember(m, planById(d.planId), num(d.amount), d.method); toast(`Renewed until ${fDate(m.expiry)}`); if (pay) setTimeout(() => offerReceipt(pay), 300); },
    });
  },
  payBalance(id) {
    const m = memberById(id);
    modal({
      title: `Pay balance · ${esc(m.name)}`, submit: 'Record payment',
      body: `<div class="form-grid"><p class="full">Current balance: <strong>${peso(m.balance)}</strong></p>
        <label class="field"><span>Amount (₱)</span><input name="amount" type="number" min="1" step="1" value="${m.balance}"></label>
        <label class="field"><span>Method</span><select name="method">${methodOpts()}</select></label></div>`,
      onSubmit(d) {
        const amt = Math.min(num(d.amount), m.balance); if (!amt) { toast('Enter an amount'); return false; }
        m.balance -= amt; const pay = addPayment({ payer: m.name, memberId: m.id, type: 'Balance', item: 'Balance payment', method: d.method, amount: amt });
        toast('Payment recorded'); setTimeout(() => offerReceipt(pay), 300);
      },
    });
  },
  recordPayment() {
    const daily = db.plans.find(p => p.days === 1);
    modal({
      title: 'Record payment', submit: 'Record payment',
      body: `<div class="form-grid">
        <label class="field full"><span>Payment type</span><select name="type">${opts([['Walk-in', 'Walk-in (day pass)'], ['Membership', 'Membership / renewal'], ['Balance', 'Balance payment'], ['Product', 'Product sale'], ['Other', 'Other']], 'Walk-in')}</select></label>
        <label class="field full" data-for="Walk-in"><span>Guest name (optional)</span><input name="guest" placeholder="Walk-in guest"></label>
        <label class="field full" data-for="Membership Balance"><span>Member</span><select name="memberId">${memberOpts('')}</select></label>
        <label class="field full" data-for="Membership"><span>Plan</span><select name="planId">${planOpts('p3')}</select></label>
        <label class="field full" data-for="Product"><span>Item</span><input name="product" list="prodList" placeholder="e.g. Bottled Water"><datalist id="prodList">${PRODUCTS.map(([n, p]) => `<option value="${n}">${peso(p)}</option>`).join('')}</datalist></label>
        <label class="field full" data-for="Other"><span>Description</span><input name="desc" placeholder="e.g. Personal training session"></label>
        <label class="field"><span>Amount (₱)</span><input name="amount" type="number" min="0" step="1" value="${daily?.price || 100}"></label>
        <label class="field"><span>Method</span><select name="method">${methodOpts()}</select></label>
        <p class="hint full" id="payHint"></p></div>`,
      onOpen(f) {
        const sync = () => {
          const t = f.type.value;
          $$('[data-for]', f).forEach(el => { el.hidden = !el.dataset.for.split(' ').includes(t); });
          const m = memberById(f.memberId.value);
          if (t === 'Walk-in') f.amount.value = daily?.price || 100;
          if (t === 'Membership') f.amount.value = planById(f.planId.value).price;
          if (t === 'Balance') f.amount.value = m?.balance || 0;
          $('#payHint').textContent = t === 'Membership' ? 'Extends the member’s expiry. Anything unpaid goes to their balance.' : t === 'Balance' ? (m ? `Current balance: ${peso(m.balance)}` : 'Pick a member with a balance.') : t === 'Product' ? 'Pick an item to fill in its price, or type your own.' : 'Locker rentals are recorded from the Lockers page.';
        };
        f.type.onchange = sync; f.planId.onchange = sync;
        f.memberId.onchange = () => { if (f.type.value === 'Membership') { const m = memberById(f.memberId.value); if (m?.planId) f.planId.value = m.planId; } sync(); };
        f.product.oninput = () => { const p = PRODUCTS.find(x => x[0].toLowerCase() === f.product.value.toLowerCase()); if (p) f.amount.value = p[1]; };
        sync();
      },
      onSubmit(d) {
        const amt = num(d.amount), m = memberById(d.memberId);
        let pay;
        if (d.type === 'Membership') { if (!m) { toast('Pick a member'); return false; } pay = renewMember(m, planById(d.planId), amt, d.method); }
        else if (d.type === 'Balance') { if (!m) { toast('Pick a member'); return false; } const a = Math.min(amt, m.balance); if (!a) { toast('This member has no balance'); return false; } m.balance -= a; pay = addPayment({ payer: m.name, memberId: m.id, type: 'Balance', item: 'Balance payment', method: d.method, amount: a }); }
        else {
          if (!amt) { toast('Enter an amount'); return false; }
          const item = d.type === 'Walk-in' ? (daily?.name || 'Daily Pass') : d.type === 'Product' ? (d.product.trim() || 'Product') : (d.desc.trim() || 'Other');
          if (d.type === 'Other' && !d.desc.trim()) { toast('Add a description'); return false; }
          pay = addPayment({ payer: d.type === 'Walk-in' ? (d.guest.trim() || 'Walk-in guest') : 'Counter sale', memberId: null, type: d.type, item, method: d.method, amount: amt });
        }
        toast('Payment recorded'); if (pay) setTimeout(() => offerReceipt(pay), 300);
      },
    });
  },
  receipt(id) { const p = db.payments.find(x => x.id === id); if (p) printReceipt(p); },
  addPlan() { planForm(); },
  editPlan(id) { planForm(db.plans.find(p => p.id === id)); },
  removePlan(id) {
    const p = db.plans.find(x => x.id === id), n = db.members.filter(m => m.planId === id).length;
    if (n) return toast(`${n} members are on ${p.name}. Move them to another plan first.`);
    if (!confirm(`Remove the ${p.name} plan?`)) return;
    db.plans = db.plans.filter(x => x.id !== id); log(`Removed plan ${p.name}`); save(); render(); toast('Plan removed');
  },
  locker(id) { lockerModal(db.lockers.find(L => L.id === id)); },
  assignLocker() { const L = db.lockers.find(x => !x.memberId); if (!L) return toast('No available lockers. Add one first.'); lockerModal(L); },
  addLocker() {
    const n = db.lockers.reduce((mx, L) => Math.max(mx, parseInt(L.code.slice(2)) || 0), 0) + 1;
    const L = { id: uid(), code: 'L-' + pad(n, 3), memberId: null, expiry: null, fee: db.settings.lockerFee };
    db.lockers.push(L); log(`Added locker ${L.code}`); save(); render(); toast(`${L.code} added`);
  },
  exportMembers() {
    const rows = [['ID', 'Name', 'Phone', 'Email', 'Plan', 'Joined', 'Expiry', 'Status', 'Balance']].concat(db.members.map(m => [m.code, m.name, m.phone, m.email, planById(m.planId)?.name || '', m.joined, m.expiry || '', STATUS[mStatus(m)], m.balance]));
    download(`members-${today()}.csv`, csv(rows)); log('Exported members CSV');
  },
  exportPayments() {
    const rows = [['Date', 'Receipt', 'Payer', 'Type', 'Item', 'Method', 'Amount']].concat(db.payments.map(p => [p.at.replace('T', ' '), p.receipt, p.payer, p.type, p.item, p.method, p.amount]));
    download(`payments-${today()}.csv`, csv(rows)); log('Exported payments CSV');
  },
  exportBackup() { download(`gym-backup-${today()}.json`, JSON.stringify(db), 'application/json'); toast('Backup downloaded'); },
  printSummary() {
    const s = stats(), c = closeoutData(state.closeout), rev = revenueByMonth(6);
    printHTML(`<h2>${esc(db.settings.gymName)} · Summary</h2><p>Printed ${fDateTime(nowStamp())}</p>
      <h3>Cashier closeout · ${fDate(state.closeout)}</h3><table><tr><th>Method</th><th>Amount</th></tr>${c.byMethod.map(([m, v]) => `<tr><td>${m}</td><td>${peso(v)}</td></tr>`).join('')}<tr><th>Total (${c.pays.length} payments)</th><th>${peso(c.total)}</th></tr></table>
      <h3>Members</h3><table><tr><td>Active</td><td>${s.active}</td></tr><tr><td>Expiring in 7 days</td><td>${s.expiring.length}</td></tr><tr><td>Expired</td><td>${s.expired.length}</td></tr><tr><td>Outstanding balances</td><td>${peso(s.outstanding)}</td></tr></table>
      <h3>Revenue, last 6 months</h3><table>${rev.map(r => `<tr><td>${monthLabel(r.k)}</td><td>${peso(r.total)}</td></tr>`).join('')}</table>`);
  },
  addEmployee() { employeeForm(); },
  editEmployee(id) { employeeForm(empById(id)); },
  removeEmployee(id) {
    const e = empById(id); if (!confirm(`Remove ${e.name} from the roster? Past payroll stays on record.`)) return;
    db.employees = db.employees.filter(x => x.id !== id); db.payroll = db.payroll.filter(p => !(p.empId === id && p.status === 'Draft'));
    log(`Removed employee ${e.name}`); save(); render();
  },
  genPayroll() {
    const per = state.payroll.period; let n = 0;
    db.employees.forEach(e => { if (!db.payroll.some(p => p.empId === e.id && p.period === per)) { db.payroll.push({ id: uid(), empId: e.id, period: per, basic: e.rate, extra: 0, absences: 0, ...contrib(e.rate), other: 0, status: 'Draft' }); n++; } });
    log(`Generated ${n} payroll drafts for ${monthLabel(per)}`); save(); render(); toast(n ? `${n} drafts created` : 'Everyone already has an entry this month');
  },
  editPay(id) {
    const p = db.payroll.find(x => x.id === id), e = empById(p.empId);
    const fields = [['basic', 'Basic pay'], ['extra', 'Overtime / bonus'], ['absences', 'Absences / lates'], ['sss', 'SSS'], ['philhealth', 'PhilHealth'], ['pagibig', 'Pag-IBIG'], ['other', 'Other deductions (cash advance, etc.)']];
    modal({
      title: `${esc(e.name)} · ${monthLabel(p.period)}`,
      body: `<div class="form-grid">${fields.map(([k, l]) => `<label class="field"><span>${l} (₱)</span><input name="${k}" type="number" min="0" step="1" value="${p[k]}"></label>`).join('')}
        <label class="field"><span>Status</span><select name="status">${opts([['Draft', 'Draft'], ['Paid', 'Paid']], p.status)}</select></label>
        <p class="note full" id="netInfo"></p><p class="hint full">Contribution amounts are estimates. Check the current SSS, PhilHealth and Pag-IBIG tables before releasing pay.</p></div>`,
      onOpen(f) { const upd = () => { const x = {}; fields.forEach(([k]) => { x[k] = num(f[k].value); }); $('#netInfo').innerHTML = `Net pay: <strong>${peso(payNet(x))}</strong>`; }; f.oninput = upd; upd(); },
      onSubmit(d) { fields.forEach(([k]) => { p[k] = num(d[k]); }); p.status = d.status; log(`Updated payroll for ${e.name} (${monthLabel(p.period)})`); toast('Payroll updated'); },
    });
  },
  markPaid(id) { const p = db.payroll.find(x => x.id === id); p.status = 'Paid'; log(`Released pay to ${empById(p.empId).name} · ${peso(payNet(p))}`); save(); render(); toast('Marked as paid'); },
  payslip(id) {
    const p = db.payroll.find(x => x.id === id), e = empById(p.empId);
    printHTML(`<div class="receipt"><h2>${esc(db.settings.gymName)}</h2><p class="center">Payslip · ${monthLabel(p.period)}</p>
      <div class="row"><span>Employee</span><strong>${esc(e.name)} (${e.code})</strong></div><div class="row"><span>Role</span><span>${esc(e.role)}</span></div>
      <div class="row"><span>Basic pay</span><span>${peso(p.basic)}</span></div><div class="row"><span>Overtime / bonus</span><span>${peso(p.extra)}</span></div>
      <div class="row"><span>Absences / lates</span><span>−${peso(p.absences)}</span></div><div class="row"><span>SSS</span><span>−${peso(p.sss)}</span></div><div class="row"><span>PhilHealth</span><span>−${peso(p.philhealth)}</span></div><div class="row"><span>Pag-IBIG</span><span>−${peso(p.pagibig)}</span></div><div class="row"><span>Other</span><span>−${peso(p.other)}</span></div>
      <div class="row total"><span>Net pay</span><span>${peso(payNet(p))}</span></div><p style="margin-top:40px">Received by: ______________________</p></div>`);
  },
  printPayroll() {
    const per = state.payroll.period, rows = db.payroll.filter(p => p.period === per);
    printHTML(`<h2>${esc(db.settings.gymName)} · Payroll register</h2><p>${monthLabel(per)}</p><table><tr><th>Employee</th><th>Role</th><th>Basic</th><th>OT/bonus</th><th>Deductions</th><th>Net</th><th>Status</th><th>Signature</th></tr>
      ${rows.map(p => { const e = empById(p.empId); return e ? `<tr><td>${esc(e.name)}</td><td>${esc(e.role)}</td><td>${peso(p.basic)}</td><td>${peso(p.extra)}</td><td>${peso(payDed(p))}</td><td>${peso(payNet(p))}</td><td>${p.status}</td><td></td></tr>` : ''; }).join('')}
      <tr><th colspan="5">Total</th><th>${peso(rows.reduce((a, p) => a + payNet(p), 0))}</th><th colspan="2"></th></tr></table>`);
  },
  ask: (_, el) => ask(el.dataset.q),
  clearLogs() { if (confirm('Clear the whole activity log?')) { db.logs = [{ at: nowStamp(), text: 'Activity log cleared' }]; save(); render(); } },
  accent(k) { db.settings.accent = k; save(); applyTheme(); render(); },
  resetDemo() { if (confirm('Replace everything with fresh demo data?')) { db = seed(); save(); render(); toast('Demo data loaded'); } },
  startEmpty() {
    if (!confirm('Delete ALL members, payments, lockers and payroll in this browser? Download a backup first if you need it.')) return;
    const keep = db.settings, plans = db.plans;
    db = { v: 1, settings: { ...keep, rcSeq: 0 }, plans, members: [], payments: [], lockers: Array.from({ length: 20 }, (_, i) => ({ id: uid(), code: 'L-' + pad(i + 1, 3), memberId: null, expiry: null, fee: keep.lockerFee })), employees: [], payroll: [], logs: [{ at: nowStamp(), text: 'Started with empty data' }] };
    save(); render(); toast('All data cleared');
  },
};

function planForm(p) {
  modal({
    title: p ? `Edit ${esc(p.name)}` : 'Add plan', submit: p ? 'Save plan' : 'Add plan',
    body: `<div class="form-grid">
      <label class="field full"><span>Plan name</span><input name="name" value="${esc(p?.name || '')}" placeholder="e.g. Monthly Basic"></label>
      <label class="field"><span>Duration (days)</span><input name="days" type="number" min="1" step="1" value="${p?.days || 30}"></label>
      <label class="field"><span>Price (₱)</span><input name="price" type="number" min="0" step="1" value="${p?.price ?? ''}"></label>
      <label class="field full"><span>Description</span><input name="desc" value="${esc(p?.desc || '')}" placeholder="What's included"></label></div>`,
    onSubmit(d) {
      if (!d.name.trim() || !(parseInt(d.days) > 0)) { toast('Name and duration are required'); return false; }
      const data = { name: d.name.trim(), days: parseInt(d.days), price: num(d.price), desc: d.desc.trim() };
      if (p) { Object.assign(p, data); log(`Edited plan ${p.name}`); } else { db.plans.push({ id: uid(), ...data }); log(`Added plan ${data.name}`); }
      toast('Plan saved');
    },
  });
}
function employeeForm(e) {
  modal({
    title: e ? `Edit ${esc(e.name)}` : 'Add employee', submit: e ? 'Save' : 'Add employee',
    body: `<div class="form-grid">
      <label class="field full"><span>Full name</span><input name="name" value="${esc(e?.name || '')}"></label>
      <label class="field"><span>Role</span><input name="role" list="roles" value="${esc(e?.role || '')}"><datalist id="roles">${['Gym Manager', 'Fitness Coach', 'Front Desk', 'Maintenance', 'Cleaner'].map(r => `<option value="${r}">`).join('')}</datalist></label>
      <label class="field"><span>Monthly rate (₱)</span><input name="rate" type="number" min="0" step="1" value="${e?.rate ?? ''}"></label></div>`,
    onSubmit(d) {
      if (!d.name.trim()) { toast('Name is required'); return false; }
      const data = { name: d.name.trim(), role: d.role.trim() || 'Staff', rate: num(d.rate) };
      if (e) { Object.assign(e, data); log(`Edited employee ${e.name}`); }
      else { const n = db.employees.reduce((mx, x) => Math.max(mx, parseInt(x.code.slice(2)) || 0), 0) + 1; db.employees.push({ id: uid(), code: 'E-' + pad(n, 3), ...data }); log(`Added employee ${data.name}`); }
      toast('Employee saved');
    },
  });
}
function lockerModal(L) {
  const st = lStatus(L), m = memberById(L.memberId), T = today();
  if (st === 'open') {
    modal({
      title: `Assign locker ${L.code}`, submit: 'Assign locker',
      left: `<button type="button" class="btn danger" id="delLocker">${icon('trash')} Delete locker</button>`,
      body: `<div class="form-grid">
        <label class="field full"><span>Locker</span><select name="lockerId">${opts(db.lockers.filter(x => !x.memberId).map(x => [x.id, x.code]), L.id)}</select></label>
        <label class="field full"><span>Member</span><select name="memberId">${memberOpts('', x => !lockerOf(x.id))}</select></label>
        <label class="field"><span>Months</span><input name="months" type="number" min="1" max="12" value="1"></label>
        <label class="field"><span>Fee per month (₱)</span><input name="fee" type="number" min="0" step="1" value="${L.fee}"></label>
        <label class="field"><span>Method</span><select name="method">${methodOpts()}</select></label>
        <label class="check"><input type="checkbox" name="pay" checked> Record payment</label>
        <p class="note full" id="lInfo"></p></div>`,
      onOpen(f) {
        const upd = () => { const mo = Math.max(1, parseInt(f.months.value) || 1); $('#lInfo').innerHTML = `Rental until <strong>${fDate(addDays(T, 30 * mo))}</strong> · Total <strong>${peso(mo * num(f.fee.value))}</strong>`; };
        f.oninput = upd; upd();
        $('#delLocker').onclick = () => { const sel = db.lockers.find(x => x.id === f.lockerId.value); if (!confirm(`Delete locker ${sel.code}?`)) return; db.lockers = db.lockers.filter(x => x !== sel); log(`Deleted locker ${sel.code}`); closeModal(); save(); render(); };
      },
      onSubmit(d) {
        const mm = memberById(d.memberId), LL = db.lockers.find(x => x.id === d.lockerId);
        if (!mm) { toast('Pick a member'); return false; }
        const mo = Math.max(1, Math.min(12, parseInt(d.months) || 1));
        LL.memberId = mm.id; LL.fee = num(d.fee); LL.expiry = addDays(T, 30 * mo);
        log(`Assigned locker ${LL.code} to ${mm.name} until ${fDate(LL.expiry)}`);
        if (d.pay && LL.fee) addPayment({ payer: mm.name, memberId: mm.id, type: 'Locker', item: `Locker ${LL.code} (${mo} mo)`, method: d.method, amount: LL.fee * mo });
        toast(`${LL.code} assigned to ${mm.name}`);
      },
    });
  } else {
    const left = diffDays(L.expiry, T);
    modal({
      title: `Locker ${L.code}`, submit: 'Renew rental',
      left: `<button type="button" class="btn danger" id="relLocker">Release locker</button>`,
      body: `<div class="kv"><div><small>Renter</small><strong>${esc(m?.name || 'Unknown')}</strong></div><div><small>Paid until</small><strong>${fDate(L.expiry)}</strong></div><div><small>Status</small>${badge(st)}<br><span class="hint">${left >= 0 ? left + ' days left' : -left + ' days overdue'}</span></div></div>
        <div class="form-grid"><label class="field"><span>Add months</span><input name="months" type="number" min="1" max="12" value="1"></label>
        <label class="field"><span>Method</span><select name="method">${methodOpts()}</select></label>
        <p class="note full" id="lInfo"></p></div>`,
      onOpen(f) {
        const upd = () => { const mo = Math.max(1, parseInt(f.months.value) || 1), base = L.expiry >= T ? L.expiry : T; $('#lInfo').innerHTML = `New end date <strong>${fDate(addDays(base, 30 * mo))}</strong> · Charge <strong>${peso(mo * L.fee)}</strong>`; };
        f.oninput = upd; upd();
        $('#relLocker').onclick = () => { if (!confirm(`Release ${L.code} from ${m?.name}? Collect the key first.`)) return; log(`Released locker ${L.code} from ${m?.name}`); L.memberId = null; L.expiry = null; closeModal(); save(); render(); toast(`${L.code} is available`); };
      },
      onSubmit(d) {
        const mo = Math.max(1, Math.min(12, parseInt(d.months) || 1)), base = L.expiry >= T ? L.expiry : T;
        L.expiry = addDays(base, 30 * mo);
        if (L.fee) addPayment({ payer: m?.name || 'Locker renter', memberId: L.memberId, type: 'Locker', item: `Locker ${L.code} (${mo} mo)`, method: d.method, amount: L.fee * mo });
        log(`Renewed locker ${L.code} until ${fDate(L.expiry)}`); toast('Locker renewed');
      },
    });
  }
}
function offerReceipt(p) {
  modal({ title: 'Payment recorded', submit: '', left: `<button type="button" class="btn primary" data-act="receipt" data-id="${p.id}">${icon('printer')} Print receipt</button>`,
    body: `<div class="kv"><div><small>Receipt no.</small><strong class="mono">${p.receipt}</strong></div><div><small>Payer</small><strong>${esc(p.payer)}</strong></div><div><small>Amount</small><strong>${peso(p.amount)}</strong></div></div><p class="muted">${esc(p.item)} · ${esc(p.method)}</p>` });
}
function printReceipt(p) {
  const st = db.settings;
  printHTML(`<div class="receipt"><h2>${esc(st.gymName)}</h2>${st.address ? `<p class="center">${esc(st.address)}</p>` : ''}<p class="center"><strong>Payment receipt</strong></p>
    <div class="row"><span>Receipt no.</span><span>${p.receipt}</span></div><div class="row"><span>Date</span><span>${fDateTime(p.at)}</span></div><div class="row"><span>Received from</span><span>${esc(p.payer)}</span></div>
    <div class="row"><span>For</span><span>${esc(p.item)}</span></div><div class="row"><span>Method</span><span>${esc(p.method)}</span></div><div class="row total"><span>Amount</span><span>${peso(p.amount)}</span></div>
    <p class="center" style="margin-top:24px">Thank you! Keep training.</p></div>`);
}

/* ---------- Router & shell ---------- */
const VIEWS = {
  dashboard: [vDashboard], members: [vMembers, bindMembers], payments: [vPayments, bindPayments], plans: [vPlans], lockers: [vLockers, bindLockers],
  reports: [vReports, bindReports], payroll: [vPayroll, bindPayroll], assistant: [vAssistant, bindAssistant], activity: [vActivity, bindActivity], settings: [vSettings, bindSettings],
};
function route() { const [p, qs] = (location.hash.slice(2) || 'dashboard').split('?'); return { page: VIEWS[p] ? p : 'dashboard', params: new URLSearchParams(qs || '') }; }
function applyTheme() {
  const r = document.documentElement; r.dataset.theme = db.settings.theme; r.dataset.accent = db.settings.accent;
  $('#themeBtn').innerHTML = db.settings.theme === 'dark' ? `${icon('sun')} Light mode` : `${icon('moon')} Dark mode`;
}
function render() {
  const { page, params } = route();
  $('#gymName').textContent = db.settings.gymName;
  document.title = `${db.settings.gymName} · Gym Management`;
  $('#nav').innerHTML = NAV.map(([g, items]) => `<div class="nav-group"><div class="nav-label">${g}</div>${items.map(([k, l, ic]) => `<a class="nav-item${k === page ? ' on' : ''}" href="#/${k}"${k === page ? ' aria-current="page"' : ''}>${icon(ic)} ${l}</a>`).join('')}</div>`).join('');
  const [v, bind] = VIEWS[page];
  const y = render.lastPage === page ? scrollY : 0;
  view().innerHTML = v(params);
  if (bind) bind();
  scrollTo(0, y); render.lastPage = page;
  $('#topTitle').textContent = NAV.flatMap(g => g[1]).find(i => i[0] === page)[1];
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = A[el.dataset.act]; if (!fn) return;
  e.preventDefault(); fn(el.dataset.id, el);
});
window.addEventListener('hashchange', () => { closeSidebar(); render(); });
const closeSidebar = () => { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('open'); };
$('#menuBtn').onclick = () => { $('#sidebar').classList.add('open'); $('#scrim').classList.add('open'); };
$('#scrim').onclick = closeSidebar;
$('#themeBtn').onclick = () => { db.settings.theme = db.settings.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); };
$('#logo').innerHTML = icon('logo');

load(); applyTheme(); render();
