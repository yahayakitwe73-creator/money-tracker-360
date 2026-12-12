/* ============================================================
   MONEY TRACKER 360 — v3.0 — APPLICATION SCRIPT
   Part 3: utilities, CONFIG, I18N dictionary
   ============================================================ */

'use strict';

/* ---------- GLOBAL ERROR SURFACE (FIX: hakuna makosa ya kimya kimya tena) ---------- */
window.addEventListener('error', (ev) => {
  try { console.error('[MT360]', ev.error || ev.message); } catch {}
  if (typeof toast === 'function' && ev.message) toast('Kosa: ' + ev.message, 'err');
});
window.addEventListener('unhandledrejection', (ev) => {
  try { console.error('[MT360] Unhandled rejection', ev.reason); } catch {}
  const msg = (ev.reason && ev.reason.message) ? ev.reason.message : String(ev.reason || 'Unknown error');
  if (typeof toast === 'function') toast('Kosa: ' + msg, 'err');
});

/* ---------- SHORTHAND HELPERS ---------- */
const $  = (id) => document.getElementById(id);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

/* ---------- STRING / NUMBER / DATE UTILITIES ---------- */
const today = () => new Date().toISOString().slice(0,10);

function isoLocal(d) {
  // ensures YYYY-MM-DD in local time (not UTC-shifted)
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,'0');
  const day = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${day}`;
}

function fmt(n) {
  return (Number(n)||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
}

function fmtInt(n) {
  return (Number(n)||0).toLocaleString('en-US');
}

function fmtDate(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'});
  } catch { return dateStr; }
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,10);
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

function num(v) { const n = Number(v); return isFinite(n) ? n : 0; }
function r2(v) { return Math.round((num(v)) * 100) / 100; }

function deepClone(o) {
  try { return structuredClone(o); } catch { return JSON.parse(JSON.stringify(o)); }
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(()=>{ URL.revokeObjectURL(url); a.remove(); }, 200);
}

function downloadText(text, filename, mime) {
  downloadBlob(new Blob([text], { type: mime || 'text/plain' }), filename);
}

/* ---------- TOAST ---------- */
function toast(msg, type = '') {
  const t = $('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'show ' + type;
  clearTimeout(t._tm);
  t._tm = setTimeout(()=>{ t.className = ''; }, 3000);
}

/* ---------- MODAL ---------- */
function openModal(html, opts = {}) {
  const box = $('modalBox');
  box.className = 'modal-box' + (opts.wide ? ' wide' : '');
  box.innerHTML = html;
  $('modal').classList.add('show');
  if (opts.onOpen && typeof opts.onOpen === 'function') {
    setTimeout(() => { try { opts.onOpen(); } catch(e){ console.error(e); } }, 0);
  }
}
function closeModal() {
  $('modal').classList.remove('show');
  $('modalBox').innerHTML = '';
}

/* ---------- LOADING ---------- */
function showLoading(msg) {
  if (msg) $('loadingMsg').textContent = msg;
  $('loading').classList.add('show');
}
function hideLoading() {
  $('loading').classList.remove('show');
}

/* ---------- CONFIRM (Promise) ---------- */
function confirmAsync(message) {
  return new Promise(resolve => {
    const id = 'cfm_' + uid();
    openModal(
      `<h3>Confirm</h3>
       <p>${esc(message)}</p>
       <div class="modal-actions">
         <button class="btn grey" onclick="(function(){closeModal();window.__cfmResolve_${id}(false);})()">Cancel</button>
         <button class="btn danger" onclick="(function(){closeModal();window.__cfmResolve_${id}(true);})()">Confirm</button>
       </div>`
    );
    window['__cfmResolve_' + id] = (v) => {
      delete window['__cfmResolve_' + id];
      resolve(v);
    };
  });
}

/* ============================================================
   APPLICATION CONFIG
   ============================================================ */

const CONFIG = {
  APP_NAME: 'Money Tracker 360',
  VERSION: '3.0.0',
  DB_NAME: 'mt360_v3',
  DB_VERSION: 1,
  LS_LEGACY_KEY: 'mt360_v2',           // for migration from v2.0
  DEFAULT_CURRENCY: 'TZS',
  ATTACHMENT_MAX_BYTES: 2 * 1024 * 1024, // 2 MB per attachment
  SESSION_TTL_HOURS: 24 * 7,            // 1 week
  PBKDF2_ITERATIONS: 120000,
  // Supabase — fill these in Settings page (stored in IndexedDB)
  // NEVER put service_role key here. Only anon public key.
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: ''
};

/* ============================================================
   I18N — FULL LANGUAGE DICTIONARY
   Languages: en (English), sw (Kiswahili), swg (Swanglish)
   ============================================================ */

const I18N = {
  en: {
    // auth
    'auth.tagline': 'Multi-Business Financial & Accounting System',
    'auth.login': 'Login',
    'auth.register': 'Register',
    'auth.forgot': 'Forgot',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.signin': 'Sign In',
    'auth.fullName': 'Full Name',
    'auth.confirmPwd': 'Confirm Password',
    'auth.pwdHint': 'Use 8+ characters, mix letters and numbers.',
    'auth.securityQ': 'Security Question (for offline password reset)',
    'auth.securityA': 'Security Answer',
    'auth.createAccount': 'Create Account',
    'auth.newPwd': 'New Password (min 8)',
    'auth.resetBtn': 'Reset Password',
    'auth.resetNote': 'Works offline via security question. If Supabase is configured, password reset also works across devices.',
    'auth.demoNote': '🔒 Local-first prototype. Passwords hashed with PBKDF2 (Web Crypto). Cloud sync requires Supabase configuration (see Settings).',
    // nav
    'nav.main': 'Main',
    'nav.accounts': 'Accounts',
    'nav.tools': 'Tools',
    'nav.system': 'System',
    'nav.home': 'Home',
    'nav.businesses': 'My Businesses',
    'nav.entry': 'New Transaction',
    'nav.history': 'History & Records',
    'nav.books': 'Accounting Books',
    'nav.customers': 'Customers',
    'nav.suppliers': 'Suppliers',
    'nav.inventory': 'Inventory',
    'nav.bankrec': 'Bank Reconciliation',
    'nav.revenue': 'Revenue Calculator',
    'nav.charts': 'Charts & Reports',
    'nav.export': 'PDF & Excel',
    'nav.admin': 'Admin',
    'nav.settings': 'Settings',
    'nav.about': 'About',
    'nav.share': 'Share',
    'nav.logout': 'Logout',
    // pages
    'page.dashboard': 'Dashboard',
    'page.businesses': 'My Businesses',
    'page.entry': 'New Transaction',
    'page.history': 'History & Records',
    'page.books': 'Accounting Books',
    'page.customers': 'Customers',
    'page.suppliers': 'Suppliers',
    'page.inventory': 'Inventory',
    'page.bankrec': 'Bank Reconciliation',
    'page.revenue': 'Premium Revenue Calculator',
    'page.charts': 'Charts & Reports',
    'page.export': 'PDF & Excel Export',
    'page.admin': 'Admin',
    'page.settings': 'Settings',
    'page.profile': 'User Profile',
    'page.about': 'About',
    // filters
    'filter.today': 'Today',
    'filter.yesterday': 'Yesterday',
    'filter.thisWeek': 'This Week',
    'filter.lastWeek': 'Last Week',
    'filter.thisMonth': 'This Month',
    'filter.lastMonth': 'Last Month',
    'filter.thisYear': 'This Year',
    'filter.lastYear': 'Last Year',
    'filter.custom': 'Custom',
    'filter.from': 'From',
    'filter.to': 'To',
    // buttons
    'btn.add': 'Add',
    'btn.apply': 'Apply',
    'btn.save': 'Save',
    'btn.cancel': 'Cancel',
    'btn.delete': 'Delete',
    'btn.edit': 'Edit',
    'btn.close': 'Close',
    'btn.newTx': 'New Transaction',
    'btn.switchBiz': 'Switch Business',
    'btn.exportCSV': 'Export CSV',
    'btn.showReversed': 'Show Reversed',
    'btn.post': 'Post Transaction',
    // dashboard
    'dash.quickActions': 'Quick Actions',
    'dash.incomeVsExp': 'Income vs Expenses (Last 7 days)',
    'dash.totalIncome': 'Total Income',
    'dash.totalExpense': 'Total Expenses',
    'dash.netProfit': 'Net Profit',
    'dash.netLoss': 'Net Loss',
    'dash.totalSales': 'Total Sales',
    'dash.totalPurchases': 'Total Purchases',
    'dash.cash': 'Cash Balance',
    'dash.bank': 'Bank Balance',
    'dash.receivables': 'Accounts Receivable',
    'dash.payables': 'Accounts Payable',
    'dash.totalAssets': 'Total Assets',
    'dash.totalLiabilities': 'Total Liabilities',
    'dash.inventoryValue': 'Inventory Value',
    // business
    'biz.subtitle': 'Each business has completely separate books.',
    'biz.list': 'Business List',
    'biz.compare': 'Compare All Businesses',
    // entry
    'entry.subtitle': 'Select a category → double-entry posting is generated automatically.',
    'entry.category': 'Category',
    'entry.addCustom': 'Add Custom Category',
    'entry.details': 'Transaction Details',
    'entry.selectedCat': 'Selected Category',
    'entry.date': 'Date',
    'entry.ref': 'Reference No.',
    'entry.desc': 'Description',
    'entry.amount': 'Amount',
    'entry.payMethod': 'Payment Method',
    'entry.customer': 'Customer (if credit sale)',
    'entry.supplier': 'Supplier (if credit purchase)',
    'entry.invoice': 'Invoice No.',
    'entry.due': 'Due Date',
    'entry.product': 'Product (for inventory sales/purchases)',
    'entry.productHint': 'Choose a product to auto-update stock and post COGS.',
    'entry.notes': 'Notes',
    'entry.attachments': 'Attachments (receipts, invoices, images)',
    'entry.attachHint': 'Max 2 MB per file. Stored in IndexedDB.',
    'entry.preview': 'Posting Preview (Double-Entry)',
    'entry.previewNote': 'Debit total must equal Credit total before posting.',
    'entry.post': 'Post Transaction',
    // history
    'history.subtitle': 'All posted transactions (with journal entries).',
    'history.search': 'Search',
    'history.type': 'Type',
    // books
    'books.subtitle': 'Auto-generated from posted journal entries.',
    // customers / suppliers / inventory
    'cust.list': 'Customer List',
    'supp.list': 'Supplier List',
    'inv.list': 'Products',
    'inv.summary': 'Inventory Summary',
    // bankrec
    'bankrec.subtitle': 'Compare bank statement lines with journal bank entries.',
    'bankrec.addStatement': 'Add Bank Statement Line',
    'bankrec.statement': 'Statement Lines',
    'bankrec.journal': 'Bank Journal Entries',
    // revenue
    'rev.subtitle': 'Subscription revenue — four independent results, then a grand total.',
    'rev.daily': 'Daily × TZS 300',
    'rev.weekly': 'Weekly × TZS 2,000',
    'rev.monthly': 'Monthly × TZS 8,000',
    'rev.yearly': 'Yearly × TZS 90,000',
    'rev.grand': 'Grand Total Revenue',
    // charts
    'charts.monthly': 'Income vs Expenses by Month',
    'charts.expenses': 'Expense Category Breakdown',
    'charts.bizCompare': 'Business Comparison (Net Profit)',
    'charts.profitTrend': 'Profit Trend (Last 6 months)',
    // export
    'export.pdf': 'PDF Reports',
    'export.excel': 'Excel Exports',
    'export.note': 'Uses jsPDF, jsPDF-AutoTable & SheetJS (loaded from CDN). Ensure internet available.',
    // admin
    'admin.users': 'Users',
    'admin.roles': 'Roles & Permissions',
    'admin.audit': 'Audit Log',
    // settings
    'settings.appearance': 'Appearance',
    'settings.theme': 'Theme',
    'settings.language': 'Language',
    'settings.business': 'Business Settings',
    'settings.currency': 'Default Currency',
    'settings.finYearStart': 'Financial Year Start',
    'settings.finYearEnd': 'Financial Year End',
    'settings.data': 'Data Management',
    'settings.backup': 'Download Backup (JSON)',
    'settings.restore': 'Restore Backup',
    'settings.clear': 'Clear All Data',
    'settings.sync': 'Cloud Sync (Supabase)',
    'settings.security': 'Security',
    // about
    'about.desc': 'Version 3.0 — A Multi-Business Financial and Accounting Management System.',
    'about.note': 'Offline-first (IndexedDB). Optional Supabase cloud sync. Local PBKDF2 auth.',
    // generic
    'msg.saved': 'Saved ✓',
    'msg.deleted': 'Deleted ✓',
    'msg.error': 'Error — please try again',
    'msg.selectBiz': 'Select a business first',
    'msg.noBiz': 'No business selected',
    'msg.confirm': 'Are you sure?',
    'msg.networkError': 'Network error — check connection',
    'msg.offline': 'You are offline — changes will sync later',
    'msg.syncing': 'Syncing…',
    'msg.synced': 'Synced ✓'
  },

  sw: {
    'auth.tagline': 'Mfumo wa Fedha na Uhasibu wa Biashara Nyingi',
    'auth.login': 'Ingia',
    'auth.register': 'Jisajili',
    'auth.forgot': 'Umesahau',
    'auth.email': 'Barua pepe',
    'auth.password': 'Neno la siri',
    'auth.signin': 'Ingia',
    'auth.fullName': 'Jina kamili',
    'auth.confirmPwd': 'Rudia neno la siri',
    'auth.pwdHint': 'Tumia herufi 8+, changanya herufi na nambari.',
    'auth.securityQ': 'Swali la usalama (kwa kurejesha neno la siri bila mtandao)',
    'auth.securityA': 'Jibu la swali',
    'auth.createAccount': 'Tengeneza Akaunti',
    'auth.newPwd': 'Neno jipya la siri (8+)',
    'auth.resetBtn': 'Weka upya neno la siri',
    'auth.resetNote': 'Inafanya kazi bila mtandao kupitia swali la usalama. Kama Supabase imewekwa, inafanya kazi pia kwenye vifaa vingine.',
    'auth.demoNote': '🔒 Prototype ya ndani. Nenosiri zimefichwa kwa PBKDF2 (Web Crypto). Sync ya wingu inahitaji Supabase (ona Settings).',
    'nav.main': 'Mkuu',
    'nav.accounts': 'Akaunti',
    'nav.tools': 'Zana',
    'nav.system': 'Mfumo',
    'nav.home': 'Nyumbani',
    'nav.businesses': 'Biashara Zangu',
    'nav.entry': 'Muamala Mpya',
    'nav.history': 'Historia na Kumbukumbu',
    'nav.books': 'Vitabu vya Uhasibu',
    'nav.customers': 'Wateja',
    'nav.suppliers': 'Wasambazaji',
    'nav.inventory': 'Bidhaa',
    'nav.bankrec': 'Upatanisho wa Benki',
    'nav.revenue': 'Kikokotoo cha Mapato',
    'nav.charts': 'Chati na Ripoti',
    'nav.export': 'PDF na Excel',
    'nav.admin': 'Msimamizi',
    'nav.settings': 'Mipangilio',
    'nav.about': 'Kuhusu',
    'nav.share': 'Shiriki',
    'nav.logout': 'Toka',
    'page.dashboard': 'Dashibodi',
    'page.businesses': 'Biashara Zangu',
    'page.entry': 'Muamala Mpya',
    'page.history': 'Historia na Kumbukumbu',
    'page.books': 'Vitabu vya Uhasibu',
    'page.customers': 'Wateja',
    'page.suppliers': 'Wasambazaji',
    'page.inventory': 'Bidhaa',
    'page.bankrec': 'Upatanisho wa Benki',
    'page.revenue': 'Kikokotoo cha Mapato',
    'page.charts': 'Chati na Ripoti',
    'page.export': 'Hamisha PDF na Excel',
    'page.admin': 'Msimamizi',
    'page.settings': 'Mipangilio',
    'page.profile': 'Wasifu wa Mtumiaji',
    'page.about': 'Kuhusu',
    'filter.today': 'Leo',
    'filter.yesterday': 'Jana',
    'filter.thisWeek': 'Wiki Hii',
    'filter.lastWeek': 'Wiki Iliyopita',
    'filter.thisMonth': 'Mwezi Huu',
    'filter.lastMonth': 'Mwezi Uliopita',
    'filter.thisYear': 'Mwaka Huu',
    'filter.lastYear': 'Mwaka Uliopita',
    'filter.custom': 'Binafsi',
    'filter.from': 'Kuanzia',
    'filter.to': 'Hadi',
    'btn.add': 'Ongeza',
    'btn.apply': 'Tumia',
    'btn.save': 'Hifadhi',
    'btn.cancel': 'Ghairi',
    'btn.delete': 'Futa',
    'btn.edit': 'Hariri',
    'btn.close': 'Funga',
    'btn.newTx': 'Muamala Mpya',
    'btn.switchBiz': 'Badilisha Biashara',
    'btn.exportCSV': 'Hamisha CSV',
    'btn.showReversed': 'Onyesha Zilizorejeshwa',
    'btn.post': 'Weka Muamala',
    'dash.quickActions': 'Vitendo vya Haraka',
    'dash.incomeVsExp': 'Mapato dhidi ya Matumizi (Siku 7 zilizopita)',
    'dash.totalIncome': 'Jumla ya Mapato',
    'dash.totalExpense': 'Jumla ya Matumizi',
    'dash.netProfit': 'Faida Halisi',
    'dash.netLoss': 'Hasara Halisi',
    'dash.totalSales': 'Jumla ya Mauzo',
    'dash.totalPurchases': 'Jumla ya Manunuzi',
    'dash.cash': 'Salio la Fedha Taslimu',
    'dash.bank': 'Salio la Benki',
    'dash.receivables': 'Madeni ya Wateja',
    'dash.payables': 'Madeni ya Wasambazaji',
    'dash.totalAssets': 'Jumla ya Mali',
    'dash.totalLiabilities': 'Jumla ya Madeni',
    'dash.inventoryValue': 'Thamani ya Bidhaa',
    'biz.subtitle': 'Kila biashara ina vitabu vyake tofauti kabisa.',
    'biz.list': 'Orodha ya Biashara',
    'biz.compare': 'Linganisha Biashara Zote',
    'entry.subtitle': 'Chagua category → uwekaji wa double-entry unatengenezwa kiotomatiki.',
    'entry.category': 'Kundi',
    'entry.addCustom': 'Ongeza Kundi Maalum',
    'entry.details': 'Maelezo ya Muamala',
    'entry.selectedCat': 'Kundi Lililochaguliwa',
    'entry.date': 'Tarehe',
    'entry.ref': 'Nambari ya Kumbukumbu',
    'entry.desc': 'Maelezo',
    'entry.amount': 'Kiasi',
    'entry.payMethod': 'Njia ya Malipo',
    'entry.customer': 'Mteja (kama mauzo ya mkopo)',
    'entry.supplier': 'Msambazaji (kama manunuzi ya mkopo)',
    'entry.invoice': 'Nambari ya Ankara',
    'entry.due': 'Tarehe ya Malipo',
    'entry.product': 'Bidhaa (kwa mauzo/manunuzi ya bidhaa)',
    'entry.productHint': 'Chagua bidhaa ili kusasisha stock na kuweka COGS kiotomatiki.',
    'entry.notes': 'Maelezo ya ziada',
    'entry.attachments': 'Viambatisho (risiti, ankara, picha)',
    'entry.attachHint': 'Upeo wa 2 MB kwa faili. Zinahifadhiwa kwenye IndexedDB.',
    'entry.preview': 'Onyesho la Uwekaji (Double-Entry)',
    'entry.previewNote': 'Jumla ya Debit lazima ilingane na Credit kabla ya kuweka.',
    'entry.post': 'Weka Muamala',
    'history.subtitle': 'Miamala yote iliyowekwa (pamoja na maingizo ya journal).',
    'history.search': 'Tafuta',
    'history.type': 'Aina',
    'books.subtitle': 'Inatengenezwa kiotomatiki kutoka maingizo ya journal.',
    'cust.list': 'Orodha ya Wateja',
    'supp.list': 'Orodha ya Wasambazaji',
    'inv.list': 'Bidhaa',
    'inv.summary': 'Muhtasari wa Bidhaa',
    'bankrec.subtitle': 'Linganisha mistari ya taarifa ya benki na maingizo ya benki.',
    'bankrec.addStatement': 'Ongeza Mstari wa Taarifa',
    'bankrec.statement': 'Mistari ya Taarifa',
    'bankrec.journal': 'Maingizo ya Benki',
    'rev.subtitle': 'Mapato ya usajili — matokeo manne huru, kisha jumla kuu.',
    'rev.daily': 'Kila Siku × TZS 300',
    'rev.weekly': 'Kila Wiki × TZS 2,000',
    'rev.monthly': 'Kila Mwezi × TZS 8,000',
    'rev.yearly': 'Kila Mwaka × TZS 90,000',
    'rev.grand': 'Jumla Kuu ya Mapato',
    'charts.monthly': 'Mapato dhidi ya Matumizi kwa Mwezi',
    'charts.expenses': 'Mgawanyo wa Matumizi kwa Kundi',
    'charts.bizCompare': 'Ulinganisho wa Biashara (Faida Halisi)',
    'charts.profitTrend': 'Mwelekeo wa Faida (Miezi 6 iliyopita)',
    'export.pdf': 'Ripoti za PDF',
    'export.excel': 'Hamisha Excel',
    'export.note': 'Inatumia jsPDF, jsPDF-AutoTable na SheetJS (kutoka CDN). Hakikisha mtandao upo.',
    'admin.users': 'Watumiaji',
    'admin.roles': 'Majukumu na Ruhusa',
    'admin.audit': 'Kumbukumbu za Ukaguzi',
    'settings.appearance': 'Muonekano',
    'settings.theme': 'Mandhari',
    'settings.language': 'Lugha',
    'settings.business': 'Mipangilio ya Biashara',
    'settings.currency': 'Sarafu ya Msingi',
    'settings.finYearStart': 'Mwanzo wa Mwaka wa Fedha',
    'settings.finYearEnd': 'Mwisho wa Mwaka wa Fedha',
    'settings.data': 'Usimamizi wa Data',
    'settings.backup': 'Pakua Backup (JSON)',
    'settings.restore': 'Rejesha Backup',
    'settings.clear': 'Futa Data Zote',
    'settings.sync': 'Sync ya Wingu (Supabase)',
    'settings.security': 'Usalama',
    'about.desc': 'Toleo 3.0 — Mfumo wa Fedha na Uhasibu wa Biashara Nyingi.',
    'about.note': 'Offline-first (IndexedDB). Sync ya hiari ya Supabase. Auth ya ndani kwa PBKDF2.',
    'msg.saved': 'Imehifadhiwa ✓',
    'msg.deleted': 'Imefutwa ✓',
    'msg.error': 'Hitilafu — jaribu tena',
    'msg.selectBiz': 'Chagua biashara kwanza',
    'msg.noBiz': 'Hakuna biashara iliyochaguliwa',
    'msg.confirm': 'Una uhakika?',
    'msg.networkError': 'Hitilafu ya mtandao — angalia muunganisho',
    'msg.offline': 'Huna mtandao — mabadiliko yatasawazishwa baadaye',
    'msg.syncing': 'Inasawazisha…',
    'msg.synced': 'Imesawazishwa ✓'
  },

  swg: {
    'auth.tagline': 'Multi-Business Financial / Mfumo wa Fedha na Uhasibu',
    'auth.login': 'Login / Ingia',
    'auth.register': 'Register / Jisajili',
    'auth.forgot': 'Forgot / Umesahau',
    'auth.email': 'Email / Barua pepe',
    'auth.password': 'Password / Neno la siri',
    'auth.signin': 'Sign In / Ingia',
    'auth.fullName': 'Full Name / Jina kamili',
    'auth.confirmPwd': 'Confirm Password / Rudia',
    'auth.pwdHint': 'Use 8+ chars / Tumia herufi 8+',
    'auth.securityQ': 'Security Question / Swali la usalama',
    'auth.securityA': 'Security Answer / Jibu',
    'auth.createAccount': 'Create Account / Tengeneza Akaunti',
    'auth.newPwd': 'New Password / Neno jipya',
    'auth.resetBtn': 'Reset / Weka upya',
    'auth.resetNote': 'Offline fallback / Bila mtandao. Supabase inaruhusu multi-device.',
    'auth.demoNote': '🔒 Local-first / Ndani. PBKDF2 hashed. Cloud sync = Supabase config.',
    'nav.main': 'Main / Mkuu',
    'nav.accounts': 'Accounts / Akaunti',
    'nav.tools': 'Tools / Zana',
    'nav.system': 'System / Mfumo',
    'nav.home': 'Home / Nyumbani',
    'nav.businesses': 'Businesses / Biashara',
    'nav.entry': 'New Tx / Muamala Mpya',
    'nav.history': 'History / Historia',
    'nav.books': 'Books / Vitabu',
    'nav.customers': 'Customers / Wateja',
    'nav.suppliers': 'Suppliers / Wasambazaji',
    'nav.inventory': 'Inventory / Bidhaa',
    'nav.bankrec': 'Bank Rec / Upatanisho',
    'nav.revenue': 'Revenue / Mapato',
    'nav.charts': 'Charts / Chati',
    'nav.export': 'Export / Hamisha',
    'nav.admin': 'Admin / Msimamizi',
    'nav.settings': 'Settings / Mipangilio',
    'nav.about': 'About / Kuhusu',
    'nav.share': 'Share / Shiriki',
    'nav.logout': 'Logout / Toka',
    'page.dashboard': 'Dashboard / Dashibodi',
    'page.businesses': 'Businesses / Biashara',
    'page.entry': 'New Transaction / Muamala Mpya',
    'page.history': 'History / Historia',
    'page.books': 'Books / Vitabu',
    'page.customers': 'Customers / Wateja',
    'page.suppliers': 'Suppliers / Wasambazaji',
    'page.inventory': 'Inventory / Bidhaa',
    'page.bankrec': 'Bank Rec / Upatanisho',
    'page.revenue': 'Revenue Calc / Kikokotoo',
    'page.charts': 'Charts / Chati',
    'page.export': 'Export / Hamisha',
    'page.admin': 'Admin / Msimamizi',
    'page.settings': 'Settings / Mipangilio',
    'page.profile': 'Profile / Wasifu',
    'page.about': 'About / Kuhusu',
    'filter.today': 'Today / Leo',
    'filter.yesterday': 'Yesterday / Jana',
    'filter.thisWeek': 'This Week / Wiki Hii',
    'filter.lastWeek': 'Last Week / Wiki Iliyopita',
    'filter.thisMonth': 'This Month / Mwezi Huu',
    'filter.lastMonth': 'Last Month / Mwezi Uliopita',
    'filter.thisYear': 'This Year / Mwaka Huu',
    'filter.lastYear': 'Last Year / Mwaka Uliopita',
    'filter.custom': 'Custom / Binafsi',
    'filter.from': 'From / Kuanzia',
    'filter.to': 'To / Hadi',
    'btn.add': 'Add / Ongeza',
    'btn.apply': 'Apply / Tumia',
    'btn.save': 'Save / Hifadhi',
    'btn.cancel': 'Cancel / Ghairi',
    'btn.delete': 'Delete / Futa',
    'btn.edit': 'Edit / Hariri',
    'btn.close': 'Close / Funga',
    'btn.newTx': 'New Tx / Mpya',
    'btn.switchBiz': 'Switch / Badilisha',
    'btn.exportCSV': 'Export CSV',
    'btn.showReversed': 'Show Reversed / Onyesha',
    'btn.post': 'Post / Weka',
    'dash.quickActions': 'Quick Actions / Haraka',
    'dash.incomeVsExp': 'Income vs Expense / Mapato dhidi ya Matumizi',
    'dash.totalIncome': 'Total Income / Mapato',
    'dash.totalExpense': 'Total Expense / Matumizi',
    'dash.netProfit': 'Net Profit / Faida',
    'dash.netLoss': 'Net Loss / Hasara',
    'dash.totalSales': 'Total Sales / Mauzo',
    'dash.totalPurchases': 'Total Purchases / Manunuzi',
    'dash.cash': 'Cash / Taslimu',
    'dash.bank': 'Bank / Benki',
    'dash.receivables': 'Receivable / Madeni ya Wateja',
    'dash.payables': 'Payable / Madeni ya Wasambazaji',
    'dash.totalAssets': 'Total Assets / Mali',
    'dash.totalLiabilities': 'Liabilities / Madeni',
    'dash.inventoryValue': 'Inventory Value / Thamani Bidhaa',
    'biz.subtitle': 'Separate books / Vitabu tofauti kwa kila biashara.',
    'biz.list': 'Business List / Orodha',
    'biz.compare': 'Compare / Linganisha',
    'entry.subtitle': 'Select category / Chagua kundi → auto double-entry.',
    'entry.category': 'Category / Kundi',
    'entry.addCustom': 'Add Custom / Ongeza Maalum',
    'entry.details': 'Details / Maelezo',
    'entry.selectedCat': 'Selected / Lililochaguliwa',
    'entry.date': 'Date / Tarehe',
    'entry.ref': 'Reference / Kumbukumbu',
    'entry.desc': 'Description / Maelezo',
    'entry.amount': 'Amount / Kiasi',
    'entry.payMethod': 'Payment / Malipo',
    'entry.customer': 'Customer / Mteja',
    'entry.supplier': 'Supplier / Msambazaji',
    'entry.invoice': 'Invoice / Ankara',
    'entry.due': 'Due / Tarehe',
    'entry.product': 'Product / Bidhaa',
    'entry.productHint': 'Auto stock + COGS / Sasisha stock',
    'entry.notes': 'Notes / Maelezo',
    'entry.attachments': 'Attachments / Viambatisho',
    'entry.attachHint': 'Max 2 MB / Upeo 2 MB',
    'entry.preview': 'Preview / Onyesho',
    'entry.previewNote': 'Dr = Cr / Debit = Credit',
    'entry.post': 'Post / Weka',
    'history.subtitle': 'All transactions / Miamala yote.',
    'history.search': 'Search / Tafuta',
    'history.type': 'Type / Aina',
    'books.subtitle': 'Auto-generated / Kiotomatiki.',
    'cust.list': 'Customers / Wateja',
    'supp.list': 'Suppliers / Wasambazaji',
    'inv.list': 'Products / Bidhaa',
    'inv.summary': 'Summary / Muhtasari',
    'bankrec.subtitle': 'Match statement / Linganisha taarifa.',
    'bankrec.addStatement': 'Add line / Ongeza',
    'bankrec.statement': 'Statement / Taarifa',
    'bankrec.journal': 'Journal / Maingizo',
    'rev.subtitle': 'Revenue — four results + grand total.',
    'rev.daily': 'Daily × 300',
    'rev.weekly': 'Weekly × 2,000',
    'rev.monthly': 'Monthly × 8,000',
    'rev.yearly': 'Yearly × 90,000',
    'rev.grand': 'Grand Total / Jumla Kuu',
    'charts.monthly': 'Monthly Inc vs Exp / Mapato vs Matumizi',
    'charts.expenses': 'Expense Breakdown / Mgawanyo',
    'charts.bizCompare': 'Biz Compare / Ulinganisho',
    'charts.profitTrend': 'Profit Trend / Mwelekeo',
    'export.pdf': 'PDF',
    'export.excel': 'Excel',
    'export.note': 'jsPDF + SheetJS via CDN.',
    'admin.users': 'Users / Watumiaji',
    'admin.roles': 'Roles / Majukumu',
    'admin.audit': 'Audit / Ukaguzi',
    'settings.appearance': 'Appearance / Muonekano',
    'settings.theme': 'Theme / Mandhari',
    'settings.language': 'Language / Lugha',
    'settings.business': 'Business / Biashara',
    'settings.currency': 'Currency / Sarafu',
    'settings.finYearStart': 'FY Start / Mwanzo',
    'settings.finYearEnd': 'FY End / Mwisho',
    'settings.data': 'Data / Data',
    'settings.backup': 'Backup',
    'settings.restore': 'Restore / Rejesha',
    'settings.clear': 'Clear / Futa',
    'settings.sync': 'Sync / Wingu',
    'settings.security': 'Security / Usalama',
    'about.desc': 'v3.0 — Multi-Business Accounting System.',
    'about.note': 'IndexedDB offline + Supabase sync optional.',
    'msg.saved': 'Saved / Imehifadhiwa ✓',
    'msg.deleted': 'Deleted / Imefutwa ✓',
    'msg.error': 'Error / Hitilafu',
    'msg.selectBiz': 'Select business / Chagua biashara',
    'msg.noBiz': 'No business / Hakuna biashara',
    'msg.confirm': 'Are you sure / Una uhakika?',
    'msg.networkError': 'Network error / Hitilafu mtandao',
    'msg.offline': 'Offline / Bila mtandao',
    'msg.syncing': 'Syncing / Inasawazisha…',
    'msg.synced': 'Synced / Imesawazishwa ✓'
  }
};

/* ---------- TRANSLATOR ---------- */
let CURRENT_LANG = 'en';
function t(key, fallback) {
  const dict = I18N[CURRENT_LANG] || I18N.en;
  return dict[key] || I18N.en[key] || fallback || key;
}

function applyLanguage(lang) {
  CURRENT_LANG = (I18N[lang] ? lang : 'en');
  // Translate all [data-i18n] elements
  $$('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const val = t(key);
    if (val && val !== key) el.textContent = val;
  });
  // Translate placeholders
  $$('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    const val = t(key);
    if (val) el.setAttribute('placeholder', val);
  });
  // Update html lang attribute for accessibility
  document.documentElement.lang = CURRENT_LANG === 'sw' ? 'sw' : 'en';
}

/* ---------- SHOW / HIDE PASSWORD (eye button) ---------- */
function togglePw(btn) {
  const wrap = btn.parentElement;
  const inp = wrap ? wrap.querySelector('input') : null;
  if (!inp) return;
  const show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  btn.textContent = show ? '🙈' : '👁';
  btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
}
  
/* ============================================================
   INDEXEDDB DATABASE LAYER
   Promisified wrapper with schema, migrations, transactions,
   sync queue, and v2.0 → v3.0 migration.
   ============================================================ */

const DB = {
  _db: null,

  /* ---------- OPEN / INIT ---------- */
  async init() {
    if (this._db) return this._db;
    // FIX: guard against missing/blocked IndexedDB (private mode, storage disabled)
    if (!window.indexedDB) {
      const e = new Error('IndexedDB haiapatikani kwenye browser hii. Tumia Chrome ya kawaida (siyo Private/Incognito).');
      toast(e.message, 'err');
      return Promise.reject(e);
    }
    return new Promise((resolve, reject) => {
      let req;
      try {
        req = indexedDB.open(CONFIG.DB_NAME, CONFIG.DB_VERSION);
      } catch (err) {
        console.error('IndexedDB open threw', err);
        toast('Imeshindikana kufungua Database: ' + err.message, 'err');
        reject(err);
        return;
      }
      // FIX: onblocked — bila hii, DB.init inaweza kwama kimya kimya milele
      req.onblocked = () => {
        console.warn('IndexedDB blocked');
        const e = new Error('Database imezuiwa na tab nyingine. Funga tab zote za Money Tracker kisha ufungue upya.');
        toast(e.message, 'err');
        reject(e);
      };

      req.onupgradeneeded = (ev) => {
        const db = ev.target.result;
        this._createSchema(db);
      };

      req.onsuccess = (ev) => {
        this._db = ev.target.result;
        // handle version-change from another tab
        this._db.onversionchange = () => { this._db.close(); this._db = null; };
        resolve(this._db);
      };

      req.onerror = (ev) => {
        console.error('IndexedDB open error', ev.target.error);
        reject(ev.target.error);
      };
    });
  },

  _createSchema(db) {
    // meta
    if (!db.objectStoreNames.contains('meta')) {
      db.createObjectStore('meta', { keyPath: 'key' });
    }
    // users
    if (!db.objectStoreNames.contains('users')) {
      const s = db.createObjectStore('users', { keyPath: 'id' });
      s.createIndex('email', 'email', { unique: true });
    }
    // sessions
    if (!db.objectStoreNames.contains('sessions')) {
      const s = db.createObjectStore('sessions', { keyPath: 'id' });
      s.createIndex('userId', 'userId', { unique: false });
    }
    // businesses
    if (!db.objectStoreNames.contains('businesses')) {
      const s = db.createObjectStore('businesses', { keyPath: 'id' });
      s.createIndex('ownerId', 'ownerId', { unique: false });
      s.createIndex('archived', 'archived', { unique: false });
    }
    // transactions
    if (!db.objectStoreNames.contains('transactions')) {
      const s = db.createObjectStore('transactions', { keyPath: 'id' });
      s.createIndex('bizId', 'bizId', { unique: false });
      s.createIndex('date', 'date', { unique: false });
      s.createIndex('type', 'type', { unique: false });
      s.createIndex('status', 'status', { unique: false });
      s.createIndex('ref', 'ref', { unique: false });
      s.createIndex('syncState', 'syncState', { unique: false });
    }
    // journal_entries (append-only ledger)
    if (!db.objectStoreNames.contains('journal_entries')) {
      const s = db.createObjectStore('journal_entries', { keyPath: 'id' });
      s.createIndex('txId', 'txId', { unique: false });
      s.createIndex('bizId', 'bizId', { unique: false });
      s.createIndex('account', 'account', { unique: false });
      s.createIndex('date', 'date', { unique: false });
    }
    // customers
    if (!db.objectStoreNames.contains('customers')) {
      const s = db.createObjectStore('customers', { keyPath: 'id' });
      s.createIndex('bizId', 'bizId', { unique: false });
      s.createIndex('name', 'name', { unique: false });
    }
    // suppliers
    if (!db.objectStoreNames.contains('suppliers')) {
      const s = db.createObjectStore('suppliers', { keyPath: 'id' });
      s.createIndex('bizId', 'bizId', { unique: false });
      s.createIndex('name', 'name', { unique: false });
    }
    // products
    if (!db.objectStoreNames.contains('products')) {
      const s = db.createObjectStore('products', { keyPath: 'id' });
      s.createIndex('bizId', 'bizId', { unique: false });
      s.createIndex('code', 'code', { unique: false });
    }
    // stock_movements
    if (!db.objectStoreNames.contains('stock_movements')) {
      const s = db.createObjectStore('stock_movements', { keyPath: 'id' });
      s.createIndex('bizId', 'bizId', { unique: false });
      s.createIndex('productId', 'productId', { unique: false });
      s.createIndex('date', 'date', { unique: false });
    }
    // attachments (Blobs)
    if (!db.objectStoreNames.contains('attachments')) {
      const s = db.createObjectStore('attachments', { keyPath: 'id' });
      s.createIndex('txId', 'txId', { unique: false });
      s.createIndex('bizId', 'bizId', { unique: false });
    }
    // audit
    if (!db.objectStoreNames.contains('audit')) {
      const s = db.createObjectStore('audit', { keyPath: 'id' });
      s.createIndex('userId', 'userId', { unique: false });
      s.createIndex('ts', 'ts', { unique: false });
      s.createIndex('action', 'action', { unique: false });
    }
    // settings (singleton key-value)
    if (!db.objectStoreNames.contains('settings')) {
      db.createObjectStore('settings', { keyPath: 'key' });
    }
    // sync_queue
    if (!db.objectStoreNames.contains('sync_queue')) {
      const s = db.createObjectStore('sync_queue', { keyPath: 'id' });
      s.createIndex('status', 'status', { unique: false });
      s.createIndex('ts', 'ts', { unique: false });
      s.createIndex('table', 'table', { unique: false });
    }
    // bank_statement (for bank reconciliation)
    if (!db.objectStoreNames.contains('bank_statement')) {
      const s = db.createObjectStore('bank_statement', { keyPath: 'id' });
      s.createIndex('bizId', 'bizId', { unique: false });
      s.createIndex('date', 'date', { unique: false });
    }
  },

  /* ---------- GENERIC CRUD ---------- */
  _tx(storeName, mode = 'readonly') {
    return this._db.transaction(storeName, mode).objectStore(storeName);
  },

  _promisify(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },

  async get(store, id) {
    return this._promisify(this._tx(store).get(id));
  },

  async getAll(store) {
    return this._promisify(this._tx(store).getAll());
  },

  async getAllByIndex(store, index, value) {
    return this._promisify(this._tx(store).index(index).getAll(value));
  },

  async count(store) {
    return this._promisify(this._tx(store).count());
  },

  async put(store, obj) {
    return new Promise((resolve, reject) => {
      const tx = this._db.transaction(store, 'readwrite');
      const req = tx.objectStore(store).put(obj);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },

  async add(store, obj) {
    return new Promise((resolve, reject) => {
      const tx = this._db.transaction(store, 'readwrite');
      const req = tx.objectStore(store).add(obj);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },

  async delete(store, id) {
    return new Promise((resolve, reject) => {
      const tx = this._db.transaction(store, 'readwrite');
      const req = tx.objectStore(store).delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  },

  async clear(store) {
    return new Promise((resolve, reject) => {
      const tx = this._db.transaction(store, 'readwrite');
      const req = tx.objectStore(store).clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  },

  /* ---------- MULTI-STORE ATOMIC TRANSACTION ---------- */
  // ops: [{store, type:'put'|'add'|'delete', data?|id?}]
  async transaction(ops) {
    return new Promise((resolve, reject) => {
      const stores = [...new Set(ops.map(o => o.store))];
      const tx = this._db.transaction(stores, 'readwrite');
      let err = null;
      tx.onerror = (e) => { err = e.target.error; };
      tx.onabort = () => reject(err || new Error('Transaction aborted'));
      tx.oncomplete = () => resolve({ ok: true });
      try {
        for (const op of ops) {
          const store = tx.objectStore(op.store);
          if (op.type === 'put') store.put(op.data);
          else if (op.type === 'add') store.add(op.data);
          else if (op.type === 'delete') store.delete(op.id);
          else if (op.type === 'clear') store.clear();
        }
      } catch (e) {
        try { tx.abort(); } catch {}
        reject(e);
      }
    });
  },

  /* ---------- SETTINGS HELPERS ---------- */
  async getSetting(key, fallback) {
    const rec = await this.get('settings', key);
    return rec ? rec.value : fallback;
  },

  async setSetting(key, value) {
    return this.put('settings', { key, value });
  },

  async getAllSettings() {
    const list = await this.getAll('settings');
    const obj = {};
    list.forEach(r => { obj[r.key] = r.value; });
    return obj;
  },

  /* ---------- SYNC QUEUE ---------- */
  async enqueueSync(table, op, payload) {
    const rec = {
      id: uid(),
      table,
      op, // 'insert' | 'update' | 'delete'
      payload,
      ts: new Date().toISOString(),
      status: 'pending',
      attempts: 0,
      lastError: null
    };
    await this.put('sync_queue', rec);
    return rec;
  },

  async getPendingSync(limit = 100) {
    const all = await this.getAllByIndex('sync_queue', 'status', 'pending');
    return all.sort((a,b) => a.ts.localeCompare(b.ts)).slice(0, limit);
  },

  async markSyncDone(id) {
    const rec = await this.get('sync_queue', id);
    if (!rec) return;
    rec.status = 'done';
    rec.completedAt = new Date().toISOString();
    await this.put('sync_queue', rec);
  },

  async markSyncError(id, errorMsg) {
    const rec = await this.get('sync_queue', id);
    if (!rec) return;
    rec.attempts = (rec.attempts || 0) + 1;
    rec.lastError = String(errorMsg || '').slice(0, 500);
    rec.status = rec.attempts >= 5 ? 'failed' : 'pending';
    await this.put('sync_queue', rec);
  },

  async pendingCount() {
    const list = await this.getAllByIndex('sync_queue', 'status', 'pending');
    return list.length;
  },

  /* ---------- AUDIT ---------- */
  async audit(userId, action, detail, extra) {
    const rec = {
      id: uid(),
      ts: new Date().toISOString(),
      userId: userId || null,
      action: String(action || ''),
      detail: String(detail || ''),
      extra: extra || null
    };
    await this.put('audit', rec);
    return rec;
  },

  /* ---------- BACKUP / RESTORE ---------- */
  async exportAll() {
    const stores = [
      'users','businesses','transactions','journal_entries',
      'customers','suppliers','products','stock_movements',
      'bank_statement','audit','settings'
    ];
    const out = { _app: 'Money Tracker 360', _version: CONFIG.VERSION, _exportedAt: new Date().toISOString() };
    for (const s of stores) {
      try { out[s] = await this.getAll(s); } catch { out[s] = []; }
    }
    // Exclude attachments (Blobs) — too large. Add manifest instead.
    out._attachmentsManifest = 'Attachments are NOT included in JSON backup. Use full backup feature.';
    return out;
  },

  async importAll(data, opts = {}) {
    if (!data || typeof data !== 'object') throw new Error('Invalid backup file');
    const { replace = false } = opts;
    const stores = [
      'users','businesses','transactions','journal_entries',
      'customers','suppliers','products','stock_movements',
      'bank_statement','audit','settings'
    ];
    for (const s of stores) {
      if (!Array.isArray(data[s])) continue;
      if (replace) await this.clear(s);
      for (const rec of data[s]) {
        try { await this.put(s, rec); } catch (e) { console.warn('Import skip', s, e); }
      }
    }
    return { ok: true };
  },

  /* ---------- MIGRATION FROM v2.0 ---------- */
  async migrateFromV2() {
    // Check if already migrated
    const already = await this.getSetting('migratedFromV2', false);
    if (already) return { skipped: true };

    const legacyRaw = localStorage.getItem(CONFIG.LS_LEGACY_KEY);
    if (!legacyRaw) {
      await this.setSetting('migratedFromV2', 'no-legacy-data');
      return { skipped: true, reason: 'no legacy data' };
    }

    let legacy;
    try { legacy = JSON.parse(legacyRaw); } catch { return { skipped: true, reason: 'parse error' }; }
    if (!legacy || typeof legacy !== 'object') return { skipped: true, reason: 'invalid' };

    showLoading('Migrating v2.0 data…');
    let migrated = { users:0, businesses:0, transactions:0, customers:0, suppliers:0, products:0 };

    try {
      // MIGRATE USERS — v2 stored weak hash 'h...'. We keep them but they must reset password
      // to get PBKDF2. We store v2 hash in legacyHash so Auth.login can detect and upgrade.
      for (const u of (legacy.users || [])) {
        const rec = {
          id: u.id,
          name: u.name || '',
          email: String(u.email||'').toLowerCase(),
          legacyHash: u.pwdHash || null,
          passwordHash: null,      // must be set on next login
          salt: null,
          iterations: CONFIG.PBKDF2_ITERATIONS,
          role: u.role || 'Business Owner',
          securityQ: null,
          securityAHash: null,
          securityASalt: null,
          createdAt: u.createdAt || new Date().toISOString(),
          needsRehash: true
        };
        try { await this.put('users', rec); migrated.users++; } catch (e) { console.warn(e); }
      }

      // MIGRATE BUSINESSES — currency TSh → TZS
      for (const b of (legacy.businesses || [])) {
        const cur = (b.currency === 'TSh' || !b.currency) ? 'TZS' : b.currency;
        const rec = {
          id: b.id,
          ownerId: b.ownerId,
          name: b.name || '',
          type: b.type || 'Retail',
          currency: cur,
          location: b.location || '',
          address: b.address || '',
          phone: b.phone || '',
          email: b.email || '',
          description: b.description || '',
          openingDate: b.openingDate || today(),
          archived: !!b.archived,
          createdAt: b.createdAt || new Date().toISOString(),
          finYearStart: null,
          finYearEnd: null
        };
        try { await this.put('businesses', rec); migrated.businesses++; } catch (e) { console.warn(e); }
      }

      // MIGRATE TRANSACTIONS + expand entries into journal_entries
      for (const t of (legacy.transactions || [])) {
        const txId = t.id;
        const status = t.reversed ? 'reversed' : 'posted';
        const tx = {
          id: txId,
          bizId: t.bizId,
          date: t.date,
          ref: t.ref || '',
          description: t.description || '',
          amount: num(t.amount),
          category: t.category || 'Other',
          type: t.type || 'journal',
          payMethod: normalizePayMethod(t.payMethod),
          customer: t.customer || '',
          supplier: t.supplier || '',
          invoice: t.invoice || '',
          due: t.due || '',
          notes: t.notes || '',
          productId: null,
          attachmentIds: [],
          status,
          reversedBy: null,
          reverses: null,
          createdAt: t.createdAt || new Date().toISOString(),
          createdBy: t.createdBy || null,
          updatedAt: new Date().toISOString(),
          syncState: 'local'
        };
        try { await this.put('transactions', tx); migrated.transactions++; } catch (e) { console.warn(e); }

        // Legacy tx.entries → journal_entries
        for (const e of (t.entries || [])) {
          const je = {
            id: uid(),
            txId,
            bizId: t.bizId,
            date: t.date,
            account: e.acc,
            debit: r2(e.debit || 0),
            credit: r2(e.credit || 0),
            description: t.description || '',
            ref: t.ref || '',
            status,
            createdAt: tx.createdAt
          };
          try { await this.put('journal_entries', je); } catch (e) { console.warn(e); }
        }
      }

      // MIGRATE CUSTOMERS
      for (const c of (legacy.customers || [])) {
        const rec = {
          id: c.id, bizId: c.bizId, name: c.name || '',
          phone: c.phone || '', email: c.email || '', address: c.address || '',
          archived: !!c.archived,
          createdAt: c.createdAt || new Date().toISOString()
        };
        try { await this.put('customers', rec); migrated.customers++; } catch (e) { console.warn(e); }
      }

      // MIGRATE SUPPLIERS
      for (const s of (legacy.suppliers || [])) {
        const rec = {
          id: s.id, bizId: s.bizId, name: s.name || '',
          phone: s.phone || '', email: s.email || '', address: s.address || '',
          archived: !!s.archived,
          createdAt: s.createdAt || new Date().toISOString()
        };
        try { await this.put('suppliers', rec); migrated.suppliers++; } catch (e) { console.warn(e); }
      }

      // MIGRATE PRODUCTS
      for (const p of (legacy.products || [])) {
        const rec = {
          id: p.id, bizId: p.bizId,
          code: p.code || '', name: p.name || '',
          buy: num(p.buy), sell: num(p.sell), qty: num(p.qty),
          opening: num(p.opening || p.qty || 0),
          reorderLevel: 5,
          createdAt: p.createdAt || new Date().toISOString()
        };
        try { await this.put('products', rec); migrated.products++; } catch (e) { console.warn(e); }
      }

      // MIGRATE SETTINGS
      const s = legacy.settings || {};
      if (s.theme) await this.setSetting('theme', s.theme);
      if (s.lang) await this.setSetting('lang', s.lang);
      await this.setSetting('currency', 'TZS');

      // Custom categories
      if (Array.isArray(legacy.categories)) {
        await this.setSetting('customCategories', legacy.categories);
      }

      // Mark done
      await this.setSetting('migratedFromV2', new Date().toISOString());
      await this.setSetting('migrationReport', migrated);

      hideLoading();
      toast(`Migrated from v2.0: ${migrated.transactions} tx, ${migrated.businesses} businesses`, 'ok');
      return { ok: true, ...migrated };
    } catch (err) {
      hideLoading();
      console.error('Migration failed', err);
      toast('Migration failed: ' + err.message, 'err');
      return { ok: false, error: err.message };
    }
  },

  /* ---------- FULL NUKE ---------- */
  async nuke() {
    return new Promise((resolve, reject) => {
      if (this._db) { this._db.close(); this._db = null; }
      const req = indexedDB.deleteDatabase(CONFIG.DB_NAME);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      req.onblocked = () => resolve();
    });
  }
};

/* ---------- PAYMENT METHOD NORMALIZATION ---------- */
function normalizePayMethod(v) {
  const v2 = String(v || '').toLowerCase().trim();
  if (['cash','bank','credit','mpesa','tigopesa','airtel','halopesa','other'].includes(v2)) return v2;
  if (v2 === 'm-pesa' || v2 === 'm pesa') return 'mpesa';
  if (v2 === 'tigo pesa' || v2 === 'tigo') return 'tigopesa';
  if (v2 === 'airtel money' || v2 === 'airtelmoney') return 'airtel';
  if (v2 === 'halopesa' || v2 === 'halo') return 'halopesa';
  return 'other';
}

/* ---------- PAYMENT METHOD → CASH/BANK ACCOUNT ---------- */
function payMethodToAccount(pay) {
  const p = normalizePayMethod(pay);
  if (p === 'cash') return 'Cash';
  if (p === 'bank') return 'Bank';
  if (p === 'credit') return 'Accounts Receivable'; // will be overridden per category
  // All mobile money → treat as bank (a "Mobile Money" sub-ledger could be added later)
  if (['mpesa','tigopesa','airtel','halopesa','other'].includes(p)) return 'Bank';
  return 'Cash';
}
  
/* ============================================================
   AUTHENTICATION MODULE — v3.0
   PBKDF2 hashing (Web Crypto), sessions, roles, permissions.
   ============================================================ */

/* ---------- ROLE & PERMISSION MATRIX ---------- */
const ROLES = {
  'Super Admin': {
    label: 'Super Admin',
    color: 'err',
    description: 'Full system access — user management, all businesses, all data.',
    perms: {
      business: { create: true, read: true, update: true, delete: true, archive: true },
      transaction: { create: true, read: true, update: true, delete: true, reverse: true },
      customer: { create: true, read: true, update: true, delete: true },
      supplier: { create: true, read: true, update: true, delete: true },
      product: { create: true, read: true, update: true, delete: true },
      books: { read: true },
      report: { read: true, export: true },
      user: { create: true, read: true, update: true, delete: true, assignRole: true },
      settings: { read: true, update: true },
      category: { create: true, update: true, delete: true }
    }
  },
  'Business Owner': {
    label: 'Business Owner',
    color: 'info',
    description: 'Full control over own businesses and their data.',
    perms: {
      business: { create: true, read: true, update: true, delete: true, archive: true },
      transaction: { create: true, read: true, update: true, delete: true, reverse: true },
      customer: { create: true, read: true, update: true, delete: true },
      supplier: { create: true, read: true, update: true, delete: true },
      product: { create: true, read: true, update: true, delete: true },
      books: { read: true },
      report: { read: true, export: true },
      user: { create: false, read: true, update: true, delete: false, assignRole: false },
      settings: { read: true, update: true },
      category: { create: true, update: true, delete: true }
    }
  },
  'Accountant': {
    label: 'Accountant',
    color: 'ok',
    description: 'Full accounting, no user management.',
    perms: {
      business: { create: false, read: true, update: false, delete: false, archive: false },
      transaction: { create: true, read: true, update: true, delete: false, reverse: true },
      customer: { create: true, read: true, update: true, delete: false },
      supplier: { create: true, read: true, update: true, delete: false },
      product: { create: true, read: true, update: true, delete: false },
      books: { read: true },
      report: { read: true, export: true },
      user: { create: false, read: false, update: false, delete: false, assignRole: false },
      settings: { read: true, update: false },
      category: { create: true, update: true, delete: false }
    }
  },
  'Manager': {
    label: 'Manager',
    color: 'warn',
    description: 'Operations and reports; no deletion, no settings.',
    perms: {
      business: { create: false, read: true, update: true, delete: false, archive: false },
      transaction: { create: true, read: true, update: true, delete: false, reverse: false },
      customer: { create: true, read: true, update: true, delete: false },
      supplier: { create: true, read: true, update: true, delete: false },
      product: { create: true, read: true, update: true, delete: false },
      books: { read: true },
      report: { read: true, export: true },
      user: { create: false, read: true, update: false, delete: false, assignRole: false },
      settings: { read: true, update: false },
      category: { create: false, update: false, delete: false }
    }
  },
  'Staff': {
    label: 'Staff',
    color: 'grey',
    description: 'Read-only on reports; can create transactions; cannot delete or reverse.',
    perms: {
      business: { create: false, read: true, update: false, delete: false, archive: false },
      transaction: { create: true, read: true, update: false, delete: false, reverse: false },
      customer: { create: true, read: true, update: false, delete: false },
      supplier: { create: true, read: true, update: false, delete: false },
      product: { create: false, read: true, update: false, delete: false },
      books: { read: true },
      report: { read: true, export: false },
      user: { create: false, read: false, update: false, delete: false, assignRole: false },
      settings: { read: false, update: false },
      category: { create: false, update: false, delete: false }
    }
  }
};

/* ============================================================
   AUTH OBJECT
   ============================================================ */

const Auth = {

  _current: null,       // { id, name, email, role, ... }
  _sessionId: null,

  /* ---------- PBKDF2 HELPERS (Web Crypto) ---------- */
  _bufToHex(buf) {
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
  },
  _hexToBuf(hex) {
    const arr = new Uint8Array(hex.length / 2);
    for (let i = 0; i < arr.length; i++) arr[i] = parseInt(hex.substr(i*2,2), 16);
    return arr.buffer;
  },
  _randomHex(bytes = 16) {
    const b = new Uint8Array(bytes);
    crypto.getRandomValues(b);
    return this._bufToHex(b.buffer);
  },

  /**
   * Derive PBKDF2 hash from password + salt.
   * Returns hex string of 32-byte derived key.
   */
  async _derive(password, saltHex, iterations) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveBits']
    );
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: this._hexToBuf(saltHex), iterations, hash: 'SHA-256' },
      keyMaterial, 256
    );
    return this._bufToHex(bits);
  },

  async hashPassword(password) {
    const salt = this._randomHex(16);
    const iterations = CONFIG.PBKDF2_ITERATIONS;
    const hash = await this._derive(password, salt, iterations);
    return { salt, iterations, hash };
  },

  async verifyPassword(password, rec) {
    if (!rec || !rec.salt || !rec.iterations) return false;
    const calc = await this._derive(password, rec.salt, rec.iterations);
    return calc === rec.hash;
  },

  /* ---------- LEGACY v2.0 WEAK HASH (poly) ---------- */
  _legacyHash(pwd) {
    let h = 0;
    for (let i = 0; i < pwd.length; i++) h = ((h<<5)-h) + pwd.charCodeAt(i) | 0;
    return 'h' + h.toString(36);
  },

  /* ---------- SECURITY QUESTION ---------- */
  async _hashAnswer(answer) {
    const salt = this._randomHex(16);
    const hash = await this._derive(answer.toLowerCase().trim(), salt, CONFIG.PBKDF2_ITERATIONS);
    return { salt, hash, iterations: CONFIG.PBKDF2_ITERATIONS };
  },
  async _verifyAnswer(answer, rec) {
    if (!rec || !rec.salt || !rec.hash) return false;
    const calc = await this._derive(answer.toLowerCase().trim(), rec.salt, rec.iterations);
    return calc === rec.hash;
  },

  /* ============================================================
     REGISTER
     ============================================================ */
  async register({ name, email, password, securityQ, securityA }) {
    name = String(name||'').trim();
    email = String(email||'').trim().toLowerCase();
    if (name.length < 2) throw new Error('Name too short');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Invalid email');
    if (String(password||'').length < 8) throw new Error('Password must be at least 8 characters');

    // Check duplicate email
    const existing = await DB.getAllByIndex('users', 'email', email);
    if (existing.length) throw new Error('Email already registered');

    const pwdHash = await this.hashPassword(password);
    const secAns = await this._hashAnswer(securityA || 'x');

    const user = {
      id: uid(),
      name, email,
      passwordHash: pwdHash.hash,
      salt: pwdHash.salt,
      iterations: pwdHash.iterations,
      legacyHash: null,
      needsRehash: false,
      role: 'Business Owner', // default role for new registrations
      securityQ: securityQ || 'mother',
      securityAHash: secAns.hash,
      securityASalt: secAns.salt,
      securityAIter: secAns.iterations,
      createdAt: new Date().toISOString()
    };

    await DB.put('users', user);
    await DB.audit(user.id, 'register', email);
    await DB.enqueueSync('profiles', 'insert', { id: user.id, name, email, role: user.role });

    // Auto-login
    await this._createSession(user);
    return user;
  },

  /* ============================================================
     LOGIN
     ============================================================ */
  async login({ email, password }) {
    email = String(email||'').trim().toLowerCase();
    const users = await DB.getAllByIndex('users', 'email', email);
    if (!users.length) throw new Error('Invalid email or password');
    const user = users[0];

    // Try PBKDF2 first
    let ok = false;
    if (user.passwordHash && user.salt) {
      ok = await this.verifyPassword(password, {
        salt: user.salt, iterations: user.iterations, hash: user.passwordHash
      });
    }
    // Fallback to legacy v2 hash
    if (!ok && user.legacyHash) {
      ok = (this._legacyHash(password) === user.legacyHash);
      if (ok) {
        // Upgrade to PBKDF2 immediately
        const newHash = await this.hashPassword(password);
        user.passwordHash = newHash.hash;
        user.salt = newHash.salt;
        user.iterations = newHash.iterations;
        user.legacyHash = null;
        user.needsRehash = false;
        await DB.put('users', user);
        await DB.audit(user.id, 'password.upgrade', 'v2 to v3');
      }
    }

    if (!ok) throw new Error('Invalid email or password');

    await this._createSession(user);
    await DB.audit(user.id, 'login', email);
    return user;
  },

  /* ============================================================
     SESSION MANAGEMENT
     ============================================================ */
  async _createSession(user) {
    // Remove any existing session for this user (single-session per user per device)
    const existing = await DB.getAllByIndex('sessions', 'userId', user.id);
    for (const s of existing) await DB.delete('sessions', s.id);

    const session = {
      id: uid(),
      userId: user.id,
      token: this._randomHex(32),
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + CONFIG.SESSION_TTL_HOURS * 3600 * 1000).toISOString()
    };
    await DB.put('sessions', session);
    this._sessionId = session.id;
    this._current = user;
    await DB.setSetting('activeSession', session.id);
    return session;
  },

  async restoreSession() {
    const sessionId = await DB.getSetting('activeSession', null);
    if (!sessionId) return null;
    const session = await DB.get('sessions', sessionId);
    if (!session) return null;
    if (new Date(session.expiresAt) < new Date()) {
      await DB.delete('sessions', sessionId);
      await DB.setSetting('activeSession', null);
      return null;
    }
    const user = await DB.get('users', session.userId);
    if (!user) return null;
    this._sessionId = session.id;
    this._current = user;
    return user;
  },

  async logout() {
    if (this._sessionId) {
      await DB.delete('sessions', this._sessionId);
      await DB.setSetting('activeSession', null);
    }
    if (this._current) {
      await DB.audit(this._current.id, 'logout', this._current.email);
    }
    this._current = null;
    this._sessionId = null;
  },

  current() { return this._current; },
  isLoggedIn() { return !!this._current; },

  /* ============================================================
     PASSWORD RESET (offline security-question flow)
     ============================================================ */
  async resetPassword({ email, securityQ, securityA, newPassword }) {
    email = String(email||'').trim().toLowerCase();
    if (String(newPassword||'').length < 8) throw new Error('New password must be at least 8 characters');
    const users = await DB.getAllByIndex('users', 'email', email);
    if (!users.length) throw new Error('No account with that email');
    const user = users[0];
    if (user.securityQ !== securityQ) throw new Error('Security question does not match');
    const ansOk = await this._verifyAnswer(securityA, {
      salt: user.securityASalt, hash: user.securityAHash, iterations: user.securityAIter
    });
    if (!ansOk) throw new Error('Security answer is incorrect');

    const newHash = await this.hashPassword(newPassword);
    user.passwordHash = newHash.hash;
    user.salt = newHash.salt;
    user.iterations = newHash.iterations;
    user.legacyHash = null;
    user.needsRehash = false;
    await DB.put('users', user);
    await DB.audit(user.id, 'password.reset', email);
    return true;
  },

  /* ============================================================
     CHANGE PASSWORD (logged-in user)
     ============================================================ */
  async changePassword(oldPassword, newPassword) {
    if (!this._current) throw new Error('Not logged in');
    if (String(newPassword||'').length < 8) throw new Error('New password must be at least 8 characters');
    const ok = await this.verifyPassword(oldPassword, {
      salt: this._current.salt, iterations: this._current.iterations, hash: this._current.passwordHash
    });
    if (!ok) throw new Error('Current password is incorrect');

    const newHash = await this.hashPassword(newPassword);
    this._current.passwordHash = newHash.hash;
    this._current.salt = newHash.salt;
    this._current.iterations = newHash.iterations;
    await DB.put('users', this._current);
    await DB.audit(this._current.id, 'password.change', this._current.email);
    return true;
  },

  /* ============================================================
     PERMISSION CHECK
     ============================================================ */
  /**
   * Check if current user can perform `action` on `resource`.
   * Example: Auth.can('create', 'transaction') → true/false
   */
  can(action, resource) {
    if (!this._current) return false;
    const roleDef = ROLES[this._current.role] || ROLES['Staff'];
    const resPerms = roleDef.perms[resource];
    if (!resPerms) return false;
    return !!resPerms[action];
  },

  /**
   * Throws if not permitted. Use inside guarded actions.
   */
  require(action, resource) {
    if (!this.can(action, resource)) {
      throw new Error(`Permission denied: ${action} ${resource}`);
    }
  },

  /* ============================================================
     USER MANAGEMENT (Super Admin only)
     ============================================================ */
  async listUsers() {
    return DB.getAll('users');
  },

  async setUserRole(userId, newRole) {
    this.require('assignRole', 'user');
    if (!ROLES[newRole]) throw new Error('Invalid role');
    const user = await DB.get('users', userId);
    if (!user) throw new Error('User not found');
    user.role = newRole;
    await DB.put('users', user);
    await DB.audit(this._current.id, 'user.setRole', `${userId} → ${newRole}`);
    return user;
  },

  async deleteUser(userId) {
    this.require('delete', 'user');
    if (userId === this._current.id) throw new Error('Cannot delete yourself');
    await DB.delete('users', userId);
    await DB.audit(this._current.id, 'user.delete', userId);
  },

  /* ============================================================
     REHASH ALL PASSWORDS (security upgrade helper)
     Uses the current user's password only — cannot bulk-rehash
     without plaintext. This function simply re-saves users so
     that any user with legacyHash is flagged for upgrade on next login.
     ============================================================ */
  async flagLegacyUsers() {
    const users = await DB.getAll('users');
    let flagged = 0;
    for (const u of users) {
      if (u.legacyHash && !u.passwordHash) {
        u.needsRehash = true;
        await DB.put('users', u);
        flagged++;
      }
    }
    return flagged;
  },

  /* ============================================================
     UI BINDING HELPERS
     ============================================================ */
  switchTab(tab) {
    const login = $('loginForm'), reg = $('registerForm'), reset = $('resetForm');
    const tL = $('tabLogin'), tR = $('tabRegister'), tX = $('tabReset');
    if (!login || !reg || !reset) return;
    login.classList.add('hidden');
    reg.classList.add('hidden');
    reset.classList.add('hidden');
    [tL, tR, tX].forEach(b => b && b.classList.remove('active'));
    if (tab === 'login') { login.classList.remove('hidden'); tL.classList.add('active'); }
    else if (tab === 'register') { reg.classList.remove('hidden'); tR.classList.add('active'); }
    else if (tab === 'reset') { reset.classList.remove('hidden'); tX.classList.add('active'); }
  },

  async loginUI(e) {
    if (e && e.preventDefault) e.preventDefault();
    const email = $('loginEmail').value.trim();
    const pwd = $('loginPwd').value;
    if (!email || !pwd) return toast('Email and password required', 'err');
    showLoading('Signing in…');
    try {
      await DB.init();   // hakikisha Database (IndexedDB) imefunguka kwanza
      await this.login({ email, password: pwd });
      hideLoading();
      toast('Welcome back!', 'ok');
      setTimeout(() => { startApp(); }, 100);
    } catch (err) {
      hideLoading();
      toast(err.message, 'err');
    }
  },

  async registerUI(e) {
    if (e && e.preventDefault) e.preventDefault();
    const name = $('regName').value.trim();
    const email = $('regEmail').value.trim();
    const pwd = $('regPwd').value;
    const pwd2 = $('regPwd2').value;
    const secQ = $('regSecQ').value;
    const secA = $('regSecA').value.trim();
    if (pwd !== pwd2) return toast('Passwords do not match', 'err');
    if (secA.length < 2) return toast('Security answer too short', 'err');
    showLoading('Creating account…');
    try {
      await DB.init();   // hakikisha Database (IndexedDB) imefunguka kwanza
      await this.register({ name, email, password: pwd, securityQ: secQ, securityA: secA });
      hideLoading();
      toast('Account created — welcome!', 'ok');
      setTimeout(() => { startApp(); }, 100);
    } catch (err) {
      hideLoading();
      toast(err.message, 'err');
    }
  },

  async resetUI(e) {
    if (e && e.preventDefault) e.preventDefault();
    const email = $('resetEmail').value.trim();
    const secQ = $('resetSecQ').value;
    const secA = $('resetSecA').value.trim();
    const newPwd = $('resetNewPwd').value;
    showLoading('Resetting password…');
    try {
      await DB.init();
      await this.resetPassword({ email, securityQ: secQ, securityA: secA, newPassword: newPwd });
      hideLoading();
      toast('Password reset — you can now log in', 'ok');
      this.switchTab('login');
      $('loginEmail').value = email;
    } catch (err) {
      hideLoading();
      toast(err.message, 'err');
    }
  },

  async logoutUI(e) {
    if (e && e.preventDefault) e.preventDefault();
    await this.logout();
    $('app').classList.add('hidden');
    $('authScreen').classList.remove('hidden');
    toast('Logged out', 'ok');
  },

  async changePasswordUI() {
    openModal(`
      <h3>Change Password</h3>
      <div class="field mb-1"><label>Current Password</label><div class="pw-wrap"><input type="password" id="cpOld"><button type="button" class="pw-eye" onclick="togglePw(this)" aria-label="Show password" tabindex="-1">👁</button></div></div>
      <div class="field mb-1"><label>New Password (8+)</label><div class="pw-wrap"><input type="password" id="cpNew"><button type="button" class="pw-eye" onclick="togglePw(this)" aria-label="Show password" tabindex="-1">👁</button></div></div>
      <div class="field mb-1"><label>Confirm New Password</label><div class="pw-wrap"><input type="password" id="cpNew2"><button type="button" class="pw-eye" onclick="togglePw(this)" aria-label="Show password" tabindex="-1">👁</button></div></div>
      <div class="modal-actions">
        <button class="btn grey" onclick="closeModal()">Cancel</button>
        <button class="btn" onclick="Auth.changePasswordSubmit()">Save</button>
      </div>
    `);
  },

  async changePasswordSubmit() {
    const oldP = $('cpOld').value;
    const newP = $('cpNew').value;
    const newP2 = $('cpNew2').value;
    if (newP !== newP2) return toast('New passwords do not match', 'err');
    showLoading('Updating…');
    try {
      await this.changePassword(oldP, newP);
      hideLoading();
      closeModal();
      toast('Password updated ✓', 'ok');
    } catch (err) {
      hideLoading();
      toast(err.message, 'err');
    }
  }
};

/* ---------- ALIASES FOR HTML onclick HANDLERS ---------- */
// The HTML in Part 1-2 uses `Auth.login(event)`, `Auth.register(event)`, etc.
// These aliases forward to the new async UI methods.
// (disabled: overwrote the real Auth.login) Auth.login = ...
// (disabled: overwrote the real Auth.register) Auth.register = ...
Auth.forgot         = function(e) { if (e) e.preventDefault(); Auth.switchTab('reset'); };
// (disabled: overwrote the real Auth.resetPassword) Auth.resetPassword = ...
// (disabled: caused infinite recursion) Auth.logout = ...
// (disabled: overwrote the real Auth.changePassword) Auth.changePassword = ...
  
/* ============================================================
   CHART OF ACCOUNTS
   Proper accounting classification. Each account has:
   - code:    unique identifier
   - name:    display name
   - type:    Asset | Liability | Equity | Income | Expense | Contra
   - normal:  'debit' | 'credit'  (normal balance side)
   - group:   sub-group for reporting
   ============================================================ */

const CHART_OF_ACCOUNTS = [
  /* ---------- ASSETS (normal: debit) ---------- */
  { code: '1000', name: 'Cash',                    type: 'Asset', normal: 'debit', group: 'Current Asset' },
  { code: '1010', name: 'Bank',                    type: 'Asset', normal: 'debit', group: 'Current Asset' },
  { code: '1020', name: 'Accounts Receivable',     type: 'Asset', normal: 'debit', group: 'Current Asset' },
  { code: '1030', name: 'Inventory',               type: 'Asset', normal: 'debit', group: 'Current Asset' },
  { code: '1040', name: 'Opening Stock',           type: 'Asset', normal: 'debit', group: 'Current Asset' },
  { code: '1050', name: 'Prepaid Expenses',        type: 'Asset', normal: 'debit', group: 'Current Asset' },
  { code: '1100', name: 'Furniture',               type: 'Asset', normal: 'debit', group: 'Fixed Asset' },
  { code: '1110', name: 'Equipment',               type: 'Asset', normal: 'debit', group: 'Fixed Asset' },
  { code: '1120', name: 'Motor Vehicles',          type: 'Asset', normal: 'debit', group: 'Fixed Asset' },
  { code: '1130', name: 'Buildings',               type: 'Asset', normal: 'debit', group: 'Fixed Asset' },
  { code: '1140', name: 'Land',                    type: 'Asset', normal: 'debit', group: 'Fixed Asset' },
  { code: '1150', name: 'Accumulated Depreciation',type: 'Contra',normal: 'credit',group: 'Fixed Asset' },

  /* ---------- LIABILITIES (normal: credit) ---------- */
  { code: '2000', name: 'Accounts Payable',        type: 'Liability', normal: 'credit', group: 'Current Liability' },
  { code: '2010', name: 'Accrued Expenses',        type: 'Liability', normal: 'credit', group: 'Current Liability' },
  { code: '2020', name: 'Tax Payable',             type: 'Liability', normal: 'credit', group: 'Current Liability' },
  { code: '2100', name: 'Loan',                    type: 'Liability', normal: 'credit', group: 'Long-term Liability' },

  /* ---------- EQUITY (normal: credit) ---------- */
  { code: '3000', name: 'Capital',                 type: 'Equity', normal: 'credit', group: 'Equity' },
  { code: '3010', name: 'Drawings',                type: 'Equity', normal: 'debit',  group: 'Equity' },
  { code: '3020', name: 'Retained Earnings',       type: 'Equity', normal: 'credit', group: 'Equity' },
  { code: '3030', name: 'Opening Balance Equity',  type: 'Equity', normal: 'credit', group: 'Equity' },

  /* ---------- INCOME (normal: credit) ---------- */
  { code: '4000', name: 'Sales Revenue',           type: 'Income', normal: 'credit', group: 'Revenue' },
  { code: '4010', name: 'Service Revenue',         type: 'Income', normal: 'credit', group: 'Revenue' },
  { code: '4020', name: 'Rent Income',             type: 'Income', normal: 'credit', group: 'Other Income' },
  { code: '4030', name: 'Commission Income',       type: 'Income', normal: 'credit', group: 'Other Income' },
  { code: '4040', name: 'Interest Income',         type: 'Income', normal: 'credit', group: 'Other Income' },
  { code: '4050', name: 'Discount Received',       type: 'Income', normal: 'credit', group: 'Other Income' },
  { code: '4090', name: 'Other Income',            type: 'Income', normal: 'credit', group: 'Other Income' },

  /* ---------- CONTRA-REVENUE (normal: debit) ---------- */
  { code: '4100', name: 'Sales Returns',           type: 'Contra', normal: 'debit', group: 'Contra Revenue' },
  { code: '4110', name: 'Sales Discounts',         type: 'Contra', normal: 'debit', group: 'Contra Revenue' },
  { code: '4120', name: 'Sales Allowances',        type: 'Contra', normal: 'debit', group: 'Contra Revenue' },
  { code: '4200', name: 'Purchase Returns',        type: 'Contra', normal: 'credit',group: 'Contra Expense' },
  { code: '4210', name: 'Purchase Discounts',      type: 'Contra', normal: 'credit',group: 'Contra Expense' },
  { code: '4220', name: 'Purchase Allowances',     type: 'Contra', normal: 'credit',group: 'Contra Expense' },

  /* ---------- EXPENSES (normal: debit) ---------- */
  { code: '5000', name: 'Purchases',               type: 'Expense', normal: 'debit', group: 'Cost of Sales' },
  { code: '5010', name: 'Cost of Goods Sold',      type: 'Expense', normal: 'debit', group: 'Cost of Sales' },
  { code: '5020', name: 'Carriage Inward',         type: 'Expense', normal: 'debit', group: 'Cost of Sales' },
  { code: '5100', name: 'Rent Expense',            type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5110', name: 'Wages Expense',           type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5120', name: 'Salaries Expense',        type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5130', name: 'Electricity Expense',     type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5140', name: 'Water Expense',           type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5150', name: 'Insurance Expense',       type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5160', name: 'Advertising Expense',     type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5170', name: 'Transport Expense',       type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5180', name: 'Bus Fare Expense',        type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5190', name: 'Carriage Outward',        type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5200', name: 'Stationery Expense',      type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5210', name: 'Repairs Expense',         type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5220', name: 'Fuel Expense',            type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5230', name: 'Telephone Expense',       type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5240', name: 'Internet Expense',        type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5250', name: 'Bank Charges',            type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5260', name: 'Interest Expense',        type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5270', name: 'Depreciation Expense',    type: 'Expense', normal: 'debit', group: 'Non-Cash Expense' },
  { code: '5280', name: 'Bad Debts',               type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5290', name: 'Tax Expense',             type: 'Expense', normal: 'debit', group: 'Operating Expense' },
  { code: '5300', name: 'Miscellaneous Expense',   type: 'Expense', normal: 'debit', group: 'Operating Expense' }
];

/* ---------- LOOKUP HELPERS ---------- */
const COA_BY_NAME = {};
CHART_OF_ACCOUNTS.forEach(a => { COA_BY_NAME[a.name] = a; });

function getAccount(name) {
  return COA_BY_NAME[name] || null;
}

function getAccountType(name) {
  const acc = getAccount(name);
  return acc ? acc.type : 'Expense'; // unknown → treat as expense
}

function isDebitNormal(name) {
  const acc = getAccount(name);
  return acc ? acc.normal === 'debit' : true;
}

/* ============================================================
   CATEGORY REGISTRY
   Each category auto-generates a double-entry posting rule.
   Built-in + custom (from settings).
   ============================================================ */

const BUILTIN_CATEGORIES = [
  /* ---------- SALES ---------- */
  { name: 'Cash Sales',           group: 'Sales', type: 'sale',    debit: 'Cash',                   credit: 'Sales Revenue' },
  { name: 'Credit Sales',         group: 'Sales', type: 'sale',    debit: 'Accounts Receivable',    credit: 'Sales Revenue' },
  { name: 'Sales Returns',        group: 'Sales', type: 'sale',    debit: 'Sales Returns',          credit: 'Cash' },
  { name: 'Sales Discounts',      group: 'Sales', type: 'sale',    debit: 'Sales Discounts',        credit: 'Cash' },
  { name: 'Sales Allowances',     group: 'Sales', type: 'sale',    debit: 'Sales Allowances',       credit: 'Cash' },

  /* ---------- PURCHASES ---------- */
  { name: 'Cash Purchases',       group: 'Purchases', type: 'purchase', debit: 'Purchases',            credit: 'Cash' },
  { name: 'Credit Purchases',     group: 'Purchases', type: 'purchase', debit: 'Purchases',            credit: 'Accounts Payable' },
  { name: 'Purchase Returns',     group: 'Purchases', type: 'purchase', debit: 'Cash',                 credit: 'Purchase Returns' },
  { name: 'Purchase Discounts',   group: 'Purchases', type: 'purchase', debit: 'Cash',                 credit: 'Purchase Discounts' },
  { name: 'Purchase Allowances',  group: 'Purchases', type: 'purchase', debit: 'Cash',                 credit: 'Purchase Allowances' },

  /* ---------- INCOME ---------- */
  { name: 'Other Income',         group: 'Income', type: 'income', debit: 'Cash',                     credit: 'Other Income' },
  { name: 'Rent Received',        group: 'Income', type: 'income', debit: 'Cash',                     credit: 'Rent Income' },
  { name: 'Commission Received',  group: 'Income', type: 'income', debit: 'Cash',                     credit: 'Commission Income' },
  { name: 'Interest Received',    group: 'Income', type: 'income', debit: 'Cash',                     credit: 'Interest Income' },
  { name: 'Discount Received',    group: 'Income', type: 'income', debit: 'Cash',                     credit: 'Discount Received' },
  { name: 'Service Revenue',      group: 'Income', type: 'income', debit: 'Cash',                     credit: 'Service Revenue' },

  /* ---------- EXPENSES ---------- */
  { name: 'Rent Expense',         group: 'Expenses', type: 'expense', debit: 'Rent Expense',           credit: 'Cash' },
  { name: 'Wages',                group: 'Expenses', type: 'expense', debit: 'Wages Expense',          credit: 'Cash' },
  { name: 'Salaries',             group: 'Expenses', type: 'expense', debit: 'Salaries Expense',       credit: 'Cash' },
  { name: 'Electricity',          group: 'Expenses', type: 'expense', debit: 'Electricity Expense',    credit: 'Cash' },
  { name: 'Water',                group: 'Expenses', type: 'expense', debit: 'Water Expense',          credit: 'Cash' },
  { name: 'Insurance',            group: 'Expenses', type: 'expense', debit: 'Insurance Expense',      credit: 'Cash' },
  { name: 'Advertising',          group: 'Expenses', type: 'expense', debit: 'Advertising Expense',    credit: 'Cash' },
  { name: 'Transport',            group: 'Expenses', type: 'expense', debit: 'Transport Expense',      credit: 'Cash' },
  { name: 'Bus Fare',             group: 'Expenses', type: 'expense', debit: 'Bus Fare Expense',       credit: 'Cash' },
  { name: 'Carriage Inwards',     group: 'Expenses', type: 'expense', debit: 'Carriage Inward',        credit: 'Cash' },
  { name: 'Carriage Outwards',    group: 'Expenses', type: 'expense', debit: 'Carriage Outward',       credit: 'Cash' },
  { name: 'Stationery',           group: 'Expenses', type: 'expense', debit: 'Stationery Expense',     credit: 'Cash' },
  { name: 'Repairs',              group: 'Expenses', type: 'expense', debit: 'Repairs Expense',        credit: 'Cash' },
  { name: 'Fuel',                 group: 'Expenses', type: 'expense', debit: 'Fuel Expense',           credit: 'Cash' },
  { name: 'Telephone',            group: 'Expenses', type: 'expense', debit: 'Telephone Expense',      credit: 'Cash' },
  { name: 'Internet',             group: 'Expenses', type: 'expense', debit: 'Internet Expense',       credit: 'Cash' },
  { name: 'Bank Charges',         group: 'Expenses', type: 'expense', debit: 'Bank Charges',           credit: 'Cash' },
  { name: 'Interest Paid',        group: 'Expenses', type: 'expense', debit: 'Interest Expense',       credit: 'Cash' },
  { name: 'Depreciation',         group: 'Expenses', type: 'expense', debit: 'Depreciation Expense',   credit: 'Accumulated Depreciation' },
  { name: 'Bad Debts',            group: 'Expenses', type: 'expense', debit: 'Bad Debts',              credit: 'Accounts Receivable' },
  { name: 'Tax Expense',          group: 'Expenses', type: 'expense', debit: 'Tax Expense',            credit: 'Cash' },

  /* ---------- CAPITAL / EQUITY ---------- */
  { name: 'Capital',              group: 'Capital', type: 'journal', debit: 'Cash',                     credit: 'Capital' },
  { name: 'Drawings',             group: 'Capital', type: 'journal', debit: 'Drawings',                 credit: 'Cash' },
  { name: 'Opening Balance',      group: 'Capital', type: 'journal', debit: 'Cash',                     credit: 'Opening Balance Equity' },

  /* ---------- ASSETS ---------- */
  { name: 'Bank Deposit',         group: 'Assets', type: 'journal', debit: 'Bank',                      credit: 'Cash' },
  { name: 'Bank Withdrawal',      group: 'Assets', type: 'journal', debit: 'Cash',                      credit: 'Bank' },
  { name: 'Purchase Furniture',   group: 'Assets', type: 'journal', debit: 'Furniture',                 credit: 'Cash' },
  { name: 'Purchase Equipment',   group: 'Assets', type: 'journal', debit: 'Equipment',                 credit: 'Cash' },
  { name: 'Purchase Vehicle',     group: 'Assets', type: 'journal', debit: 'Motor Vehicles',            credit: 'Cash' },
  { name: 'Purchase Building',    group: 'Assets', type: 'journal', debit: 'Buildings',                 credit: 'Cash' },
  { name: 'Purchase Land',        group: 'Assets', type: 'journal', debit: 'Land',                      credit: 'Cash' },
  { name: 'Opening Stock',        group: 'Assets', type: 'journal', debit: 'Opening Stock',             credit: 'Opening Balance Equity' },
  { name: 'Closing Stock',        group: 'Assets', type: 'journal', debit: 'Inventory',                 credit: 'Opening Stock' },

  /* ---------- LIABILITIES ---------- */
  { name: 'Loan Received',        group: 'Liabilities', type: 'journal', debit: 'Cash',                 credit: 'Loan' },
  { name: 'Loan Repayment',       group: 'Liabilities', type: 'journal', debit: 'Loan',                 credit: 'Cash' },
  { name: 'Debtor Payment',       group: 'Liabilities', type: 'journal', debit: 'Cash',                 credit: 'Accounts Receivable' },
  { name: 'Creditor Payment',     group: 'Liabilities', type: 'journal', debit: 'Accounts Payable',     credit: 'Cash' }
];

let CUSTOM_CATEGORIES = []; // loaded from DB settings

function allCategories() {
  return [...BUILTIN_CATEGORIES, ...CUSTOM_CATEGORIES];
}

function findCategory(name) {
  return allCategories().find(c => c.name === name);
}

function groupCategories(cats) {
  const groups = {};
  cats.forEach(c => {
    const g = c.group || 'Other';
    if (!groups[g]) groups[g] = [];
    groups[g].push(c);
  });
  return groups;
}

/* ============================================================
   ACCOUNTING ENGINE
   Posting, reversing, correcting, validating.
   ============================================================ */

const Accounting = {

  /* ---------- BUILD ENTRIES FROM CATEGORY ---------- */
  /**
   * Given a category and form fields, produce journal lines:
   *   [{ account, debit, credit, description }]
   * Returns null if cannot build.
   */
  buildEntries(categoryName, amount, payMethod, extras = {}) {
    const cat = findCategory(categoryName);
    if (!cat) return null;
    amount = r2(amount);
    if (amount <= 0) return null;

    let debitAcc = cat.debit;
    let creditAcc = cat.credit;

    /* ---- Payment method adjustments ---- */
    const pay = normalizePayMethod(payMethod);

    // If category expects Cash but user pays by bank/mobile, swap to Bank
    if (debitAcc === 'Cash' && ['bank','mpesa','tigopesa','airtel','halopesa'].includes(pay)) debitAcc = 'Bank';
    if (creditAcc === 'Cash' && ['bank','mpesa','tigopesa','airtel','halopesa'].includes(pay)) creditAcc = 'Bank';

    // Cash sale by credit → AR
    if (cat.name === 'Cash Sales' && pay === 'credit') debitAcc = 'Accounts Receivable';
    // Cash purchase by credit → AP
    if (cat.name === 'Cash Purchases' && pay === 'credit') creditAcc = 'Accounts Payable';

    // Sales return on credit → reduce AR (not cash)
    if (cat.name === 'Sales Returns' && pay === 'credit') creditAcc = 'Accounts Receivable';
    // Purchase return on credit → reduce AP
    if (cat.name === 'Purchase Returns' && pay === 'credit') debitAcc = 'Accounts Payable';

    // Debtor payment in cash/bank
    if (cat.name === 'Debtor Payment' && ['bank','mpesa','tigopesa','airtel','halopesa'].includes(pay)) debitAcc = 'Bank';

    // Creditor payment in bank
    if (cat.name === 'Creditor Payment' && ['bank','mpesa','tigopesa','airtel','halopesa'].includes(pay)) creditAcc = 'Bank';

    /* ---- Same account Dr & Cr is invalid (zero journal) ---- */
    if (debitAcc === creditAcc) {
      // Fall back: use Bank if Cash was duplicated, else fail
      if (debitAcc === 'Cash') debitAcc = 'Bank';
      else if (creditAcc === 'Cash') creditAcc = 'Bank';
      else return null;
    }

    return [
      { account: debitAcc,  debit: amount, credit: 0,      description: extras.description || cat.name },
      { account: creditAcc, debit: 0,      credit: amount, description: extras.description || cat.name }
    ];
  },

  /* ---------- VALIDATE ENTRIES ---------- */
  validateEntries(entries) {
    if (!Array.isArray(entries) || entries.length < 2) {
      return { ok: false, error: 'Journal must have at least 2 lines' };
    }
    let td = 0, tc = 0;
    for (const e of entries) {
      if (!e.account) return { ok: false, error: 'Missing account' };
      if (e.debit < 0 || e.credit < 0) return { ok: false, error: 'Negative amounts not allowed' };
      if (e.debit > 0 && e.credit > 0) return { ok: false, error: 'A line cannot have both debit and credit' };
      if (e.debit === 0 && e.credit === 0) return { ok: false, error: 'Empty line' };
      td += num(e.debit);
      tc += num(e.credit);
    }
    td = r2(td); tc = r2(tc);
    if (Math.abs(td - tc) > 0.005) {
      return { ok: false, error: `Debits (${fmt(td)}) ≠ Credits (${fmt(tc)})` };
    }
    return { ok: true, totalDebit: td, totalCredit: tc };
  },

  /* ---------- POST TRANSACTION ---------- */
  /**
   * Atomic posting: creates transaction + journal_entries + stock movements
   * + optional COGS posting, all in one DB transaction.
   * Returns the created transaction.
   */
  async post(txData) {
    Auth.require('create', 'transaction');

    const biz = await DB.get('businesses', txData.bizId);
    if (!biz) throw new Error('Business not found');

    const amount = r2(txData.amount);
    if (amount <= 0) throw new Error('Amount must be positive');

    // Build entries
    const entries = this.buildEntries(
      txData.category, amount, txData.payMethod,
      { description: txData.description }
    );
    if (!entries) throw new Error('Cannot build journal for this category');

    const validation = this.validateEntries(entries);
    if (!validation.ok) throw new Error(validation.error);

    // Prepare transaction object
    const txId = uid();
    const now = new Date().toISOString();
    const tx = {
      id: txId,
      bizId: txData.bizId,
      date: txData.date || today(),
      ref: txData.ref || '',
      description: txData.description || '',
      amount,
      category: txData.category,
      type: (findCategory(txData.category) || {}).type || 'journal',
      payMethod: normalizePayMethod(txData.payMethod),
      customer: txData.customer || '',
      supplier: txData.supplier || '',
      invoice: txData.invoice || '',
      due: txData.due || '',
      notes: txData.notes || '',
      productId: txData.productId || null,
      attachmentIds: txData.attachmentIds || [],
      status: 'posted',
      reverses: null,
      reversedBy: null,
      createdAt: now,
      createdBy: Auth.current().id,
      updatedAt: now,
      syncState: 'local'
    };

    // Prepare journal entries
    const jeRows = entries.map(e => ({
      id: uid(),
      txId,
      bizId: txData.bizId,
      date: tx.date,
      account: e.account,
      debit: r2(e.debit),
      credit: r2(e.credit),
      description: e.description || tx.description,
      ref: tx.ref,
      status: 'posted',
      createdAt: now
    }));

    // Prepare stock movements (if product involved)
    const stockOps = [];
    const cogsOps = [];

    if (txData.productId && (tx.type === 'sale' || tx.type === 'purchase')) {
      const product = await DB.get('products', txData.productId);
      if (!product) throw new Error('Product not found');

      if (tx.type === 'sale') {
        // Reduce stock
        const qty = num(txData.quantity) || 1;
        if (product.qty < qty) throw new Error('Insufficient stock');
        const newQty = product.qty - qty;
        const sm = {
          id: uid(), bizId: tx.bizId, productId: product.id,
          date: tx.date, type: 'out', qty, txId,
          balanceAfter: newQty,
          costAtSale: r2(product.buy),
          createdAt: now
        };
        stockOps.push({ type: 'put', store: 'products', data: { ...product, qty: newQty } });
        stockOps.push({ type: 'put', store: 'stock_movements', data: sm });

        // COGS = qty × buying price
        const cogs = r2(qty * product.buy);
        if (cogs > 0) {
          cogsOps.push({
            id: uid(), txId, bizId: tx.bizId, date: tx.date,
            account: 'Cost of Goods Sold', debit: cogs, credit: 0,
            description: `COGS: ${qty} × ${product.name}`, ref: tx.ref,
            status: 'posted', createdAt: now
          });
          cogsOps.push({
            id: uid(), txId, bizId: tx.bizId, date: tx.date,
            account: 'Inventory', debit: 0, credit: cogs,
            description: `COGS: ${qty} × ${product.name}`, ref: tx.ref,
            status: 'posted', createdAt: now
          });
        }
      } else if (tx.type === 'purchase') {
        // Increase stock
        const qty = num(txData.quantity) || 1;
        const newQty = product.qty + qty;
        const sm = {
          id: uid(), bizId: tx.bizId, productId: product.id,
          date: tx.date, type: 'in', qty, txId,
          balanceAfter: newQty,
          costAtPurchase: r2(product.buy),
          createdAt: now
        };
        stockOps.push({ type: 'put', store: 'products', data: { ...product, qty: newQty } });
        stockOps.push({ type: 'put', store: 'stock_movements', data: sm });
      }
    }

    // Build the atomic operation list
    const allJEs = [...jeRows, ...cogsOps];
    // Validate COGS balance too
    if (cogsOps.length) {
      const cv = this.validateEntries([
        { account: 'Cost of Goods Sold', debit: cogsOps[0].debit, credit: 0 },
        { account: 'Inventory', debit: 0, credit: cogsOps[1].credit }
      ]);
      if (!cv.ok) throw new Error('COGS journal invalid: ' + cv.error);
    }

    const ops = [
      { type: 'put', store: 'transactions', data: tx },
      ...allJEs.map(j => ({ type: 'put', store: 'journal_entries', data: j })),
      ...stockOps
    ];

    await DB.transaction(ops);

    // Enqueue for sync (outside atomic transaction — queue failure not fatal)
    try {
      await DB.enqueueSync('transactions', 'insert', {
        id: tx.id, biz_id: tx.bizId, date: tx.date, ref: tx.ref,
        description: tx.description, amount: tx.amount, category: tx.category,
        type: tx.type, pay_method: tx.payMethod, customer: tx.customer,
        supplier: tx.supplier, invoice: tx.invoice, due: tx.due,
        notes: tx.notes, product_id: tx.productId, status: tx.status
      });
      for (const j of allJEs) {
        await DB.enqueueSync('journal_entries', 'insert', {
          id: j.id, tx_id: j.txId, biz_id: j.bizId, date: j.date,
          account: j.account, debit: j.debit, credit: j.credit,
          description: j.description, ref: j.ref, status: j.status
        });
      }
    } catch (e) { console.warn('Sync enqueue failed:', e); }

    await DB.audit(Auth.current().id, 'tx.post',
      `${tx.category} ${tx.ref} ${fmt(amount)}`, { txId: tx.id, bizId: tx.bizId });

    return tx;
  },

  /* ---------- REVERSE TRANSACTION ---------- */
  /**
   * Creates an equal-and-opposite journal, marks original as reversed.
   * Both the original and its reversal remain in the books (audit trail).
   */
  async reverse(txId, reason) {
    Auth.require('reverse', 'transaction');

    const original = await DB.get('transactions', txId);
    if (!original) throw new Error('Transaction not found');
    if (original.status === 'reversed') throw new Error('Already reversed');

    const origJEs = await DB.getAllByIndex('journal_entries', 'txId', txId);
    if (!origJEs.length) throw new Error('No journal entries found');

    const now = new Date().toISOString();
    const revId = uid();

    // Reversal entries: swap Dr and Cr
    const revJEs = origJEs.map(j => ({
      id: uid(),
      txId: revId,
      bizId: original.bizId,
      date: today(),
      account: j.account,
      debit: r2(j.credit),
      credit: r2(j.debit),
      description: `Reversal: ${j.description}`,
      ref: `REV-${original.ref}`,
      status: 'posted',
      createdAt: now
    }));

    // Validate reversal balances
    const v = this.validateEntries(revJEs);
    if (!v.ok) throw new Error('Reversal invalid: ' + v.error);

    const reversalTx = {
      id: revId,
      bizId: original.bizId,
      date: today(),
      ref: `REV-${original.ref}`,
      description: `Reversal of ${original.ref}: ${reason || 'No reason provided'}`,
      amount: original.amount,
      category: original.category,
      type: 'reversal',
      payMethod: original.payMethod,
      customer: original.customer,
      supplier: original.supplier,
      invoice: original.invoice,
      due: original.due,
      notes: '',
      productId: null,
      attachmentIds: [],
      status: 'posted',
      reverses: txId,
      reversedBy: null,
      createdAt: now,
      createdBy: Auth.current().id,
      updatedAt: now,
      syncState: 'local'
    };

    // Mark original reversed
    const updOriginal = {
      ...original,
      status: 'reversed',
      reversedBy: revId,
      updatedAt: now
    };

    // Mark original JEs as reversed
    const updatedOrigJEs = origJEs.map(j => ({ ...j, status: 'reversed' }));

    const ops = [
      { type: 'put', store: 'transactions', data: updOriginal },
      { type: 'put', store: 'transactions', data: reversalTx },
      ...updatedOrigJEs.map(j => ({ type: 'put', store: 'journal_entries', data: j })),
      ...revJEs.map(j => ({ type: 'put', store: 'journal_entries', data: j }))
    ];

    await DB.transaction(ops);

    try {
      await DB.enqueueSync('transactions', 'update', { id: txId, status: 'reversed', reversed_by: revId });
      await DB.enqueueSync('transactions', 'insert', { id: revId, biz_id: reversalTx.bizId, date: reversalTx.date, ref: reversalTx.ref, status: 'posted' });
      for (const j of revJEs) {
        await DB.enqueueSync('journal_entries', 'insert', {
          id: j.id, tx_id: j.txId, biz_id: j.bizId, date: j.date, account: j.account,
          debit: j.debit, credit: j.credit, description: j.description, ref: j.ref, status: j.status
        });
      }
    } catch (e) { console.warn(e); }

    await DB.audit(Auth.current().id, 'tx.reverse', `${original.ref}: ${reason || ''}`, { txId, revId });
    return reversalTx;
  },

  /* ============================================================
     REPORTING HELPERS
     ============================================================ */

  /* ---------- GET POSTED JOURNAL ENTRIES (with date filter) ---------- */
  async getPostedJEs(bizId, from, to, includeReversed = false) {
    from = from || '0000-01-01';
    to = to || '9999-12-31';
    const all = await DB.getAllByIndex('journal_entries', 'bizId', bizId);
    return all.filter(j => {
      if (j.date < from || j.date > to) return false;
      if (!includeReversed && j.status === 'reversed') return false;
      return true;
    });
  },

  /* ---------- TRIAL BALANCE ---------- */
  async trialBalance(bizId, from, to) {
    const jes = await this.getPostedJEs(bizId, from, to);
    const accs = {};
    for (const j of jes) {
      if (!accs[j.account]) accs[j.account] = { debit: 0, credit: 0 };
      accs[j.account].debit += num(j.debit);
      accs[j.account].credit += num(j.credit);
    }
    const rows = [];
    let totalDr = 0, totalCr = 0;
    for (const name of Object.keys(accs).sort()) {
      const v = accs[name];
      const balance = r2(v.debit - v.credit);
      const dr = balance > 0 ? balance : 0;
      const cr = balance < 0 ? -balance : 0;
      totalDr += dr;
      totalCr += cr;
      rows.push({
        account: name, code: (getAccount(name)||{}).code || '',
        type: getAccountType(name),
        debit: dr, credit: cr, rawBalance: balance
      });
    }
    return {
      rows,
      totalDebit: r2(totalDr),
      totalCredit: r2(totalCr),
      balanced: Math.abs(totalDr - totalCr) < 0.01,
      difference: r2(totalDr - totalCr)
    };
  },

  /* ---------- ACCOUNT BALANCE (for one account) ---------- */
  async accountBalance(bizId, accountName, from, to) {
    const jes = await this.getPostedJEs(bizId, from, to);
    let dr = 0, cr = 0;
    for (const j of jes) {
      if (j.account === accountName) {
        dr += num(j.debit);
        cr += num(j.credit);
      }
    }
    return { debit: r2(dr), credit: r2(cr), balance: r2(dr - cr) };
  },

  /* ---------- INCOME STATEMENT ---------- */
  async incomeStatement(bizId, from, to) {
    const jes = await this.getPostedJEs(bizId, from, to);
    const accBal = {};
    for (const j of jes) {
      if (!accBal[j.account]) accBal[j.account] = 0;
      accBal[j.account] += num(j.debit) - num(j.credit);
    }

    // Revenue accounts (Income type — credit normal → negate)
    const revenue = [];
    const contraRevenue = [];
    const expenses = [];
    const costOfSales = [];

    for (const name of Object.keys(accBal)) {
      const acc = getAccount(name);
      if (!acc) continue;
      const rawBal = accBal[name]; // debit - credit

      if (acc.type === 'Income') {
        // credit normal → revenue = -rawBal
        const val = -rawBal;
        if (Math.abs(val) > 0.001) revenue.push({ account: name, amount: r2(val) });
      } else if (acc.type === 'Contra' && acc.group === 'Contra Revenue') {
        // debit normal → contra revenue = rawBal (reduces revenue)
        if (Math.abs(rawBal) > 0.001) contraRevenue.push({ account: name, amount: r2(rawBal) });
      } else if (acc.type === 'Expense' && acc.group === 'Cost of Sales') {
        if (Math.abs(rawBal) > 0.001) costOfSales.push({ account: name, amount: r2(rawBal) });
      } else if (acc.type === 'Expense') {
        if (Math.abs(rawBal) > 0.001) expenses.push({ account: name, amount: r2(rawBal) });
      }
    }

    const totalRevenue = r2(revenue.reduce((s,r)=>s+r.amount, 0));
    const totalContraRev = r2(contraRevenue.reduce((s,r)=>s+r.amount, 0));
    const netRevenue = r2(totalRevenue - totalContraRev);
    const totalCOGS = r2(costOfSales.reduce((s,r)=>s+r.amount, 0));
    const grossProfit = r2(netRevenue - totalCOGS);
    const totalExpenses = r2(expenses.reduce((s,r)=>s+r.amount, 0));
    const netProfit = r2(grossProfit - totalExpenses);

    return {
      revenue, contraRevenue, costOfSales, expenses,
      totalRevenue, totalContraRevenue: totalContraRev,
      netRevenue, totalCOGS, grossProfit,
      totalExpenses, netProfit,
      isProfit: netProfit >= 0
    };
  },

  /* ---------- BALANCE SHEET ---------- */
  async balanceSheet(bizId, asOf) {
    const jes = await this.getPostedJEs(bizId, '0000-01-01', asOf || '9999-12-31');
    const accBal = {};
    for (const j of jes) {
      if (!accBal[j.account]) accBal[j.account] = 0;
      accBal[j.account] += num(j.debit) - num(j.credit);
    }

    const assets = [], liabilities = [], equity = [];

    for (const name of Object.keys(accBal)) {
      const acc = getAccount(name);
      if (!acc) continue;
      const rawBal = accBal[name]; // debit - credit

      if (acc.type === 'Asset') {
        if (Math.abs(rawBal) > 0.001) assets.push({ account: name, amount: r2(rawBal), group: acc.group });
      } else if (acc.type === 'Contra' && acc.group === 'Fixed Asset') {
        // Accumulated Depreciation — reduce assets
        if (Math.abs(rawBal) > 0.001) assets.push({ account: name, amount: r2(rawBal), group: acc.group });
      } else if (acc.type === 'Liability') {
        // credit normal → liability = -rawBal
        const val = -rawBal;
        if (Math.abs(val) > 0.001) liabilities.push({ account: name, amount: r2(val), group: acc.group });
      } else if (acc.type === 'Equity') {
        // Drawings (debit normal) reduces equity; Capital (credit) increases
        if (acc.normal === 'credit') {
          const val = -rawBal;
          if (Math.abs(val) > 0.001) equity.push({ account: name, amount: r2(val), group: acc.group });
        } else {
          // drawings — show as negative equity
          const val = -rawBal;
          if (Math.abs(val) > 0.001) equity.push({ account: name, amount: r2(val), group: acc.group });
        }
      }
    }

    // Add net profit (current period) to equity — computed from Income Statement
    const is = await this.incomeStatement(bizId, '0000-01-01', asOf || '9999-12-31');
    if (Math.abs(is.netProfit) > 0.001) {
      equity.push({ account: 'Net Profit (Current Period)', amount: is.netProfit, group: 'Retained Earnings' });
    }

    const totalAssets = r2(assets.reduce((s,a)=>s+a.amount, 0));
    const totalLiabilities = r2(liabilities.reduce((s,l)=>s+l.amount, 0));
    const totalEquity = r2(equity.reduce((s,e)=>s+e.amount, 0));

    return {
      assets, liabilities, equity,
      totalAssets, totalLiabilities, totalEquity,
      balanced: Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.5,
      difference: r2(totalAssets - totalLiabilities - totalEquity)
    };
  },

  /* ---------- CASH FLOW STATEMENT (indirect method) ---------- */
  async cashFlow(bizId, from, to) {
    const is = await this.incomeStatement(bizId, from, to);
    const bs = await this.balanceSheet(bizId, to);

    // Non-cash add-backs
    let depreciation = 0;
    const depJE = await this.getPostedJEs(bizId, from, to);
    for (const j of depJE) {
      if (j.account === 'Depreciation Expense') depreciation += num(j.debit);
      if (j.account === 'Bad Debts') depreciation += num(j.debit);
    }

    // Working capital changes (movement in AR, AP, Inventory)
    const prevDate = new Date(from);
    prevDate.setDate(prevDate.getDate() - 1);
    const prev = prevDate.toISOString().slice(0,10);

    const arNow = (await this.accountBalance(bizId, 'Accounts Receivable', '0000-01-01', to)).balance;
    const arPrev = (await this.accountBalance(bizId, 'Accounts Receivable', '0000-01-01', prev)).balance;
    const arChange = arNow - arPrev;

    const apNow = (await this.accountBalance(bizId, 'Accounts Payable', '0000-01-01', to)).balance;
    const apPrev = (await this.accountBalance(bizId, 'Accounts Payable', '0000-01-01', prev)).balance;
    const apChange = apNow - apPrev;

    const invNow = (await this.accountBalance(bizId, 'Inventory', '0000-01-01', to)).balance;
    const invPrev = (await this.accountBalance(bizId, 'Inventory', '0000-01-01', prev)).balance;
    const invChange = invNow - invPrev;

    // Operating cash flow
    const operating = r2(
      is.netProfit
      + depreciation
      - arChange     // AR increase reduces cash
      + apChange     // AP increase adds cash
      - invChange    // Inventory increase reduces cash
    );

    // Investing (fixed asset purchases)
    let investing = 0;
    for (const j of depJE) {
      if (['Furniture','Equipment','Motor Vehicles','Buildings','Land'].includes(j.account)) {
        investing -= num(j.debit);
        investing += num(j.credit);
      }
    }
    investing = r2(investing);

    // Financing (loans, capital, drawings)
    let financing = 0;
    for (const j of depJE) {
      if (j.account === 'Loan') {
        financing += num(j.credit) - num(j.debit);
      } else if (j.account === 'Capital') {
        financing += num(j.credit) - num(j.debit);
      } else if (j.account === 'Drawings') {
        financing -= num(j.debit) - num(j.credit);
      }
    }
    financing = r2(financing);

    const netChange = r2(operating + investing + financing);

    return {
      operating: {
        netProfit: is.netProfit,
        depreciation: r2(depreciation),
        arChange: r2(arChange),
        apChange: r2(apChange),
        invChange: r2(invChange),
        total: operating
      },
      investing: { total: investing, items: [] },
      financing: { total: financing, items: [] },
      netChange,
      openingCash: 0,
      closingCash: r2(netChange)
    };
  },

  /* ---------- CHANGES IN EQUITY ---------- */
  async changesInEquity(bizId, from, to) {
    const openingCapital = (await this.accountBalance(bizId, 'Capital', '0000-01-01', from)).balance;
    const drawings = (await this.accountBalance(bizId, 'Drawings', from, to)).balance;
    const is = await this.incomeStatement(bizId, from, to);

    const opening = -openingCapital; // credit balance → positive
    const netIncome = is.netProfit;
    const ownerDrawings = drawings;  // debit balance
    const closing = r2(opening + netIncome - ownerDrawings);

    return {
      openingCapital: r2(opening),
      netIncome: r2(netIncome),
      drawings: r2(ownerDrawings),
      closingCapital: closing
    };
  },

  /* ---------- LEDGER (per account, chronological) ---------- */
  async ledger(bizId, accountName, from, to) {
    const jes = await this.getPostedJEs(bizId, from, to);
    const rows = jes.filter(j => j.account === accountName)
      .sort((a,b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt));
    let running = 0;
    return rows.map(j => {
      running += num(j.debit) - num(j.credit);
      return {
        date: j.date, ref: j.ref, description: j.description,
        debit: num(j.debit), credit: num(j.credit),
        balance: r2(running)
      };
    });
  },

  /* ---------- DAY BOOKS ---------- */
  async dayBook(bizId, kind, from, to) {
    const jes = await this.getPostedJEs(bizId, from, to);
    // Map kind → accounts to filter
    const map = {
      sales: { debit: ['Cash','Bank','Accounts Receivable'], credit: ['Sales Revenue'] },
      purchases: { debit: ['Purchases'], credit: ['Cash','Bank','Accounts Payable'] },
      salesReturns: { debit: ['Sales Returns'], credit: ['Cash','Bank','Accounts Receivable'] },
      purchasesReturns: { debit: ['Cash','Bank','Accounts Payable'], credit: ['Purchase Returns'] },
      cashReceipts: { debit: ['Cash','Bank'], credit: [] },
      cashPayments: { debit: [], credit: ['Cash','Bank'] }
    };
    const rules = map[kind];
    if (!rules) return [];

    // Group JEs by txId
    const byTx = {};
    for (const j of jes) {
      if (!byTx[j.txId]) byTx[j.txId] = [];
      byTx[j.txId].push(j);
    }

    const rows = [];
    for (const txId of Object.keys(byTx)) {
      const lines = byTx[txId];
      const hasDebit = lines.some(l => rules.debit.includes(l.account) && num(l.debit) > 0);
      const hasCredit = rules.credit.length === 0 || lines.some(l => rules.credit.includes(l.account) && num(l.credit) > 0);
      if (hasDebit && hasCredit) {
        const total = lines.reduce((s,l)=>s+num(l.debit), 0);
        rows.push({
          txId,
          date: lines[0].date,
          ref: lines[0].ref,
          description: lines[0].description,
          amount: r2(total),
          lines
        });
      }
    }
    return rows.sort((a,b) => a.date.localeCompare(b.date));
  }
};

/* ============================================================
   STATS (Dashboard summary — computed from journal entries)
   ============================================================ */

const Stats = {
  async compute(bizId, from, to) {
    const is = await Accounting.incomeStatement(bizId, from, to);
    const tb = await Accounting.trialBalance(bizId, from, to);
    const bs = await Accounting.balanceSheet(bizId, to);

    // Extract balances for specific accounts from all-time journal
    const allJEs = await Accounting.getPostedJEs(bizId, '0000-01-01', '9999-12-31');
    const accBal = {};
    for (const j of allJEs) {
      if (!accBal[j.account]) accBal[j.account] = 0;
      accBal[j.account] += num(j.debit) - num(j.credit);
    }

    const cash = accBal['Cash'] || 0;
    const bank = accBal['Bank'] || 0;
    const ar = accBal['Accounts Receivable'] || 0;
    const ap = -(accBal['Accounts Payable'] || 0); // credit normal

    // Inventory value from products
    const products = await DB.getAllByIndex('products', 'bizId', bizId);
    const inventoryValue = products.reduce((s, p) => s + (num(p.qty) * num(p.buy)), 0);

    // Sales & Purchases (period)
    const salesJE = await Accounting.dayBook(bizId, 'sales', from, to);
    const purchasesJE = await Accounting.dayBook(bizId, 'purchases', from, to);
    const sales = salesJE.reduce((s, r) => s + r.amount, 0);
    const purchases = purchasesJE.reduce((s, r) => s + r.amount, 0);

    return {
      income: is.netRevenue,
      expense: is.totalExpenses + is.totalCOGS,
      netProfit: is.netProfit,
      netLoss: is.netProfit < 0 ? -is.netProfit : 0,
      sales: r2(sales),
      purchases: r2(purchases),
      cash: r2(cash),
      bank: r2(bank),
      receivables: r2(ar),
      payables: r2(ap),
      totalAssets: bs.totalAssets,
      totalLiabilities: bs.totalLiabilities,
      inventoryValue: r2(inventoryValue),
      balanced: tb.balanced,
      tb: tb
    };
  }
};
  
/* ============================================================
   UI CONTROLLER — navigation, theme, language, profile
   ============================================================ */

const UI = {
  currentPage: 'dashboard',

  openDrawer() {
    $('drawer').classList.add('open');
    $('overlay').classList.add('show');
  },
  closeDrawer() {
    $('drawer').classList.remove('open');
    $('overlay').classList.remove('show');
  },

  async go(page) {
    this.currentPage = page;
    $$('.page').forEach(p => p.classList.remove('active'));
    const el = $('page-' + page);
    if (el) el.classList.add('active');
    $$('#drawerNav a').forEach(a => a.classList.toggle('active', a.dataset.page === page));
    this.closeDrawer();

    // Render on entry (async — await keeps order)
    try {
      if (page === 'dashboard') await Dash.render();
      if (page === 'businesses') await Biz.render();
      if (page === 'history') await Hist.render();
      if (page === 'entry') await Entry.onEnter();
      if (page === 'books') await Books.render();
      if (page === 'customers') await People.render('customer');
      if (page === 'suppliers') await People.render('supplier');
      if (page === 'inventory') await Inv.render();
      if (page === 'bankrec') await BankRec.render();
      if (page === 'charts') await Charts.render();
      if (page === 'admin') await Admin.render();
      if (page === 'revenue') Rev.calc();
      if (page === 'profile') await this.renderProfile();
      if (page === 'settings') await Settings.load();
    } catch (err) {
      console.error('Page render error:', page, err);
      toast('Error loading page: ' + err.message, 'err');
    }
    window.scrollTo(0, 0);
  },

  async refreshBizChip() {
    const b = await Biz.current();
    $('topBizName').textContent = b ? b.name : '—';
  },

  applyTheme(theme) {
    document.body.classList.toggle('dark', theme === 'dark');
    const sel = $('setTheme');
    if (sel) sel.value = theme || 'light';
  },

  applyLang(lang) {
    applyLanguage(lang);
    const sel = $('setLang');
    if (sel) sel.value = lang;
  },

  async renderProfile() {
    const u = Auth.current();
    if (!u) return;
    const bizCount = (await Biz.mine()).length;
    $('profileCard').innerHTML = `
      <div style="display:flex;align-items:center;gap:12px">
        <div style="width:56px;height:56px;border-radius:50%;background:var(--teal);color:#fff;
          display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700">
          ${esc((u.name||'?').charAt(0).toUpperCase())}
        </div>
        <div>
          <div style="font-weight:700;font-size:16px">${esc(u.name)}</div>
          <div class="small">${esc(u.email)}</div>
          <div class="mt-1"><span class="badge ${ROLES[u.role]?.color || 'grey'}">${esc(u.role)}</span></div>
        </div>
      </div>
      <div class="mt-2 small">Businesses owned: <strong>${bizCount}</strong></div>
      <div class="small">Member since: ${fmtDate((u.createdAt||'').slice(0,10))}</div>
      <div class="btn-row mt-2">
        <button class="btn ghost" onclick="Auth.changePasswordUI()">🔑 Change Password</button>
        <button class="btn ghost" onclick="UI.share(event)">🔗 Share App</button>
        <button class="btn danger" onclick="Auth.logoutUI(event)">Logout</button>
      </div>
    `;
  },

  share(e) {
    if (e) e.preventDefault();
    const url = location.href;
    const data = { title: 'Money Tracker 360', text: 'Multi-business accounting system', url };
    if (navigator.share) {
      navigator.share(data).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => toast('Link copied ✓', 'ok')).catch(() => toast(url));
    } else {
      toast(url);
    }
  },

  showSystemInfo() {
    openModal(`
      <h3>System Info</h3>
      <table class="compact">
        <tr><td>App</td><td>${CONFIG.APP_NAME}</td></tr>
        <tr><td>Version</td><td>${CONFIG.VERSION}</td></tr>
        <tr><td>IndexedDB</td><td>${'indexedDB' in window ? '✓ Available' : '✗ Missing'}</td></tr>
        <tr><td>Web Crypto</td><td>${crypto?.subtle ? '✓ Available' : '✗ Missing'}</td></tr>
        <tr><td>Storage est.</td><td>${navigator.storage?.estimate ? 'Querying…' : 'N/A'}</td></tr>
        <tr><td>Session</td><td>${Auth.isLoggedIn() ? Auth.current().email : 'Not logged in'}</td></tr>
        <tr><td>Currency</td><td>${CONFIG.DEFAULT_CURRENCY}</td></tr>
        <tr><td>Supabase</td><td>${CONFIG.SUPABASE_URL ? '✓ Configured' : '○ Not configured'}</td></tr>
      </table>
      <div class="modal-actions"><button class="btn" onclick="closeModal()">Close</button></div>
    `);
    if (navigator.storage?.estimate) {
      navigator.storage.estimate().then(est => {
        const used = (est.usage / 1024 / 1024).toFixed(1) + ' MB';
        const quota = (est.quota / 1024 / 1024).toFixed(0) + ' MB';
        const tr = document.querySelector('#modalBox table tr:nth-child(5) td:last-child');
        if (tr) tr.textContent = `${used} of ${quota}`;
      }).catch(()=>{});
    }
  }
};

/* ============================================================
   DASHBOARD
   ============================================================ */
const Dash = {
  range: 'month',
  from: null, to: null,

  setRange(r) {
    this.range = r;
    $$('#dashFilters .pill').forEach(p => p.classList.toggle('active', p.dataset.range === r));
    $('dashCustomRange').classList.toggle('hidden', r !== 'custom');
    if (r !== 'custom') this.render();
  },

  applyCustom() {
    const f = $('dashFrom').value, t = $('dashTo').value;
    if (!f || !t) return toast('Select both dates', 'err');
    this.from = f; this.to = t;
    this.render();
  },

  dates() {
    const now = new Date();
    const y = now.getFullYear(), m = now.getMonth();
    const iso = d => d.toISOString().slice(0,10);
    switch(this.range) {
      case 'today':     return { from: iso(now), to: iso(now) };
      case 'yesterday': { const d = new Date(now); d.setDate(d.getDate()-1); return { from: iso(d), to: iso(d) }; }
      case 'week':      { const d = new Date(now); d.setDate(d.getDate()-6); return { from: iso(d), to: iso(now) }; }
      case 'lastWeek':  { const e = new Date(now); e.setDate(e.getDate()-7); const s = new Date(e); s.setDate(s.getDate()-6); return { from: iso(s), to: iso(e) }; }
      case 'month':     return { from: isoLocal(new Date(y,m,1)), to: isoLocal(new Date(y,m+1,0)) };
      case 'lastMonth': return { from: isoLocal(new Date(y,m-1,1)), to: isoLocal(new Date(y,m,0)) };
      case 'year':      return { from: `${y}-01-01`, to: `${y}-12-31` };
      case 'lastYear':  return { from: `${y-1}-01-01`, to: `${y-1}-12-31` };
      case 'custom':    return { from: this.from || '0000-01-01', to: this.to || '9999-12-31' };
      default:          return { from: '0000-01-01', to: '9999-12-31' };
    }
  },

  async render() {
    const b = await Biz.current();
    const label = $('dashBizLabel');
    if (!b) {
      label.textContent = t('msg.noBiz');
      $('dashStats').innerHTML = `<div class="card empty"><div class="big">🏢</div>${t('msg.selectBiz')}</div>`;
      return;
    }
    label.textContent = `${b.name} • ${b.currency}`;
    const { from, to } = this.dates();
    const s = await Stats.compute(b.id, from, to);
    const stats = [
      [t('dash.totalIncome'), s.income, 'pos'],
      [t('dash.totalExpense'), s.expense, ''],
      [t('dash.netProfit'), s.netProfit > 0 ? s.netProfit : 0, 'pos'],
      [t('dash.netLoss'), s.netLoss, s.netLoss > 0 ? 'neg' : ''],
      [t('dash.totalSales'), s.sales, 'teal'],
      [t('dash.totalPurchases'), s.purchases, ''],
      [t('dash.cash'), s.cash, ''],
      [t('dash.bank'), s.bank, ''],
      [t('dash.receivables'), s.receivables, ''],
      [t('dash.payables'), s.payables, ''],
      [t('dash.totalAssets'), s.totalAssets, 'teal'],
      [t('dash.totalLiabilities'), s.totalLiabilities, ''],
      [t('dash.inventoryValue'), s.inventoryValue, 'teal']
    ];
    $('dashStats').innerHTML = stats.map(([l,v,c]) =>
      `<div class="stat ${c}"><div class="label">${esc(l)}</div><div class="value">${cur()} ${fmt(v)}</div></div>`
    ).join('');

    // Trial balance warning
    if (!s.balanced) {
      $('dashStats').insertAdjacentHTML('afterbegin',
        `<div class="card" style="background:rgba(220,38,38,.1);border-color:var(--red);margin-bottom:14px">
          <strong>⚠️ Books out of balance:</strong> difference ${cur()} ${fmt(s.tb.difference)}
        </div>`);
    }

    this.drawChart(b.id);
  },

  async drawChart(bizId) {
    const ctx = $('dashChart');
    if (!ctx) return;
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      days.push(isoLocal(d));
    }
    const allJEs = await Accounting.getPostedJEs(bizId, days[0], days[6]);
    const incByDay = days.map(day => {
      let t = 0;
      for (const j of allJEs) if (j.date === day && ['Sales Revenue','Service Revenue','Rent Income','Commission Income','Interest Income','Other Income'].includes(j.account)) t += num(j.credit) - num(j.debit);
      return t;
    });
    const expByDay = days.map(day => {
      let t = 0;
      for (const j of allJEs) if (j.date === day && getAccountType(j.account) === 'Expense') t += num(j.debit) - num(j.credit);
      return t;
    });
    if (window._dashChart) try { window._dashChart.destroy(); } catch {}
    window._dashChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: days.map(d => d.slice(5)),
        datasets: [
          { label: t('dash.totalIncome'), data: incByDay, backgroundColor: '#16A34A' },
          { label: t('dash.totalExpense'), data: expByDay, backgroundColor: '#DC2626' }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }
};

/* ============================================================
   CURRENCY HELPER (reads from current business)
   ============================================================ */
async function curAsync() {
  const b = await Biz.current();
  return b ? b.currency : CONFIG.DEFAULT_CURRENCY;
}
function cur() {
  return (Biz._currentBiz && Biz._currentBiz.currency) || CONFIG.DEFAULT_CURRENCY;
}

/* ============================================================
   BUSINESSES
   ============================================================ */
const Biz = {
  _currentBiz: null,

  async current() {
    const curId = await DB.getSetting('currentBizId', null);
    if (!curId) { this._currentBiz = null; return null; }
    const b = await DB.get('businesses', curId);
    this._currentBiz = b;
    return b;
  },

  async mine() {
    const u = Auth.current();
    if (!u) return [];
    if (u.role === 'Super Admin') return DB.getAll('businesses');
    return DB.getAllByIndex('businesses', 'ownerId', u.id);
  },

  async active() {
    const all = await this.mine();
    return all.filter(b => !b.archived);
  },

  async switch(id) {
    const b = await DB.get('businesses', id);
    if (!b) return;
    await DB.setSetting('currentBizId', id);
    this._currentBiz = b;
    await UI.refreshBizChip();
    toast('Switched: ' + b.name, 'ok');
    await UI.go('dashboard');
  },

  openForm(id) {
    const editing = id || null;
    const loadAndShow = async () => {
      let b = { name:'', type:'Retail', currency:'TZS', location:'', address:'', phone:'', email:'', openingDate: today(), description:'' };
      if (editing) {
        const existing = await DB.get('businesses', editing);
        if (existing) b = { ...b, ...existing };
      }
      const types = ['Retail','Wholesale','Services','Manufacturing','Restaurant','Agriculture','Other'];
      const currencies = ['TZS','USD','EUR','KES','UGX','GBP'];
      openModal(`
        <h3>${editing ? 'Edit' : 'Add'} Business</h3>
        <div class="form-grid">
          <div class="field full"><label>Business Name <span class="req">*</span></label><input id="bf_name" value="${esc(b.name)}"></div>
          <div class="field"><label>Type</label>
            <select id="bf_type">${types.map(x => `<option ${b.type===x?'selected':''}>${x}</option>`).join('')}</select>
          </div>
          <div class="field"><label>Currency</label>
            <select id="bf_currency">${currencies.map(x => `<option ${b.currency===x?'selected':''}>${x}</option>`).join('')}</select>
          </div>
          <div class="field"><label>Location</label><input id="bf_location" value="${esc(b.location)}"></div>
          <div class="field"><label>Opening Date</label><input type="date" id="bf_date" value="${esc(b.openingDate)}"></div>
          <div class="field full"><label>Address</label><input id="bf_address" value="${esc(b.address)}"></div>
          <div class="field"><label>Phone</label><input id="bf_phone" value="${esc(b.phone)}"></div>
          <div class="field"><label>Email</label><input type="email" id="bf_email" value="${esc(b.email)}"></div>
          <div class="field full"><label>Description</label><textarea id="bf_desc" rows="2">${esc(b.description)}</textarea></div>
        </div>
        <div class="modal-actions">
          <button class="btn grey" onclick="closeModal()">Cancel</button>
          <button class="btn" onclick="Biz.saveForm('${editing||''}')">Save</button>
        </div>
      `);
    };
    loadAndShow();
  },

  async saveForm(id) {
    const name = $('bf_name').value.trim();
    if (!name) return toast('Business name required', 'err');
    const data = {
      name, type: $('bf_type').value, currency: $('bf_currency').value,
      location: $('bf_location').value.trim(),
      openingDate: $('bf_date').value,
      address: $('bf_address').value.trim(),
      phone: $('bf_phone').value.trim(),
      email: $('bf_email').value.trim(),
      description: $('bf_desc').value.trim()
    };
    if (id) {
      const b = await DB.get('businesses', id);
      Object.assign(b, data, { updatedAt: new Date().toISOString() });
      await DB.put('businesses', b);
      await DB.enqueueSync('businesses', 'update', { id, ...data });
      toast(t('msg.saved'), 'ok');
    } else {
      const b = {
        id: uid(), ownerId: Auth.current().id, archived: false,
        createdAt: new Date().toISOString(), ...data
      };
      await DB.put('businesses', b);
      await DB.setSetting('currentBizId', b.id);
      await DB.enqueueSync('businesses', 'insert', { id: b.id, owner_id: b.ownerId, ...data });
      toast('Business created ✓', 'ok');
    }
    await DB.audit(Auth.current().id, 'biz.save', name);
    closeModal();
    await UI.refreshBizChip();
    await this.render();
  },

  async archive(id) {
    const ok = await confirmAsync('Archive this business? Data is retained but hidden.');
    if (!ok) return;
    const b = await DB.get('businesses', id);
    b.archived = true;
    await DB.put('businesses', b);
    await DB.enqueueSync('businesses', 'update', { id, archived: true });
    await this.render();
    await UI.refreshBizChip();
    toast('Archived ✓', 'ok');
  },

  async restore(id) {
    const b = await DB.get('businesses', id);
    b.archived = false;
    await DB.put('businesses', b);
    await this.render();
    toast('Restored ✓', 'ok');
  },

  async del(id) {
    const ok = await confirmAsync('DELETE this business and ALL its transactions, customers, products? This cannot be undone.');
    if (!ok) return;
    showLoading('Deleting…');
    try {
      // Cascade delete
      const tx = await DB.getAllByIndex('transactions', 'bizId', id);
      const jes = await DB.getAllByIndex('journal_entries', 'bizId', id);
      const custs = await DB.getAllByIndex('customers', 'bizId', id);
      const supps = await DB.getAllByIndex('suppliers', 'bizId', id);
      const prods = await DB.getAllByIndex('products', 'bizId', id);
      const sm = await DB.getAllByIndex('stock_movements', 'bizId', id);
      const atts = await DB.getAllByIndex('attachments', 'bizId', id);
      const brs = await DB.getAllByIndex('bank_statement', 'bizId', id);

      for (const x of [...tx, ...jes, ...custs, ...supps, ...prods, ...sm, ...atts, ...brs]) {
        const store = tx.includes(x) ? 'transactions' :
                      jes.includes(x) ? 'journal_entries' :
                      custs.includes(x) ? 'customers' :
                      supps.includes(x) ? 'suppliers' :
                      prods.includes(x) ? 'products' :
                      sm.includes(x) ? 'stock_movements' :
                      atts.includes(x) ? 'attachments' : 'bank_statement';
        await DB.delete(store, x.id);
      }
      await DB.delete('businesses', id);
      const curId = await DB.getSetting('currentBizId', null);
      if (curId === id) {
        const remaining = await this.active();
        await DB.setSetting('currentBizId', remaining[0]?.id || null);
      }
      hideLoading();
      await this.render();
      await UI.refreshBizChip();
      toast('Business deleted ✓', 'ok');
    } catch (err) {
      hideLoading();
      toast('Delete failed: ' + err.message, 'err');
    }
  },

  async render() {
    const list = await this.mine();
    const q = ($('bizSearch')?.value || '').toLowerCase();
    const filtered = list.filter(b => b.name.toLowerCase().includes(q));
    const curId = await DB.getSetting('currentBizId', null);
    const curBusiness = curId ? await DB.get('businesses', curId) : null;

    if (!filtered.length) {
      $('bizList').innerHTML = `<div class="card empty"><div class="big">🏢</div>No businesses yet. Tap "+ Add".</div>`;
    } else {
      $('bizList').innerHTML = filtered.map(b => {
        const isCur = b.id === curId;
        return `
          <div class="card" style="border-left:4px solid ${isCur?'var(--teal)':'var(--border)'}">
            <div style="font-weight:700;font-size:15px">${esc(b.name)}
              ${b.archived ? '<span class="badge warn">Archived</span>' : (isCur ? '<span class="badge ok">Active</span>' : '')}
            </div>
            <div class="small">${esc(b.type)} • ${esc(b.location||'—')} • ${esc(b.currency)}</div>
            <div class="btn-row">
              ${!b.archived ? `<button class="btn sm" onclick="Biz.switch('${b.id}')">${isCur?'✓ Current':'Switch'}</button>` : ''}
              <button class="btn sm ghost" onclick="Biz.openForm('${b.id}')">Edit</button>
              ${b.archived
                ? `<button class="btn sm ghost" onclick="Biz.restore('${b.id}')">Restore</button>`
                : `<button class="btn sm warn" onclick="Biz.archive('${b.id}')">Archive</button>`}
              <button class="btn sm danger" onclick="Biz.del('${b.id}')">Delete</button>
            </div>
          </div>`;
      }).join('');
    }

    // Comparison
    const rows = [];
    for (const b of list) {
      const s = await Stats.compute(b.id);
      rows.push(`<tr>
        <td>${esc(b.name)}${b.archived?' (archived)':''}</td>
        <td class="text-right">${b.currency} ${fmt(s.income)}</td>
        <td class="text-right">${b.currency} ${fmt(s.expense)}</td>
        <td class="text-right ${s.netProfit>=0?'text-green':'text-red'}">${b.currency} ${fmt(s.netProfit)}</td>
      </tr>`);
    }
    $('bizCompare').innerHTML = `
      <thead><tr><th>Business</th><th class="text-right">Income</th><th class="text-right">Expense</th><th class="text-right">Net</th></tr></thead>
      <tbody>${rows.join('') || '<tr><td colspan="4" class="small">No businesses</td></tr>'}</tbody>`;
  }
};

/* ============================================================
   TRANSACTION ENTRY
   ============================================================ */
const Entry = {
  selectedCategory: null,
  selectedFiles: [],

  async onEnter() {
    CUSTOM_CATEGORIES = await DB.getSetting('customCategories', []);
    $('eDate').value = today();
    await this.filterCats();
    await this.preview();
    await this.loadProducts();
  },

  async loadProducts() {
    const b = await Biz.current();
    if (!b) return;
    const products = await DB.getAllByIndex('products', 'bizId', b.id);
    const sel = $('eProduct');
    if (!sel) return;
    sel.innerHTML = '<option value="">— None —</option>' +
      products.map(p => `<option value="${p.id}">${esc(p.name)} (${esc(p.code)||'—'}) — Stock: ${p.qty}</option>`).join('');
  },

  async filterCats() {
    const q = ($('catSearch')?.value || '').toLowerCase();
    const all = allCategories();
    const filtered = q
      ? all.filter(c => c.name.toLowerCase().includes(q) || (c.group||'').toLowerCase().includes(q))
      : all;
    const grouped = groupCategories(filtered);
    let html = '';
    for (const g of Object.keys(grouped).sort()) {
      html += `<div class="cat-group">${esc(g)}</div>`;
      for (const c of grouped[g]) {
        const sel = this.selectedCategory && this.selectedCategory.name === c.name ? 'selected' : '';
        html += `<div class="item ${sel}" onclick="Entry.pick('${esc(c.name)}')">
          <div>
            <div>${esc(c.name)}</div>
            <div class="rule">Dr ${esc(c.debit)} / Cr ${esc(c.credit)}</div>
          </div>
          <span class="tag">${esc(c.type)}</span>
        </div>`;
      }
    }
    $('catList').innerHTML = html || '<div class="item small">No categories. Add one below.</div>';
  },

  async pick(name) {
    this.selectedCategory = findCategory(name);
    $('eCat').value = name;
    $('catSearch').value = name;
    await this.filterCats();
    await this.preview();
  },

  async addCustomPrompt() {
    const name = prompt('New category name:');
    if (!name || !name.trim()) return;
    const group = prompt('Group (Sales / Purchases / Income / Expenses / Capital / Assets / Liabilities):', 'Expenses');
    if (!group) return;
    const type = prompt('Type (income / expense / sale / purchase / journal):', 'expense');
    if (!['income','expense','sale','purchase','journal'].includes(type)) return toast('Invalid type', 'err');
    const debit = prompt('Debit account:', 'Cash');
    const credit = prompt('Credit account:', 'Miscellaneous Expense');
    if (!debit || !credit) return;
    if (findCategory(name)) return toast('Category already exists', 'err');
    const newCat = { name: name.trim(), group: group.trim(), type, debit: debit.trim(), credit: credit.trim(), custom: true };
    CUSTOM_CATEGORIES.push(newCat);
    await DB.setSetting('customCategories', CUSTOM_CATEGORIES);
    await this.filterCats();
    toast('Category added ✓', 'ok');
  },

  async onPayChange() { await this.preview(); },
  async onProductChange() {},

  async preview() {
    const cat = this.selectedCategory;
    const amount = num($('eAmount').value);
    if (!cat || !amount) {
      $('postPreview').innerHTML = `<thead><tr><th>Account</th><th class="text-right">Debit</th><th class="text-right">Credit</th></tr></thead>
        <tbody><tr><td colspan="3" class="small">Select category and enter amount</td></tr></tbody>`;
      return;
    }
    const entries = Accounting.buildEntries(cat.name, amount, $('ePay').value, { description: $('eDesc').value });
    if (!entries) {
      $('postPreview').innerHTML = `<tbody><tr><td class="small text-red">Cannot build journal for this category/payment</td></tr></tbody>`;
      return;
    }
    const totD = entries.reduce((s,e)=>s+num(e.debit),0);
    const totC = entries.reduce((s,e)=>s+num(e.credit),0);
    $('postPreview').innerHTML = `
      <thead><tr><th>Account</th><th class="text-right">Debit</th><th class="text-right">Credit</th></tr></thead>
      <tbody>
        ${entries.map(e=>`<tr><td>${esc(e.account)}</td><td class="text-right">${e.debit?fmt(e.debit):''}</td><td class="text-right">${e.credit?fmt(e.credit):''}</td></tr>`).join('')}
        <tr style="font-weight:700;background:var(--grey)"><td>Totals</td>
          <td class="text-right">${fmt(totD)}</td><td class="text-right">${fmt(totC)}</td></tr>
      </tbody>`;
  },

  async submit(e) {
    e.preventDefault();
    const b = await Biz.current();
    if (!b) return toast(t('msg.selectBiz'), 'err');
    if (!this.selectedCategory) return toast('Select a category', 'err');
    const amount = num($('eAmount').value);
    if (amount <= 0) return toast('Amount must be positive', 'err');

    showLoading('Posting…');
    try {
      // Upload attachments
      const attachmentIds = [];
      const files = $('eFiles').files;
      for (const f of files) {
        if (f.size > CONFIG.ATTACHMENT_MAX_BYTES) {
          toast(`File ${f.name} exceeds 2 MB — skipped`, 'warn');
          continue;
        }
        const attId = uid();
        const att = {
          id: attId, bizId: b.id, txId: null,
          name: f.name, type: f.type, size: f.size, blob: f,
          createdAt: new Date().toISOString()
        };
        await DB.put('attachments', att);
        attachmentIds.push(attId);
      }

      const tx = await Accounting.post({
        bizId: b.id,
        date: $('eDate').value,
        ref: $('eRef').value.trim(),
        description: $('eDesc').value.trim(),
        amount,
        category: this.selectedCategory.name,
        payMethod: $('ePay').value,
        customer: $('eCustomer').value.trim(),
        supplier: $('eSupplier').value.trim(),
        invoice: $('eInvoice').value.trim(),
        due: $('eDue').value,
        notes: $('eNotes').value.trim(),
        productId: $('eProduct').value || null,
        quantity: 1,
        attachmentIds
      });

      // Link attachments to tx
      for (const attId of attachmentIds) {
        const att = await DB.get('attachments', attId);
        if (att) { att.txId = tx.id; await DB.put('attachments', att); }
      }

      hideLoading();
      toast('Transaction posted ✓', 'ok');

      // Reset
      $('entryForm').reset();
      $('eDate').value = today();
      $('eCat').value = '';
      this.selectedCategory = null;
      this.selectedFiles = [];
      $('attachPreview').innerHTML = '';
      await this.filterCats();
      await this.preview();
      await this.loadProducts();
    } catch (err) {
      hideLoading();
      toast('Post failed: ' + err.message, 'err');
      console.error(err);
    }
  }
};

/* ============================================================
   HISTORY
   ============================================================ */
const Hist = {
  showRev: false,

  async render() {
    const b = await Biz.current();
    if (!b) { $('histTable').innerHTML = `<tr><td class="small">${t('msg.selectBiz')}</td></tr>`; return; }
    const q = ($('histSearch')?.value || '').toLowerCase();
    const type = $('histType')?.value || '';
    const from = $('histFrom')?.value || '0000-01-01';
    const to = $('histTo')?.value || '9999-12-31';

    let list = await DB.getAllByIndex('transactions', 'bizId', b.id);
    list = list.filter(t => {
      if (!this.showRev && t.status === 'reversed') return false;
      if (t.date < from || t.date > to) return false;
      if (type && t.type !== type) return false;
      if (q && !(t.description+t.ref+t.category+t.customer+t.supplier).toLowerCase().includes(q)) return false;
      return true;
    }).sort((a,b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

    $('histTable').innerHTML = `
      <thead><tr><th>Date</th><th>Ref</th><th>Category</th><th>Description</th><th class="text-right">Amount</th><th>Status</th><th></th></tr></thead>
      <tbody>${list.length ? list.map(tx => `
        <tr>
          <td>${tx.date}</td>
          <td>${esc(tx.ref)}</td>
          <td><span class="badge info">${esc(tx.category)}</span></td>
          <td>${esc(tx.description)}</td>
          <td class="text-right">${cur()} ${fmt(tx.amount)}</td>
          <td>${tx.status === 'reversed' ? '<span class="badge warn">Reversed</span>' : '<span class="badge ok">Posted</span>'}</td>
          <td>
            ${tx.status !== 'reversed' && Auth.can('reverse','transaction') ? `<button class="btn sm warn" onclick="Hist.reversePrompt('${tx.id}')">Reverse</button>` : ''}
            <button class="btn sm ghost" onclick="Hist.viewDetails('${tx.id}')">View</button>
          </td>
        </tr>`).join('') : `<tr><td colspan="7" class="small">No transactions</td></tr>`}
      </tbody>`;
  },

  showReversed() {
    this.showRev = !this.showRev;
    toast(this.showRev ? 'Showing reversed too' : 'Hiding reversed', 'ok');
    this.render();
  },

  async reversePrompt(id) {
    const reason = prompt('Reason for reversal:');
    if (!reason) return;
    showLoading('Reversing…');
    try {
      await Accounting.reverse(id, reason);
      hideLoading();
      toast('Reversed ✓', 'ok');
      await this.render();
    } catch (err) {
      hideLoading();
      toast(err.message, 'err');
    }
  },

  async viewDetails(id) {
    const tx = await DB.get('transactions', id);
    if (!tx) return;
    const jes = await DB.getAllByIndex('journal_entries', 'txId', id);
    const atts = await DB.getAllByIndex('attachments', 'txId', id);
    openModal(`
      <h3>Transaction: ${esc(tx.ref)}</h3>
      <table class="compact">
        <tr><td>Date</td><td>${tx.date}</td></tr>
        <tr><td>Category</td><td>${esc(tx.category)}</td></tr>
        <tr><td>Amount</td><td>${cur()} ${fmt(tx.amount)}</td></tr>
        <tr><td>Payment</td><td>${esc(tx.payMethod)}</td></tr>
        <tr><td>Description</td><td>${esc(tx.description)}</td></tr>
        ${tx.customer ? `<tr><td>Customer</td><td>${esc(tx.customer)}</td></tr>` : ''}
        ${tx.supplier ? `<tr><td>Supplier</td><td>${esc(tx.supplier)}</td></tr>` : ''}
        <tr><td>Status</td><td>${esc(tx.status)}</td></tr>
      </table>
      <h3 class="mt-2">Journal Entries</h3>
      <table class="compact">
        <thead><tr><th>Account</th><th class="text-right">Debit</th><th class="text-right">Credit</th></tr></thead>
        <tbody>${jes.map(j => `<tr><td>${esc(j.account)}</td><td class="text-right">${j.debit?fmt(j.debit):''}</td><td class="text-right">${j.credit?fmt(j.credit):''}</td></tr>`).join('')}</tbody>
      </table>
      ${atts.length ? `<h3 class="mt-2">Attachments (${atts.length})</h3><div>${atts.map(a => `<span class="attach-chip">📎 ${esc(a.name)}</span>`).join('')}</div>` : ''}
      <div class="modal-actions"><button class="btn" onclick="closeModal()">Close</button></div>
    `);
  },

  async exportCSV() {
    const b = await Biz.current();
    if (!b) return;
    const list = await DB.getAllByIndex('transactions', 'bizId', b.id);
    const rows = [['Date','Ref','Category','Type','Description','Amount','Payment','Status']];
    list.forEach(t => rows.push([t.date, t.ref, t.category, t.type, t.description, t.amount, t.payMethod, t.status]));
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
    downloadText(csv, `transactions-${b.name}.csv`, 'text/csv');
    toast('CSV downloaded ✓', 'ok');
  }
};

/* ============================================================
   BOOKS
   ============================================================ */
const Books = {
  current: 'journal',

  async show(book) {
    this.current = book;
    $$('#booksTabs .tab').forEach(t => t.classList.toggle('active', t.dataset.book === book));
    await this.render();
  },

  async render() {
    const b = await Biz.current();
    if (!b) { $('bookContent').innerHTML = '<p class="small">Select a business.</p>'; return; }
    $('bookAsOf').textContent = 'As of ' + new Date().toLocaleString();
    $('printBizName').textContent = b.name;
    $('printPeriod').textContent = new Date().toLocaleDateString();

    try {
      switch (this.current) {
        case 'journal':   return await this.journal(b.id);
        case 'ledger':    return await this.ledger(b.id);
        case 'trial':     return await this.trial(b.id);
        case 'pl':        return await this.pl(b.id);
        case 'bs':        return await this.bs(b.id);
        case 'cf':        return await this.cf(b.id);
        case 'equity':    return await this.equity(b.id);
        case 'salesJ':    return await this.dayBookRender(b.id, 'sales');
        case 'purchJ':    return await this.dayBookRender(b.id, 'purchases');
        case 'salesRetJ': return await this.dayBookRender(b.id, 'salesReturns');
        case 'purchRetJ': return await this.dayBookRender(b.id, 'purchasesReturns');
        case 'cashRecJ':  return await this.dayBookRender(b.id, 'cashReceipts');
        case 'cashPayJ':  return await this.dayBookRender(b.id, 'cashPayments');
      }
    } catch (err) {
      $('bookContent').innerHTML = `<p class="small text-red">Error: ${esc(err.message)}</p>`;
    }
  },

  async journal(bizId) {
    const list = await Accounting.getPostedJEs(bizId, '0000-01-01', '9999-12-31', true);
    const rows = list.sort((a,b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt))
      .map(j => `<tr><td>${j.date}</td><td>${esc(j.ref)}</td><td>${esc(j.account)}</td><td>${esc(j.description)}</td>
        <td class="text-right">${j.debit?fmt(j.debit):''}</td><td class="text-right">${j.credit?fmt(j.credit):''}</td></tr>`).join('');
    $('bookContent').innerHTML = `
      <table><thead><tr><th>Date</th><th>Ref</th><th>Account</th><th>Description</th><th class="text-right">Debit</th><th class="text-right">Credit</th></tr></thead>
      <tbody>${rows}</tbody></table>`;
  },

  async ledger(bizId) {
    const tb = await Accounting.trialBalance(bizId);
    $('bookContent').innerHTML = `
      <table><thead><tr><th>Code</th><th>Account</th><th>Type</th><th class="text-right">Debit</th><th class="text-right">Credit</th><th class="text-right">Balance</th></tr></thead>
      <tbody>${tb.rows.map(r => `<tr><td>${esc(r.code)}</td><td>${esc(r.account)}</td><td>${esc(r.type)}</td>
        <td class="text-right">${fmt(r.debit)}</td><td class="text-right">${fmt(r.credit)}</td>
        <td class="text-right">${fmt(r.rawBalance)}</td></tr>`).join('')}</tbody></table>`;
  },

  async trial(bizId) {
    const tb = await Accounting.trialBalance(bizId);
    $('bookContent').innerHTML = `
      <table>
        <thead><tr><th>Account</th><th class="text-right">Debit</th><th class="text-right">Credit</th></tr></thead>
        <tbody>${tb.rows.map(r => `<tr><td>${esc(r.account)}</td><td class="text-right">${r.debit?fmt(r.debit):''}</td><td class="text-right">${r.credit?fmt(r.credit):''}</td></tr>`).join('')}</tbody>
        <tfoot>
          <tr><td>TOTAL</td><td class="text-right">${fmt(tb.totalDebit)}</td><td class="text-right">${fmt(tb.totalCredit)}</td></tr>
        </tfoot>
      </table>
      <p class="small mt-1">${tb.balanced ? '<span class="text-green">✓ Balanced</span>' : '<span class="text-red">✗ OUT OF BALANCE: ' + fmt(tb.difference) + '</span>'}</p>`;
  },

  async pl(bizId) {
    const is = await Accounting.incomeStatement(bizId);
    let html = `
      <table>
        <tr><th colspan="2">INCOME STATEMENT / TRADING & P&L</th></tr>
        <tr><td colspan="2" style="background:var(--grey);font-weight:700">REVENUE</td></tr>
        ${is.revenue.map(r => `<tr><td>${esc(r.account)}</td><td class="text-right">${fmt(r.amount)}</td></tr>`).join('')}
        <tr><td><strong>Total Revenue</strong></td><td class="text-right">${fmt(is.totalRevenue)}</td></tr>
        ${is.contraRevenue.map(r => `<tr><td>Less: ${esc(r.account)}</td><td class="text-right">(${fmt(r.amount)})</td></tr>`).join('')}
        <tr><td><strong>Net Revenue</strong></td><td class="text-right">${fmt(is.netRevenue)}</td></tr>
        <tr><td colspan="2" style="background:var(--grey);font-weight:700">COST OF SALES</td></tr>
        ${is.costOfSales.map(r => `<tr><td>${esc(r.account)}</td><td class="text-right">${fmt(r.amount)}</td></tr>`).join('')}
        <tr><td><strong>Total COGS</strong></td><td class="text-right">${fmt(is.totalCOGS)}</td></tr>
        <tr style="font-weight:700;background:var(--grey)"><td>GROSS PROFIT</td><td class="text-right">${fmt(is.grossProfit)}</td></tr>
        <tr><td colspan="2" style="background:var(--grey);font-weight:700">OPERATING EXPENSES</td></tr>
        ${is.expenses.map(r => `<tr><td>${esc(r.account)}</td><td class="text-right">${fmt(r.amount)}</td></tr>`).join('')}
        <tr><td><strong>Total Expenses</strong></td><td class="text-right">${fmt(is.totalExpenses)}</td></tr>
        <tr style="font-weight:700;background:var(--grey)"><td>NET ${is.isProfit?'PROFIT':'LOSS'}</td>
          <td class="text-right ${is.isProfit?'text-green':'text-red'}">${fmt(Math.abs(is.netProfit))}</td></tr>
      </table>`;
    $('bookContent').innerHTML = html;
  },

  async bs(bizId) {
    const bs = await Accounting.balanceSheet(bizId);
    $('bookContent').innerHTML = `
      <table>
        <tr><th colspan="2">BALANCE SHEET</th></tr>
        <tr><td colspan="2" style="background:var(--grey);font-weight:700">ASSETS</td></tr>
        ${bs.assets.map(r => `<tr><td>${esc(r.account)}</td><td class="text-right">${fmt(r.amount)}</td></tr>`).join('')}
        <tr style="font-weight:700"><td>Total Assets</td><td class="text-right">${fmt(bs.totalAssets)}</td></tr>
        <tr><td colspan="2" style="background:var(--grey);font-weight:700">LIABILITIES</td></tr>
        ${bs.liabilities.map(r => `<tr><td>${esc(r.account)}</td><td class="text-right">${fmt(r.amount)}</td></tr>`).join('')}
        <tr style="font-weight:700"><td>Total Liabilities</td><td class="text-right">${fmt(bs.totalLiabilities)}</td></tr>
        <tr><td colspan="2" style="background:var(--grey);font-weight:700">EQUITY</td></tr>
        ${bs.equity.map(r => `<tr><td>${esc(r.account)}</td><td class="text-right">${fmt(r.amount)}</td></tr>`).join('')}
        <tr style="font-weight:700"><td>Total Equity</td><td class="text-right">${fmt(bs.totalEquity)}</td></tr>
        <tr style="font-weight:700;background:var(--grey)"><td>L + E</td><td class="text-right">${fmt(bs.totalLiabilities + bs.totalEquity)}</td></tr>
      </table>
      <p class="small mt-1">${bs.balanced ? '<span class="text-green">✓ Assets = Liabilities + Equity</span>' : '<span class="text-red">✗ Out of balance: ' + fmt(bs.difference) + '</span>'}</p>`;
  },

  async cf(bizId) {
    const cf = await Accounting.cashFlow(bizId, '0000-01-01', '9999-12-31');
    $('bookContent').innerHTML = `
      <table>
        <tr><th colspan="2">CASH FLOW STATEMENT (Indirect)</th></tr>
        <tr><td colspan="2" style="background:var(--grey);font-weight:700">OPERATING ACTIVITIES</td></tr>
        <tr><td>Net Profit</td><td class="text-right">${fmt(cf.operating.netProfit)}</td></tr>
        <tr><td>Add: Depreciation</td><td class="text-right">${fmt(cf.operating.depreciation)}</td></tr>
        <tr><td>Change in AR</td><td class="text-right">${fmt(-cf.operating.arChange)}</td></tr>
        <tr><td>Change in AP</td><td class="text-right">${fmt(cf.operating.apChange)}</td></tr>
        <tr><td>Change in Inventory</td><td class="text-right">${fmt(-cf.operating.invChange)}</td></tr>
        <tr style="font-weight:700"><td>Net Operating</td><td class="text-right">${fmt(cf.operating.total)}</td></tr>
        <tr><td colspan="2" style="background:var(--grey);font-weight:700">INVESTING ACTIVITIES</td></tr>
        <tr><td>Fixed Asset Movements</td><td class="text-right">${fmt(cf.investing.total)}</td></tr>
        <tr><td colspan="2" style="background:var(--grey);font-weight:700">FINANCING ACTIVITIES</td></tr>
        <tr><td>Loans, Capital, Drawings</td><td class="text-right">${fmt(cf.financing.total)}</td></tr>
        <tr style="font-weight:700;background:var(--grey)"><td>NET CHANGE IN CASH</td><td class="text-right">${fmt(cf.netChange)}</td></tr>
      </table>`;
  },

  async equity(bizId) {
    const eq = await Accounting.changesInEquity(bizId, '0000-01-01', '9999-12-31');
    $('bookContent').innerHTML = `
      <table>
        <tr><th colspan="2">STATEMENT OF CHANGES IN EQUITY</th></tr>
        <tr><td>Opening Capital</td><td class="text-right">${fmt(eq.openingCapital)}</td></tr>
        <tr><td>Add: Net Income</td><td class="text-right">${fmt(eq.netIncome)}</td></tr>
        <tr><td>Less: Drawings</td><td class="text-right">(${fmt(eq.drawings)})</td></tr>
        <tr style="font-weight:700;background:var(--grey)"><td>Closing Capital</td><td class="text-right">${fmt(eq.closingCapital)}</td></tr>
      </table>`;
  },

  async dayBookRender(bizId, kind) {
    const rows = await Accounting.dayBook(bizId, kind, '0000-01-01', '9999-12-31');
    $('bookContent').innerHTML = `
      <table><thead><tr><th>Date</th><th>Ref</th><th>Description</th><th class="text-right">Amount</th></tr></thead>
      <tbody>${rows.length ? rows.map(r => `<tr><td>${r.date}</td><td>${esc(r.ref)}</td><td>${esc(r.description)}</td><td class="text-right">${fmt(r.amount)}</td></tr>`).join('') : '<tr><td colspan="4" class="small">None</td></tr>'}</tbody></table>`;
  }
};

/* ============================================================
   PEOPLE (Customers & Suppliers)
   ============================================================ */
const People = {
  openForm(kind) {
    const isCust = kind === 'customer';
    openModal(`
      <h3>Add ${isCust?'Customer':'Supplier'}</h3>
      <div class="form-grid">
        <div class="field full"><label>Name <span class="req">*</span></label><input id="p_name"></div>
        <div class="field"><label>Phone</label><input id="p_phone"></div>
        <div class="field"><label>Email</label><input id="p_email" type="email"></div>
        <div class="field full"><label>Address</label><input id="p_addr"></div>
      </div>
      <div class="modal-actions">
        <button class="btn grey" onclick="closeModal()">Cancel</button>
        <button class="btn" onclick="People.save('${kind}')">Save</button>
      </div>
    `);
  },

  async save(kind) {
    const name = $('p_name').value.trim();
    if (!name) return toast('Name required', 'err');
    const b = await Biz.current();
    if (!b) return toast(t('msg.selectBiz'), 'err');
    const rec = {
      id: uid(), bizId: b.id, name,
      phone: $('p_phone').value.trim(),
      email: $('p_email').value.trim(),
      address: $('p_addr').value.trim(),
      archived: false,
      createdAt: new Date().toISOString()
    };
    const store = kind === 'customer' ? 'customers' : 'suppliers';
    await DB.put(store, rec);
    await DB.enqueueSync(store, 'insert', { id: rec.id, biz_id: b.id, name, phone: rec.phone, email: rec.email });
    closeModal();
    await this.render(kind);
    toast(t('msg.saved'), 'ok');
  },

  async render(kind) {
    const b = await Biz.current();
    if (!b) return;
    const store = kind === 'customer' ? 'customers' : 'suppliers';
    const el = $(kind === 'customer' ? 'custList' : 'suppList');
    const q = ($(kind === 'customer' ? 'custSearch' : 'suppSearch')?.value || '').toLowerCase();
    let list = await DB.getAllByIndex(store, 'bizId', b.id);
    list = list.filter(x => x.name.toLowerCase().includes(q));

    if (!list.length) { el.innerHTML = `<div class="card empty">No ${kind}s yet.</div>`; return; }

    // Compute outstanding for each
    const jes = await Accounting.getPostedJEs(b.id, '0000-01-01', '9999-12-31');
    const outstanding = {};
    for (const j of jes) {
      if (kind === 'customer' && j.account === 'Accounts Receivable') {
        // Need to find tx customer
      }
    }
    // Simpler: compute from transactions
    const txs = await DB.getAllByIndex('transactions', 'bizId', b.id);
    for (const tx of txs) {
      if (tx.status === 'reversed') continue;
      if (kind === 'customer' && tx.customer === list.find(p=>p.name===tx.customer)?.name) {}
    }

    el.innerHTML = list.map(p => {
      let bal = 0;
      for (const tx of txs) {
        if (tx.status === 'reversed') continue;
        if (kind === 'customer' && tx.customer !== p.name) continue;
        if (kind === 'supplier' && tx.supplier !== p.name) continue;
        if (kind === 'customer') {
          if (tx.type === 'sale' && tx.payMethod === 'credit') bal += tx.amount;
          else if (tx.category === 'Sales Returns' && tx.payMethod === 'credit') bal -= tx.amount;
          else if (tx.category === 'Debtor Payment') bal -= tx.amount;
        } else {
          if (tx.type === 'purchase' && tx.payMethod === 'credit') bal += tx.amount;
          else if (tx.category === 'Purchase Returns') bal -= tx.amount;
          else if (tx.category === 'Creditor Payment') bal -= tx.amount;
        }
      }
      return `
        <div class="card">
          <div style="font-weight:700">${esc(p.name)}</div>
          <div class="small">${esc(p.phone||'—')} • ${esc(p.email||'—')}</div>
          <div class="small mt-1">Outstanding: <strong>${b.currency} ${fmt(bal)}</strong></div>
          <div class="btn-row">
            <button class="btn sm danger" onclick="People.del('${kind}','${p.id}')">Delete</button>
          </div>
        </div>`;
    }).join('');
  },

  async del(kind, id) {
    const ok = await confirmAsync('Delete this ' + kind + '?');
    if (!ok) return;
    const store = kind === 'customer' ? 'customers' : 'suppliers';
    await DB.delete(store, id);
    await this.render(kind);
    toast(t('msg.deleted'), 'ok');
  }
};

/* ============================================================
   INVENTORY
   ============================================================ */
const Inv = {
  openForm() {
    openModal(`
      <h3>Add Product</h3>
      <div class="form-grid">
        <div class="field"><label>Code</label><input id="i_code"></div>
        <div class="field"><label>Name <span class="req">*</span></label><input id="i_name"></div>
        <div class="field"><label>Buying Price</label><input type="number" id="i_buy" step="0.01" value="0"></div>
        <div class="field"><label>Selling Price</label><input type="number" id="i_sell" step="0.01" value="0"></div>
        <div class="field"><label>Opening Qty</label><input type="number" id="i_qty" step="1" value="0"></div>
        <div class="field"><label>Reorder Level</label><input type="number" id="i_reorder" step="1" value="5"></div>
      </div>
      <div class="modal-actions">
        <button class="btn grey" onclick="closeModal()">Cancel</button>
        <button class="btn" onclick="Inv.save()">Save</button>
      </div>
    `);
  },

  async save() {
    const b = await Biz.current();
    if (!b) return toast(t('msg.selectBiz'), 'err');
    const name = $('i_name').value.trim();
    if (!name) return toast('Name required', 'err');
    const rec = {
      id: uid(), bizId: b.id,
      code: $('i_code').value.trim(),
      name,
      buy: num($('i_buy').value),
      sell: num($('i_sell').value),
      qty: num($('i_qty').value),
      opening: num($('i_qty').value),
      reorderLevel: num($('i_reorder').value) || 5,
      createdAt: new Date().toISOString()
    };
    await DB.put('products', rec);
    await DB.enqueueSync('products', 'insert', { id: rec.id, biz_id: b.id, code: rec.code, name, buy: rec.buy, sell: rec.sell, qty: rec.qty });
    closeModal();
    await this.render();
    toast(t('msg.saved'), 'ok');
  },

  async render() {
    const b = await Biz.current();
    if (!b) return;
    const q = ($('invSearch')?.value || '').toLowerCase();
    let list = await DB.getAllByIndex('products', 'bizId', b.id);
    list = list.filter(p => p.name.toLowerCase().includes(q) || (p.code||'').toLowerCase().includes(q));

    $('invList').innerHTML = list.length ? list.map(p => {
      const low = p.qty <= (p.reorderLevel || 5);
      return `
        <div class="card">
          <div style="font-weight:700">${esc(p.name)} ${p.code?`<span class="small">(${esc(p.code)})</span>`:''}</div>
          <div class="small">Buy: ${b.currency} ${fmt(p.buy)} • Sell: ${b.currency} ${fmt(p.sell)}</div>
          <div class="small">Qty: <strong>${p.qty}</strong> ${low?'<span class="badge err">LOW</span>':''}</div>
          <div class="btn-row">
            <button class="btn sm" onclick="Inv.adjust('${p.id}',1)">+ Stock In</button>
            <button class="btn sm warn" onclick="Inv.adjust('${p.id}',-1)">- Stock Out</button>
            <button class="btn sm danger" onclick="Inv.del('${p.id}')">Delete</button>
          </div>
        </div>`;
    }).join('') : '<div class="card empty">No products yet.</div>';

    // Summary
    const totalQty = list.reduce((s,p)=>s+p.qty, 0);
    const totalValue = list.reduce((s,p)=>s+p.qty*p.buy, 0);
    const totalSell = list.reduce((s,p)=>s+p.qty*p.sell, 0);
    $('invSummary').innerHTML = `
      <tbody>
        <tr><td>Total Products</td><td class="text-right">${list.length}</td></tr>
        <tr><td>Total Quantity</td><td class="text-right">${fmtInt(totalQty)}</td></tr>
        <tr><td>Inventory Value (cost)</td><td class="text-right">${b.currency} ${fmt(totalValue)}</td></tr>
        <tr><td>Inventory Value (retail)</td><td class="text-right">${b.currency} ${fmt(totalSell)}</td></tr>
      </tbody>`;
  },

  async adjust(id, sign) {
    const p = await DB.get('products', id);
    if (!p) return;
    const qStr = prompt('Quantity:', '1');
    const q = parseInt(qStr, 10);
    if (!q || q < 1) return;
    if (sign < 0 && p.qty - q < 0) return toast('Cannot go negative', 'err');
    const newQty = p.qty + sign * q;
    p.qty = newQty;
    await DB.put('products', p);
    // Log stock movement
    const sm = {
      id: uid(), bizId: p.bizId, productId: p.id,
      date: today(), type: sign > 0 ? 'in' : 'out',
      qty: q, balanceAfter: newQty, note: 'Manual adjustment',
      createdAt: new Date().toISOString()
    };
    await DB.put('stock_movements', sm);
    await this.render();
    toast('Stock updated ✓', 'ok');
  },

  async del(id) {
    const ok = await confirmAsync('Delete this product?');
    if (!ok) return;
    await DB.delete('products', id);
    await this.render();
    toast(t('msg.deleted'), 'ok');
  }
};

/* ============================================================
   BANK RECONCILIATION
   ============================================================ */
const BankRec = {
  async render() {
    const b = await Biz.current();
    if (!b) return;
    $('brDate').value = today();

    // Statement lines
    const lines = await DB.getAllByIndex('bank_statement', 'bizId', b.id);
    lines.sort((a,z) => a.date.localeCompare(z.date));
    $('brTable').innerHTML = `
      <thead><tr><th>Date</th><th>Description</th><th class="text-right">Amount</th><th></th></tr></thead>
      <tbody>${lines.length ? lines.map(l => `
        <tr><td>${l.date}</td><td>${esc(l.description)}</td>
        <td class="text-right ${l.amount>=0?'text-green':'text-red'}">${fmt(l.amount)}</td>
        <td><button class="btn sm danger" onclick="BankRec.delLine('${l.id}')">Del</button></td></tr>`).join('') : '<tr><td colspan="4" class="small">No statement lines</td></tr>'}</tbody>`;

    // Journal bank entries
    const jes = await Accounting.getPostedJEs(b.id, '0000-01-01', '9999-12-31');
    const bankJEs = jes.filter(j => j.account === 'Bank');
    $('brJournal').innerHTML = `
      <thead><tr><th>Date</th><th>Ref</th><th>Description</th><th class="text-right">Dr</th><th class="text-right">Cr</th></tr></thead>
      <tbody>${bankJEs.length ? bankJEs.map(j => `<tr><td>${j.date}</td><td>${esc(j.ref)}</td><td>${esc(j.description)}</td>
        <td class="text-right">${j.debit?fmt(j.debit):''}</td><td class="text-right">${j.credit?fmt(j.credit):''}</td></tr>`).join('') : '<tr><td colspan="5" class="small">No bank transactions</td></tr>'}</tbody>`;
  },

  async addLine() {
    const b = await Biz.current();
    if (!b) return;
    const date = $('brDate').value;
    const description = $('brDesc').value.trim();
    const amount = num($('brAmount').value);
    if (!date || !description || !amount) return toast('All fields required', 'err');
    const rec = { id: uid(), bizId: b.id, date, description, amount, createdAt: new Date().toISOString() };
    await DB.put('bank_statement', rec);
    $('brDesc').value = '';
    $('brAmount').value = '';
    await this.render();
    toast(t('msg.saved'), 'ok');
  },

  async delLine(id) {
    await DB.delete('bank_statement', id);
    await this.render();
  }
};

/* ============================================================
   REVENUE CALCULATOR
   ============================================================ */
const Rev = {
  calc() {
    const d = Math.max(0, num($('revDaily').value));
    const w = Math.max(0, num($('revWeekly').value));
    const m = Math.max(0, num($('revMonthly').value));
    const y = Math.max(0, num($('revYearly').value));
    const dr = d*300, wr = w*2000, mr = m*8000, yr = y*90000;
    $('revDailyOut').textContent = 'TZS ' + fmt(dr);
    $('revWeeklyOut').textContent = 'TZS ' + fmt(wr);
    $('revMonthlyOut').textContent = 'TZS ' + fmt(mr);
    $('revYearlyOut').textContent = 'TZS ' + fmt(yr);
    $('revGrand').textContent = 'TZS ' + fmt(dr+wr+mr+yr);
  }
};

/* ============================================================
   CHARTS
   ============================================================ */
const Charts = {
  async render() {
    const b = await Biz.current();
    if (!b) return;

    // Monthly income vs expenses
    const jes = await Accounting.getPostedJEs(b.id, '0000-01-01', '9999-12-31');
    const months = {};
    for (const j of jes) {
      const m = j.date.slice(0,7);
      months[m] = months[m] || { inc:0, exp:0 };
      if (['Sales Revenue','Service Revenue','Rent Income','Commission Income','Interest Income','Other Income'].includes(j.account)) {
        months[m].inc += num(j.credit) - num(j.debit);
      } else if (getAccountType(j.account) === 'Expense') {
        months[m].exp += num(j.debit) - num(j.credit);
      }
    }
    const labels = Object.keys(months).sort();

    if (window._ch1) try { window._ch1.destroy(); } catch {}
    window._ch1 = new Chart($('chartMonthly'), {
      type: 'line',
      data: { labels, datasets: [
        { label: 'Income', data: labels.map(l => months[l].inc), borderColor: '#16A34A', tension: 0.3, fill: false },
        { label: 'Expenses', data: labels.map(l => months[l].exp), borderColor: '#DC2626', tension: 0.3, fill: false }
      ]},
      options: { responsive: true, maintainAspectRatio: false }
    });

    // Expense breakdown by category
    const txs = await DB.getAllByIndex('transactions', 'bizId', b.id);
    const byCat = {};
    for (const t of txs) {
      if (t.status === 'reversed') continue;
      if (t.type === 'expense' || t.type === 'purchase') {
        byCat[t.category] = (byCat[t.category] || 0) + t.amount;
      }
    }
    if (window._ch2) try { window._ch2.destroy(); } catch {}
    window._ch2 = new Chart($('chartExpenses'), {
      type: 'doughnut',
      data: { labels: Object.keys(byCat), datasets: [{ data: Object.values(byCat),
        backgroundColor: ['#0B1F3A','#14B8A6','#F59E0B','#DC2626','#16A34A','#64748B','#8B5CF6','#EC4899'] }]},
      options: { responsive: true, maintainAspectRatio: false }
    });

    // Business comparison
    const mine = await Biz.mine();
    const nets = [];
    for (const bb of mine) {
      const s = await Stats.compute(bb.id);
      nets.push(s.netProfit);
    }
    if (window._ch3) try { window._ch3.destroy(); } catch {}
    window._ch3 = new Chart($('chartBiz'), {
      type: 'bar',
      data: { labels: mine.map(x => x.name), datasets: [{ label: 'Net Profit', data: nets,
        backgroundColor: nets.map(n => n >= 0 ? '#16A34A' : '#DC2626') }]},
      options: { responsive: true, maintainAspectRatio: false }
    });

    // Profit trend (last 6 months)
    const last6 = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i);
      last6.push(d.toISOString().slice(0,7));
    }
    const profitData = last6.map(m => {
      const mm = months[m] || { inc: 0, exp: 0 };
      return mm.inc - mm.exp;
    });
    if (window._ch4) try { window._ch4.destroy(); } catch {}
    window._ch4 = new Chart($('chartProfit'), {
      type: 'bar',
      data: { labels: last6, datasets: [{ label: 'Net Profit', data: profitData,
        backgroundColor: profitData.map(n => n >= 0 ? '#16A34A' : '#DC2626') }]},
      options: { responsive: true, maintainAspectRatio: false }
    });
  }
};

/* ============================================================
   EXPORT (PDF & Excel)
   ============================================================ */
const Export = {
  _pdfHeader(doc, biz, title) {
    doc.setFontSize(16); doc.text(CONFIG.APP_NAME + ' — ' + title, 14, 18);
    doc.setFontSize(10);
    doc.text('Business: ' + (biz?.name || '—'), 14, 25);
    doc.text('Generated: ' + new Date().toLocaleString(), 14, 30);
  },

  async pdfTable(biz, title, headers, rows, filename) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    this._pdfHeader(doc, biz, title);
    doc.autoTable({
      startY: 36,
      head: [headers],
      body: rows,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [11, 31, 58] }
    });
    doc.save(filename);
  },

  async pdfJournal() {
    const b = await Biz.current();
    if (!b) return toast(t('msg.selectBiz'), 'err');
    const jes = await Accounting.getPostedJEs(b.id, '0000-01-01', '9999-12-31', true);
    const rows = jes.map(j => [j.date, j.ref, j.account, j.description, fmt(j.debit), fmt(j.credit)]);
    await this.pdfTable(b, 'General Journal', ['Date','Ref','Account','Description','Debit','Credit'], rows, `journal-${b.name}.pdf`);
  },

  async pdfLedger() {
    const b = await Biz.current(); if (!b) return;
    const tb = await Accounting.trialBalance(b.id);
    const rows = tb.rows.map(r => [r.code, r.account, r.type, fmt(r.debit), fmt(r.credit), fmt(r.rawBalance)]);
    await this.pdfTable(b, 'General Ledger', ['Code','Account','Type','Debit','Credit','Balance'], rows, `ledger-${b.name}.pdf`);
  },

  async pdfTrialBalance() {
    const b = await Biz.current(); if (!b) return;
    const tb = await Accounting.trialBalance(b.id);
    const rows = tb.rows.map(r => [r.account, r.debit ? fmt(r.debit) : '', r.credit ? fmt(r.credit) : '']);
    rows.push(['TOTAL', fmt(tb.totalDebit), fmt(tb.totalCredit)]);
    await this.pdfTable(b, 'Trial Balance', ['Account','Debit','Credit'], rows, `trial-${b.name}.pdf`);
  },

  async pdfIncomeStatement() {
    const b = await Biz.current(); if (!b) return;
    const is = await Accounting.incomeStatement(b.id);
    const rows = [
      ['Total Revenue', fmt(is.totalRevenue)],
      ['Less: Contra Revenue', '(' + fmt(is.totalContraRevenue) + ')'],
      ['Net Revenue', fmt(is.netRevenue)],
      ['Cost of Sales', '(' + fmt(is.totalCOGS) + ')'],
      ['GROSS PROFIT', fmt(is.grossProfit)],
      ['Operating Expenses', '(' + fmt(is.totalExpenses) + ')'],
      ['NET PROFIT/LOSS', fmt(is.netProfit)]
    ];
    await this.pdfTable(b, 'Income Statement', ['Item','Amount'], rows, `income-${b.name}.pdf`);
  },

  async pdfBalanceSheet() {
    const b = await Biz.current(); if (!b) return;
    const bs = await Accounting.balanceSheet(b.id);
    const rows = [];
    bs.assets.forEach(a => rows.push(['ASSET: ' + a.account, fmt(a.amount)]));
    rows.push(['Total Assets', fmt(bs.totalAssets)]);
    bs.liabilities.forEach(l => rows.push(['LIABILITY: ' + l.account, fmt(l.amount)]));
    rows.push(['Total Liabilities', fmt(bs.totalLiabilities)]);
    bs.equity.forEach(e => rows.push(['EQUITY: ' + e.account, fmt(e.amount)]));
    rows.push(['Total Equity', fmt(bs.totalEquity)]);
    await this.pdfTable(b, 'Balance Sheet', ['Item','Amount'], rows, `balance-${b.name}.pdf`);
  },

  async pdfCashFlow() {
    const b = await Biz.current(); if (!b) return;
    const cf = await Accounting.cashFlow(b.id, '0000-01-01', '9999-12-31');
    const rows = [
      ['Operating Cash Flow', fmt(cf.operating.total)],
      ['Investing Cash Flow', fmt(cf.investing.total)],
      ['Financing Cash Flow', fmt(cf.financing.total)],
      ['Net Change', fmt(cf.netChange)]
    ];
    await this.pdfTable(b, 'Cash Flow Statement', ['Item','Amount'], rows, `cashflow-${b.name}.pdf`);
  },

  async pdfSummary() {
    const b = await Biz.current(); if (!b) return;
    const s = await Stats.compute(b.id);
    const rows = [
      ['Income', fmt(s.income)],
      ['Expense', fmt(s.expense)],
      ['Net Profit', fmt(s.netProfit)],
      ['Cash', fmt(s.cash)],
      ['Bank', fmt(s.bank)],
      ['Receivables', fmt(s.receivables)],
      ['Payables', fmt(s.payables)],
      ['Total Assets', fmt(s.totalAssets)],
      ['Total Liabilities', fmt(s.totalLiabilities)]
    ];
    await this.pdfTable(b, 'Financial Summary', ['Item','Amount'], rows, `summary-${b.name}.pdf`);
  },

  async pdfInventory() {
    const b = await Biz.current(); if (!b) return;
    const prods = await DB.getAllByIndex('products', 'bizId', b.id);
    const rows = prods.map(p => [p.code, p.name, fmt(p.buy), fmt(p.sell), p.qty, fmt(p.qty * p.buy)]);
    await this.pdfTable(b, 'Inventory Report', ['Code','Name','Buy','Sell','Qty','Value'], rows, `inventory-${b.name}.pdf`);
  },

  async pdfBook() {
    // Export current book as PDF
    const b = await Biz.current(); if (!b) return;
    await this.pdfTrialBalance(); // default
  },

  async xlsTransactions() {
    const b = await Biz.current(); if (!b) return;
    const txs = await DB.getAllByIndex('transactions', 'bizId', b.id);
    const rows = txs.map(t => ({ Date:t.date, Ref:t.ref, Category:t.category, Type:t.type, Description:t.description, Amount:t.amount, Payment:t.payMethod, Customer:t.customer, Supplier:t.supplier, Status:t.status }));
    if (!rows.length) return toast('No data', 'err');
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Transactions');
    XLSX.writeFile(wb, `transactions-${b.name}.xlsx`);
  },

  async xlsTrialBalance() {
    const b = await Biz.current(); if (!b) return;
    const tb = await Accounting.trialBalance(b.id);
    const rows = tb.rows.map(r => ({ Account: r.account, Debit: r.debit, Credit: r.credit }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'TrialBalance');
    XLSX.writeFile(wb, `trial-${b.name}.xlsx`);
  },

  async xlsFullBooks() {
    const b = await Biz.current(); if (!b) return;
    const tb = await Accounting.trialBalance(b.id);
    const is = await Accounting.incomeStatement(b.id);
    const bs = await Accounting.balanceSheet(b.id);
    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(tb.rows.map(r => ({ Account: r.account, Debit: r.debit, Credit: r.credit }))), 'TrialBalance');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(is.revenue), 'Revenue');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(is.expenses), 'Expenses');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(bs.assets), 'Assets');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(bs.liabilities), 'Liabilities');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(bs.equity), 'Equity');
    XLSX.writeFile(wb, `fullbooks-${b.name}.xlsx`);
  },

  async xlsInventory() {
    const b = await Biz.current(); if (!b) return;
    const prods = await DB.getAllByIndex('products', 'bizId', b.id);
    const ws = XLSX.utils.json_to_sheet(prods.map(p => ({ Code:p.code, Name:p.name, Buy:p.buy, Sell:p.sell, Qty:p.qty, Value:p.qty*p.buy })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Inventory');
    XLSX.writeFile(wb, `inventory-${b.name}.xlsx`);
  },

  async xlsCustomers() {
    const b = await Biz.current(); if (!b) return;
    const list = await DB.getAllByIndex('customers', 'bizId', b.id);
    const ws = XLSX.utils.json_to_sheet(list.map(c => ({ Name:c.name, Phone:c.phone, Email:c.email, Address:c.address })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Customers');
    XLSX.writeFile(wb, `customers-${b.name}.xlsx`);
  },

  async xlsSuppliers() {
    const b = await Biz.current(); if (!b) return;
    const list = await DB.getAllByIndex('suppliers', 'bizId', b.id);
    const ws = XLSX.utils.json_to_sheet(list.map(s => ({ Name:s.name, Phone:s.phone, Email:s.email, Address:s.address })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Suppliers');
    XLSX.writeFile(wb, `suppliers-${b.name}.xlsx`);
  },

  async xlsBook() {
    await this.xlsTrialBalance();
  }
};

/* ============================================================
   ADMIN
   ============================================================ */
const Admin = {
  async render() {
    const users = await DB.getAll('users');
    $('adminUsers').innerHTML = `
      <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Created</th><th></th></tr></thead>
      <tbody>${users.map(u => `
        <tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td>
        <td><span class="badge ${ROLES[u.role]?.color||'grey'}">${esc(u.role)}</span></td>
        <td>${fmtDate((u.createdAt||'').slice(0,10))}</td>
        <td>${Auth.can('assignRole','user') && u.id !== Auth.current().id ? `
          <button class="btn sm ghost" onclick="Admin.promptRole('${u.id}')">Role</button>
          <button class="btn sm danger" onclick="Admin.delUser('${u.id}')">Del</button>
        ` : ''}</td></tr>`).join('')}</tbody>`;

    // Roles matrix
    $('adminRoles').innerHTML = `
      <thead><tr><th>Role</th><th>Business</th><th>Transaction</th><th>Books</th><th>Users</th><th>Settings</th></tr></thead>
      <tbody>${Object.keys(ROLES).map(rn => {
        const p = ROLES[rn].perms;
        const yn = v => v ? '✓' : '✗';
        return `<tr>
          <td><span class="badge ${ROLES[rn].color}">${rn}</span></td>
          <td>${yn(p.business.create)}/${yn(p.business.read)}/${yn(p.business.delete)}</td>
          <td>${yn(p.transaction.create)}/${yn(p.transaction.read)}/${yn(p.transaction.delete)}</td>
          <td>${yn(p.books.read)}</td>
          <td>${yn(p.user.read)}/${yn(p.user.delete)}</td>
          <td>${yn(p.settings.update)}</td>
        </tr>`;
      }).join('')}</tbody>`;

    // Audit log (last 100)
    const audit = (await DB.getAll('audit')).sort((a,b) => b.ts.localeCompare(a.ts)).slice(0, 100);
    $('auditLog').innerHTML = `
      <thead><tr><th>When</th><th>User</th><th>Action</th><th>Detail</th></tr></thead>
      <tbody>${audit.length ? audit.map(l => `<tr>
        <td class="small">${new Date(l.ts).toLocaleString()}</td>
        <td class="small">${esc(l.userId||'')}</td>
        <td>${esc(l.action)}</td>
        <td class="small">${esc(l.detail)}</td>
      </tr>`).join('') : '<tr><td colspan="4" class="small">No logs</td></tr>'}</tbody>`;
  },

  async promptRole(userId) {
    const roles = Object.keys(ROLES);
    const choice = prompt('Set role to: ' + roles.join(', '));
    if (!choice || !ROLES[choice]) return toast('Invalid role', 'err');
    try {
      await Auth.setUserRole(userId, choice);
      await this.render();
      toast('Role updated ✓', 'ok');
    } catch (e) { toast(e.message, 'err'); }
  },

  async delUser(userId) {
    const ok = await confirmAsync('Delete this user?');
    if (!ok) return;
    try {
      await Auth.deleteUser(userId);
      await this.render();
      toast('Deleted ✓', 'ok');
    } catch (e) { toast(e.message, 'err'); }
  },

  async exportAudit() {
    const audit = await DB.getAll('audit');
    const rows = [['Timestamp','User','Action','Detail']];
    audit.forEach(a => rows.push([a.ts, a.userId, a.action, a.detail]));
    const csv = rows.map(r => r.map(c => `"${String(c||'').replace(/"/g,'""')}"`).join(',')).join('\n');
    downloadText(csv, 'audit-log.csv', 'text/csv');
    toast('Exported ✓', 'ok');
  }
};

/* ============================================================
   SETTINGS
   ============================================================ */
const Settings = {
  async load() {
    const theme = await DB.getSetting('theme', 'light');
    const lang = await DB.getSetting('lang', 'en');
    const currency = await DB.getSetting('currency', 'TZS');
    const finStart = await DB.getSetting('finYearStart', '');
    const finEnd = await DB.getSetting('finYearEnd', '');
    const sbUrl = await DB.getSetting('sbUrl', '');
    const sbKey = await DB.getSetting('sbKey', '');
    UI.applyTheme(theme);
    UI.applyLang(lang);
    $('setTheme').value = theme;
    $('setLang').value = lang;
    $('setCurrency').value = currency;
    $('setFinStart').value = finStart;
    $('setFinEnd').value = finEnd;
    $('setSbUrl').value = sbUrl;
    $('setSbKey').value = sbKey;
  },

  async setTheme(theme) {
    await DB.setSetting('theme', theme);
    UI.applyTheme(theme);
  },

  async setLang(lang) {
    await DB.setSetting('lang', lang);
    UI.applyLang(lang);
    await UI.go(UI.currentPage);
  },

  async setCurrency(currency) {
    await DB.setSetting('currency', currency);
    CONFIG.DEFAULT_CURRENCY = currency;
    toast('Currency set to ' + currency, 'ok');
  },

  async setFinYear() {
    const s = $('setFinStart').value;
    const e = $('setFinEnd').value;
    await DB.setSetting('finYearStart', s);
    await DB.setSetting('finYearEnd', e);
    toast('Financial year saved', 'ok');
  },

  async exportBackup() {
    showLoading('Exporting…');
    try {
      const data = await DB.exportAll();
      const json = JSON.stringify(data, null, 2);
      downloadText(json, `mt360-backup-${today()}.json`, 'application/json');
      hideLoading();
      toast('Backup downloaded ✓', 'ok');
    } catch (e) {
      hideLoading();
      toast('Export failed: ' + e.message, 'err');
    }
  },

  async exportV2Backup() {
    // Export in v2.0-compatible format for cross-version import
    showLoading('Exporting v2 format…');
    try {
      const data = await DB.exportAll();
      // Transform to v2 shape
      const v2 = {
        users: (data.users||[]).map(u => ({ id: u.id, name: u.name, email: u.email, pwdHash: u.passwordHash ? 'h' : u.legacyHash, role: u.role, createdAt: u.createdAt })),
        businesses: (data.businesses||[]).map(b => ({ ...b, currency: b.currency === 'TZS' ? 'TSh' : b.currency })),
        transactions: data.transactions||[],
        customers: data.customers||[],
        suppliers: data.suppliers||[],
        products: data.products||[],
        settings: { theme: await DB.getSetting('theme','light'), lang: await DB.getSetting('lang','en') },
        categories: await DB.getSetting('customCategories', [])
      };
      downloadText(JSON.stringify(v2, null, 2), `mt360-v2-format-${today()}.json`, 'application/json');
      hideLoading();
      toast('v2 format exported ✓', 'ok');
    } catch (e) {
      hideLoading();
      toast('Export failed: ' + e.message, 'err');
    }
  },

  async importBackup(input) {
    const f = input.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const data = JSON.parse(reader.result);
        const ok = await confirmAsync('Restore from backup? This will REPLACE all existing data.');
        if (!ok) return;
        showLoading('Restoring…');
        await DB.importAll(data, { replace: true });
        hideLoading();
        toast('Restored — reloading…', 'ok');
        setTimeout(() => location.reload(), 1000);
      } catch (err) {
        hideLoading();
        toast('Invalid backup: ' + err.message, 'err');
      }
    };
    reader.readAsText(f);
  },

  async clearAll() {
    const ok1 = await confirmAsync('Delete ALL data permanently?');
    if (!ok1) return;
    const ok2 = await confirmAsync('Are you ABSOLUTELY sure? This cannot be undone.');
    if (!ok2) return;
    showLoading('Clearing…');
    await DB.nuke();
    localStorage.removeItem(CONFIG.LS_LEGACY_KEY);
    hideLoading();
    toast('All data cleared — reloading', 'ok');
    setTimeout(() => location.reload(), 800);
  },

  async rehashPasswords() {
    const flagged = await Auth.flagLegacyUsers();
    toast(`${flagged} user(s) flagged for rehash on next login`, 'ok');
  }
};

/* ============================================================
   SYNC UI WRAPPER (actual sync client in Part 8)
   ============================================================ */
const Sync = {
  async toggleInfo(e) {
    if (e) e.preventDefault();
    const url = CONFIG.SUPABASE_URL;
    const pending = await DB.pendingCount();
    openModal(`
      <h3>Sync Status</h3>
      <table class="compact">
        <tr><td>Supabase URL</td><td>${url ? '✓ ' + esc(url.slice(0,30)+'…') : '○ Not configured'}</td></tr>
        <tr><td>Pending queue</td><td>${pending} item(s)</td></tr>
        <tr><td>Online</td><td>${navigator.onLine ? '✓ Yes' : '✗ No'}</td></tr>
      </table>
      <p class="small mt-1">To enable cloud sync: go to Settings → Cloud Sync (Supabase), paste URL and anon key.</p>
      <div class="modal-actions">
        <button class="btn" onclick="Sync.runNow()">Sync Now</button>
        <button class="btn grey" onclick="closeModal()">Close</button>
      </div>
    `);
  },

  async saveConfig() {
    const url = $('setSbUrl').value.trim();
    const key = $('setSbKey').value.trim();
    if (url && !url.startsWith('https://')) return toast('URL must start with https://', 'err');
    await DB.setSetting('sbUrl', url);
    await DB.setSetting('sbKey', key);
    CONFIG.SUPABASE_URL = url;
    CONFIG.SUPABASE_ANON_KEY = key;
    toast('Config saved ✓ — reload to apply', 'ok');
  },

  async testConnection() {
    if (!CONFIG.SUPABASE_URL) return toast('Configure Supabase URL first', 'err');
    toast('Testing…');
    try {
      if (window.SupabaseSync && window.SupabaseSync.test) {
        await window.SupabaseSync.test();
      } else {
        toast('Sync client not loaded (Part 8)', 'warn');
      }
    } catch (e) { toast('Test failed: ' + e.message, 'err'); }
  },

  async forcePush() {
    if (!window.SupabaseSync) return toast('Sync client not loaded (Part 8)', 'warn');
    try { await window.SupabaseSync.pushAll(); toast('Push started', 'ok'); }
    catch (e) { toast(e.message, 'err'); }
  },

  async forcePull() {
    if (!window.SupabaseSync) return toast('Sync client not loaded (Part 8)', 'warn');
    try { await window.SupabaseSync.pullAll(); toast('Pull started', 'ok'); }
    catch (e) { toast(e.message, 'err'); }
  },

  async runNow() {
    if (window.SupabaseSync && window.SupabaseSync.runNow) {
      await window.SupabaseSync.runNow();
    } else {
      toast('Sync not configured — see Settings', 'warn');
    }
  },

  updatePill(state, label) {
    const pill = $('syncPill');
    if (!pill) return;
    pill.className = 'sync-pill ' + state;
    $('syncLabel').textContent = label;
  }
};

/* ============================================================
   STARTUP
   ============================================================ */
async function startApp() {
  try {
    showLoading('Starting…');
    // Init DB (opens IndexedDB)
    await DB.init();
    // Migrate v2
    await DB.migrateFromV2();

    // Load settings
    const theme = await DB.getSetting('theme', 'light');
    const lang = await DB.getSetting('lang', 'en');
    const currency = await DB.getSetting('currency', 'TZS');
    CONFIG.DEFAULT_CURRENCY = currency;
    UI.applyTheme(theme);
    UI.applyLang(lang);

    // Restore current business
    await Biz.current();

    // Hide auth, show app
    $('authScreen').classList.add('hidden');
    $('app').classList.remove('hidden');

    // Load products, categories
    CUSTOM_CATEGORIES = await DB.getSetting('customCategories', []);

    // Update UI
    await UI.refreshBizChip();
    $('eDate').value = today();

    // Sync pill
    const url = await DB.getSetting('sbUrl', '');
    const key = await DB.getSetting('sbKey', '');
    CONFIG.SUPABASE_URL = url;
    CONFIG.SUPABASE_ANON_KEY = key;
    if (url && key) {
      Sync.updatePill(navigator.onLine ? 'online' : 'offline', navigator.onLine ? 'Online' : 'Offline');
    } else {
      Sync.updatePill('offline', 'Offline');
    }

    // Land on dashboard or businesses
    const businesses = await Biz.active();
    if (businesses.length === 0) {
      await UI.go('businesses');
    } else {
      await UI.go('dashboard');
    }

    // Wire network events
    window.addEventListener('online', () => {
      Sync.updatePill(CONFIG.SUPABASE_URL ? 'pending' : 'offline', CONFIG.SUPABASE_URL ? 'Online' : 'Offline');
    });
    window.addEventListener('offline', () => {
      Sync.updatePill('offline', 'Offline');
    });

    // Boot sync client (Part 8)
    if (window.SupabaseSync && CONFIG.SUPABASE_URL) {
      try { await window.SupabaseSync.boot(); } catch (e) { console.warn('Sync boot', e); }
    }

    hideLoading();
  } catch (err) {
    hideLoading();
    console.error('Startup error', err);
    toast('Startup failed: ' + err.message, 'err');
  }
}

/* ============================================================
   GLOBAL INPUT LISTENERS
   ============================================================ */
document.addEventListener('input', (e) => {
  if (e.target && (e.target.id === 'eAmount' || e.target.id === 'ePay' || e.target.id === 'eDesc')) {
    Entry.preview();
  }
});
  /* ============================================================
   SUPABASE SYNC CLIENT — OPTIONAL CLOUD SYNC
   Disabled until user configures URL + anon key in Settings.
   Uses Supabase JS v2 (loaded via CDN in <head>).
   ============================================================ */

window.SupabaseSync = {
  _client: null,
  _booting: false,
  _timer: null,
  _running: false,

  /* ---------- BOOT ---------- */
  async boot() {
    if (!CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_ANON_KEY) {
      console.log('[Sync] Not configured — offline only.');
      return false;
    }
    if (!window.supabase || !window.supabase.createClient) {
      console.warn('[Sync] Supabase JS not loaded.');
      return false;
    }
    if (this._booting) return false;
    this._booting = true;
    try {
      this._client = window.supabase.createClient(
        CONFIG.SUPABASE_URL,
        CONFIG.SUPABASE_ANON_KEY,
        { auth: { persistSession: true, autoRefreshToken: true } }
      );
      console.log('[Sync] Client ready:', CONFIG.SUPABASE_URL);
      Sync.updatePill('online', 'Online');
      this.startAutoSync();
      this._booting = false;
      return true;
    } catch (e) {
      console.error('[Sync] Boot failed', e);
      toast('Sync boot failed: ' + e.message, 'err');
      this._booting = false;
      return false;
    }
  },

  /* ---------- AUTH WITH SUPABASE ---------- */
  async signIn(email, password) {
    if (!this._client) throw new Error('Sync not configured');
    const { data, error } = await this._client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },
  async signOut() {
    if (this._client) await this._client.auth.signOut();
  },
  async getSession() {
    if (!this._client) return null;
    const { data } = await this._client.auth.getSession();
    return data.session;
  },

  /* ---------- TEST ---------- */
  async test() {
    if (!this._client) throw new Error('Sync not configured');
    const { data, error } = await this._client.from('businesses').select('id').limit(1);
    if (error) throw error;
    toast('Supabase connection OK ✓ (rows visible: ' + (data?.length || 0) + ')', 'ok');
  },

  /* ---------- AUTO SYNC TIMER ---------- */
  startAutoSync() {
    if (this._timer) clearInterval(this._timer);
    this._timer = setInterval(() => this.runNow().catch(e => console.warn('[Sync] Auto', e)), 30000);
    window.addEventListener('online', () => this.runNow().catch(() => {}));
    setTimeout(() => this.runNow().catch(() => {}), 2000);
  },

  /* ---------- MAIN SYNC LOOP ---------- */
  async runNow() {
    if (this._running) return;
    if (!this._client) return;
    if (!navigator.onLine) { Sync.updatePill('offline', 'Offline'); return; }
    this._running = true;
    try {
      const pending = await DB.pendingCount();
      if (pending > 0) {
        Sync.updatePill('pending', `Syncing ${pending}…`);
        await this.pushQueue();
      }
      const stillPending = await DB.pendingCount();
      if (stillPending === 0) {
        Sync.updatePill('online', 'Synced ✓');
      } else {
        Sync.updatePill('pending', `${stillPending} pending`);
      }
    } catch (e) {
      console.warn('[Sync] Run error', e);
      Sync.updatePill('pending', 'Sync error');
    } finally {
      this._running = false;
    }
  },

  /* ---------- PUSH QUEUE ---------- */
  async pushQueue() {
    const items = await DB.getPendingSync(50);
    for (const item of items) {
      try {
        const payload = item.payload || {};
        if (item.table === 'profiles') {
          const { error } = await this._client.from('profiles').upsert(payload);
          if (error) throw error;
        } else if (item.table === 'businesses') {
          const { error } = await this._client.from('businesses').upsert(payload);
          if (error) throw error;
        } else if (item.table === 'transactions') {
          const { error } = await this._client.from('transactions').upsert(payload);
          if (error) throw error;
        } else if (item.table === 'journal_entries') {
          const { error } = await this._client.from('journal_entries').upsert(payload);
          if (error) throw error;
        } else if (['customers', 'suppliers', 'products'].includes(item.table)) {
          const { error } = await this._client.from(item.table).upsert(payload);
          if (error) throw error;
        } else {
          await DB.markSyncDone(item.id);
          continue;
        }
        await DB.markSyncDone(item.id);
      } catch (e) {
        await DB.markSyncError(item.id, e.message || String(e));
        console.warn('[Sync] Item error', item.table, e.message);
      }
    }
  },

  /* ---------- PULL ALL (manual) ---------- */
  async pullAll() {
    if (!this._client) throw new Error('Sync not configured');
    const user = Auth.current();
    if (!user) throw new Error('Not logged in');

    const { data: bizData, error: bErr } = await this._client
      .from('businesses')
      .select('*');
    if (bErr) throw bErr;

    const pulled = { businesses: 0, transactions: 0, customers: 0, suppliers: 0, products: 0 };

    for (const b of (bizData || [])) {
      const local = await DB.get('businesses', b.id);
      if (!local) {
        await DB.put('businesses', {
          id: b.id, ownerId: b.owner_id, name: b.name, type: b.type,
          currency: b.currency, location: b.location, address: b.address,
          phone: b.phone, email: b.email, description: b.description,
          openingDate: b.opening_date, archived: b.archived,
          createdAt: b.created_at
        });
        pulled.businesses++;
      }
    }

    const myBizIds = (bizData || []).map(b => b.id);
    if (myBizIds.length) {
      const { data: txData, error: tErr } = await this._client
        .from('transactions')
        .select('*')
        .in('biz_id', myBizIds);
      if (tErr) throw tErr;
      for (const t of (txData || [])) {
        const local = await DB.get('transactions', t.id);
        if (!local) {
          await DB.put('transactions', {
            id: t.id, bizId: t.biz_id, date: t.date, ref: t.ref,
            description: t.description, amount: t.amount, category: t.category,
            type: t.type, payMethod: t.pay_method, customer: t.customer,
            supplier: t.supplier, invoice: t.invoice, due: t.due, notes: t.notes,
            productId: t.product_id, status: t.status,
            createdAt: t.created_at, updatedAt: t.updated_at, syncState: 'synced'
          });
          pulled.transactions++;
        }
      }

      const { data: jeData } = await this._client
        .from('journal_entries').select('*').in('biz_id', myBizIds);
      for (const j of (jeData || [])) {
        const local = await DB.get('journal_entries', j.id);
        if (!local) {
          await DB.put('journal_entries', {
            id: j.id, txId: j.tx_id, bizId: j.biz_id, date: j.date,
            account: j.account, debit: j.debit, credit: j.credit,
            description: j.description, ref: j.ref, status: j.status,
            createdAt: j.created_at
          });
        }
      }

      const { data: custData } = await this._client.from('customers').select('*').in('biz_id', myBizIds);
      for (const c of (custData || [])) {
        if (!(await DB.get('customers', c.id))) {
          await DB.put('customers', {
            id: c.id, bizId: c.biz_id, name: c.name, phone: c.phone,
            email: c.email, address: c.address, archived: c.archived,
            createdAt: c.created_at
          });
          pulled.customers++;
        }
      }

      const { data: suppData } = await this._client.from('suppliers').select('*').in('biz_id', myBizIds);
      for (const s of (suppData || [])) {
        if (!(await DB.get('suppliers', s.id))) {
          await DB.put('suppliers', {
            id: s.id, bizId: s.biz_id, name: s.name, phone: s.phone,
            email: s.email, address: s.address, archived: s.archived,
            createdAt: s.created_at
          });
          pulled.suppliers++;
        }
      }

      const { data: prodData } = await this._client.from('products').select('*').in('biz_id', myBizIds);
      for (const p of (prodData || [])) {
        if (!(await DB.get('products', p.id))) {
          await DB.put('products', {
            id: p.id, bizId: p.biz_id, code: p.code, name: p.name,
            buy: p.buy, sell: p.sell, qty: p.qty, opening: p.opening,
            reorderLevel: p.reorder_level, createdAt: p.created_at
          });
          pulled.products++;
        }
      }
    }

    toast(`Pulled: ${pulled.businesses} biz, ${pulled.transactions} tx, ${pulled.customers} cust, ${pulled.suppliers} supp, ${pulled.products} prod`, 'ok');
    await UI.refreshBizChip();
    await Biz.render();
  },

  /* ---------- PUSH ALL (manual) ---------- */
  async pushAll() {
    await this.pushQueue();
    toast('Push complete', 'ok');
  }
};

/* ============================================================
   BOOT SEQUENCE
   ============================================================ */

(async function boot() {
  try {
    await DB.init();
    await DB.migrateFromV2();
    const user = await Auth.restoreSession();
    const theme = await DB.getSetting('theme', 'light');
    const lang = await DB.getSetting('lang', 'en');
    applyLanguage(lang);
    document.body.classList.toggle('dark', theme === 'dark');

    ['eDate', 'dashFrom', 'dashTo', 'histFrom', 'histTo', 'brDate'].forEach(id => {
      const el = $(id);
      if (el && !el.value) el.value = today();
    });

    $('modal').addEventListener('click', (e) => {
      if (e.target.id === 'modal') closeModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeModal(); UI.closeDrawer(); }
    });

    Auth.switchTab('login');

    if (user) {
      await startApp();
    } else {
      $('authScreen').classList.remove('hidden');
    }
  } catch (err) {
    console.error('Boot error', err);
    toast('Boot failed: ' + err.message, 'err');
    $('authScreen').classList.remove('hidden');
  }
})();
