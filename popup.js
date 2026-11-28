'use strict';
const $ = (s, r = document) => r.querySelector(s);

/* ---------- icons (Lucide, ISC license; one stroke weight) ---------- */
const ICONS = {
  plus: "<path d=\"M5 12h14\" /> <path d=\"M12 5v14\" />",
  trash: "<path d=\"M10 11v6\" /> <path d=\"M14 11v6\" /> <path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\" /> <path d=\"M3 6h18\" /> <path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\" />",
  search: "<path d=\"m21 21-4.34-4.34\" /> <circle cx=\"11\" cy=\"11\" r=\"8\" />",
  import: "<path d=\"M12 15V3\" /> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /> <path d=\"m7 10 5 5 5-5\" />",
  export: "<path d=\"M12 3v12\" /> <path d=\"m17 8-5-5-5 5\" /> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />",
  chev: "<path d=\"m9 18 6-6-6-6\" />",
  down: "<path d=\"m6 9 6 6 6-6\" />",
  back: "<path d=\"m15 18-6-6 6-6\" />",
  settings: "<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />",
  copy: "<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /> <path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" />",
  cookie: "<path d=\"M11 17h.01\" /> <path d=\"M11.496 2c.324-.016.558.292.529.615a4 4 0 004.235 4.368.713.713 0 01.758.757 4 4 0 004.366 4.237c.323-.03.63.204.614.527a10 10 0 01-2.915 6.566A1 1 0 114.93 4.918 10 10 0 0111.496 2\" /> <path d=\"M12 12h.01\" /> <path d=\"M16 16h.01\" /> <path d=\"M16 3h.01\" /> <path d=\"M21 4h.01\" /> <path d=\"M21 8h.01\" /> <path d=\"M7 14h.01\" /> <path d=\"M9 8h.01\" />",
  check: "<path d=\"M20 6 9 17l-5-5\" />",
  updown: "<path d=\"m7 15 5 5 5-5\" /> <path d=\"m7 9 5-5 5 5\" />"
};
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const esc = s => String(s).replace(/[&<>"]/g, m => ESC[m]);
const pad = n => String(n).padStart(2, '0');
const toLocalInput = ts => {
  const d = new Date(ts * 1000);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};
function expiryText(ts) {
  const s = ts - Date.now() / 1000;
  if (s <= 0) return 'Expired';
  const m = s / 60, h = m / 60, d = h / 24;
  const t = m < 60 ? Math.max(1, Math.round(m)) + 'm' : h < 48 ? Math.round(h) + 'h' : d < 60 ? Math.round(d) + 'd' : d < 730 ? Math.round(d / 30) + 'mo' : Math.round(d / 365) + 'y';
  return 'Expires in ' + t;
}
// short form for the right edge of a row ("in 3d"); the full sentence goes in the tooltip
const expShort = c => (c.session ? 'Session' : expiryText(c.expirationDate).replace('Expires ', ''));
function flash(btn, key) { // confirm on the control itself: the icon flips to a check, then back
  btn.setAttribute('data-done', '');
  btn.innerHTML = ic('check');
  clearTimeout(btn._t);
  btn._t = setTimeout(() => { btn.removeAttribute('data-done'); btn.innerHTML = ic(key); }, 1200);
}

/* ---------- settings ---------- */
const DEF = { theme: 'auto', accent: '#0071e3', sort: 'name', showDomain: false, confirmDeleteAll: true, exportMode: 'copy' };
// system-style accents; every one keeps white text on the fill >= 4.5:1 and readable ink in both themes
const ACCENTS = { '#0071e3': 'Blue', '#208037': 'Green', '#b45300': 'Orange', '#d70015': 'Red', '#8944ab': 'Purple', '#00778b': 'Teal' };
let S = { ...DEF };
const saveSettings = () => chrome.storage.local.set({ settings: S });
function applyTheme() {
  const t = S.theme === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : S.theme;
  document.documentElement.dataset.theme = t;
  document.documentElement.style.setProperty('--accent', S.accent);
}
function paintSettings() {
  document.querySelectorAll('[data-set]').forEach(el => {
    const k = el.dataset.set;
    if (el.classList.contains('seg')) el.querySelectorAll('button').forEach(b => paintToggle(b, b.dataset.v === String(S[k])));
    else if (el.type === 'checkbox') el.checked = !!S[k];
    else el.value = S[k];
  });
  document.querySelectorAll('#swatches button').forEach(b => paintToggle(b, b.dataset.v === S.accent));
}
function paintToggle(button, active) {
  button.classList.toggle('on', active);
  button.setAttribute('aria-pressed', active);
}
function setSetting(k, v) {
  S[k] = v;
  saveSettings(); applyTheme(); paintSettings();
  if (k === 'sort') sortCookies();
  if ((k === 'sort' || k === 'showDomain') && url) render();
}

/* ---------- state ---------- */
let url, storeId;
let cookies = [];
let draft = null, openKey = null, openEl = null, filter = 'all';
const list = $('#list');
const F = { all: () => true, session: c => c.session, persistent: c => !c.session, secure: c => c.secure, httponly: c => c.httpOnly };

/* ---------- helpers ---------- */
let toastTimer;
function toast(msg, err = false, action) {
  const t = $('#toast');
  t.textContent = msg;
  if (action) {
    const b = document.createElement('button');
    b.textContent = action.label;
    b.onclick = () => { t.className = ''; action.fn(); };
    t.append(b);
  }
  t.className = 'show' + (err ? ' err' : '') + (action ? ' act' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = ''), action ? 5000 : 2200);
}
const keyOf = c => `${c.domain}|${c.path}|${c.name}`;
const bare = d => d.replace(/^\./, '');
const normDomain = c => (c.hostOnly ? bare(c.domain) : '.' + bare(c.domain));
const cookieUrl = c => `${c.secure ? 'https' : 'http'}://${bare(c.domain)}${c.path || '/'}`;
const mapSame = v => {
  v = String(v ?? '').toLowerCase();
  if (v === 'none' || v === 'no_restriction') return 'no_restriction';
  return v === 'lax' || v === 'strict' ? v : 'unspecified';
};
const cur = item => (item.dataset.i === 'new' ? draft : cookies[+item.dataset.i]);
const defaultExpiry = () => Math.floor(Date.now() / 1000) + 365 * 86400;

async function setCookie(c) {
  const d = {
    url: cookieUrl(c), name: c.name, value: c.value ?? '', path: c.path || '/',
    secure: !!c.secure, httpOnly: !!c.httpOnly, sameSite: c.sameSite || 'unspecified'
  };
  if (!c.hostOnly) d.domain = normDomain(c);
  if (!c.session && c.expirationDate) d.expirationDate = c.expirationDate;
  if (storeId) d.storeId = storeId;
  const res = await chrome.cookies.set(d);
  if (!res) throw new Error(chrome.runtime.lastError?.message || 'Browser rejected this cookie');
  return res;
}
function removeCookie(c) {
  const d = { url: cookieUrl(c), name: c.name };
  if (storeId) d.storeId = storeId;
  return chrome.cookies.remove(d);
}
async function restore(arr) {
  await Promise.allSettled(arr.map(setCookie));
  toast(`Restored ${arr.length} cookie${arr.length === 1 ? '' : 's'}`);
  await load();
}
function sortCookies() {
  const by = {
    name: (a, b) => a.name.localeCompare(b.name),
    domain: (a, b) => a.domain.localeCompare(b.domain) || a.name.localeCompare(b.name),
    expiry: (a, b) => (a.expirationDate ?? Infinity) - (b.expirationDate ?? Infinity),
    size: (a, b) => b.name.length + b.value.length - a.name.length - a.value.length
  };
  cookies.sort(by[S.sort] || by.name);
}

/* ---------- init / load ---------- */
async function init() {
  const stored = await chrome.storage.local.get('settings');
  S = { ...DEF, ...(stored.settings || {}) };
  if (!(S.accent in ACCENTS)) S.accent = DEF.accent; // migrate older palette
  applyTheme();
  document.querySelectorAll('[data-icon]').forEach(e => (e.innerHTML = ic(e.dataset.icon)));
  $('#swatches').innerHTML = Object.entries(ACCENTS).map(([c, n]) => `<button style="--c:${c}" data-v="${c}" title="${n}" aria-label="${n}"></button>`).join('');
  $('#about').textContent = 'Cookie Manager v' + chrome.runtime.getManifest().version;

  const [[tab], stores] = await Promise.all([
    chrome.tabs.query({ active: true, currentWindow: true }),
    chrome.cookies.getAllCookieStores()
  ]);
  try {
    url = new URL(tab.url);
    if (!/^https?:$/.test(url.protocol)) throw 0;
  } catch {
    $('#host').textContent = 'Unsupported page';
    list.innerHTML = `<div class="empty">${ic('cookie')}<h3>Cookies unavailable here</h3><p>Cookies can only be managed on regular http and https websites.</p></div>`;
    document.querySelectorAll('#btnAdd,#btnSearch,#btnImport,#btnExport,#btnDeleteAll,#search,#filters button').forEach(b => (b.disabled = true));
    $('#count').textContent = 'Open a website to manage its cookies';
    return;
  }
  storeId = stores.find(s => s.tabIds.includes(tab.id))?.id;
  $('#host').textContent = url.hostname;
  if (tab.favIconUrl) { // show the site's own favicon, keep the cookie glyph if it fails to load
    const img = new Image();
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => $('#mark').replaceChildren(img);
    img.src = tab.favIconUrl;
  }
  $('#impHost').textContent = url.hostname;
  await load();
}
async function load() {
  const q = { url: url.href };
  if (storeId) q.storeId = storeId;
  cookies = await chrome.cookies.getAll(q);
  for (const c of cookies) c._h = `${c.name} ${c.value} ${c.domain}`.toLowerCase();
  sortCookies();
  render();
}

/* ---------- rendering (string based, single DOM write) ---------- */
function rowHtml(c, i) {
  const tags = (c.secure ? '<span class="tag secure">Secure</span>' : '') + (c.httpOnly ? '<span class="tag http">HttpOnly</span>' : '');
  const v = c.value.length > 90 ? c.value.slice(0, 90) + '…' : c.value;
  const exp = c.session ? 'Session cookie' : expiryText(c.expirationDate);
  const name = esc(c.name || 'New cookie');
  return `<div class="item" data-i="${i}"><div class="row">
    <button class="hit" aria-expanded="false">
      <span class="chev">${ic('chev')}</span>
      <span class="row-content">
        <span class="l1"><span class="nm" title="${name}">${name}</span>${tags}</span>
        <span class="l2"><span class="val">${v ? esc(v) : '<i>empty</i>'}</span><span class="exp" title="${esc(exp)}">${esc(expShort(c))}</span></span>
        ${S.showDomain ? `<span class="dom">${esc(c.domain)}</span>` : ''}
      </span>
    </button>
    <div class="acts">
      <button class="icon-btn sm" data-act="copy" title="Copy value" aria-label="Copy value">${ic('copy')}</button>
      <button class="icon-btn sm danger del" data-act="del" title="Delete" aria-label="Delete cookie">${ic('trash')}</button>
    </div>
  </div></div>`;
}
function emptyHtml() {
  return cookies.length
    ? `<div class="empty">${ic('search')}<h3>Nothing matches</h3><p>Try a different search or filter.</p><button class="btn" data-empty="clear">Clear search and filters</button></div>`
    : `<div class="empty">${ic('cookie')}<h3>No cookies on this site yet</h3><p>Add one, or import a set you saved earlier.</p><button class="btn primary" data-empty="add">Add a cookie</button></div>`;
}
function render() {
  openEl = null;
  const q = $('#search').value.trim().toLowerCase(), ff = F[filter];
  let html = draft ? rowHtml(draft, 'new') : '', shown = 0;
  for (let i = 0; i < cookies.length; i++) {
    const c = cookies[i];
    if (!ff(c) || (q && !c._h.includes(q))) continue;
    html += rowHtml(c, i);
    shown++;
  }
  list.innerHTML = html || emptyHtml();
  const cnt = { all: cookies.length, session: 0, persistent: 0, secure: 0, httponly: 0 };
  for (const c of cookies) { c.session ? cnt.session++ : cnt.persistent++; if (c.secure) cnt.secure++; if (c.httpOnly) cnt.httponly++; }
  document.querySelectorAll('#filters button').forEach(b => (b.lastElementChild.textContent = cnt[b.dataset.f]));
  const n = cookies.length;
  $('#count').textContent = q || filter !== 'all' ? `${shown} of ${n} cookies` : `${n} cookie${n === 1 ? '' : 's'}`;
  if (draft) openForm(list.firstElementChild);
  else if (openKey) {
    const idx = cookies.findIndex(c => keyOf(c) === openKey);
    const el = idx > -1 && list.querySelector(`[data-i="${idx}"]`);
    if (el) openForm(el);
  }
}

/* ---------- form (built lazily) ---------- */
function openForm(item) {
  if (openEl && openEl !== item) closeForm(openEl);
  const c = cur(item);
  item.classList.add('open');
  item.append(buildForm(c));
  $('.hit', item).setAttribute('aria-expanded', 'true');
  openEl = item;
  if (item.dataset.i === 'new') $('.f-name', item).focus();
}
function closeForm(item) {
  if (item.dataset.i === 'new') { draft = null; item.remove(); }
  else { item.classList.remove('open'); $('.hit', item).setAttribute('aria-expanded', 'false'); $('.form', item)?.remove(); }
  if (openEl === item) openEl = null;
}
function buildForm(c) {
  const f = document.createElement('div');
  f.className = 'form';
  f.innerHTML = `
    <div class="fld"><label for="cookieName">Name</label><input id="cookieName" type="text" class="f-name" spellcheck="false"></div>
    <div class="fld"><label for="cookieValue">Value</label><textarea id="cookieValue" class="f-value" rows="3" spellcheck="false"></textarea></div>
    <button class="adv-toggle" data-act="adv" aria-expanded="false" aria-controls="advancedFields">Advanced ${ic('down')}</button>
    <div id="advancedFields" class="adv hidden">
      <div class="grid2">
        <div class="fld"><label for="cookieDomain">Domain</label><input id="cookieDomain" type="text" class="f-domain" spellcheck="false"></div>
        <div class="fld"><label for="cookiePath">Path</label><input id="cookiePath" type="text" class="f-path" spellcheck="false"></div>
      </div>
      <div class="grid2">
        <div class="fld"><label for="cookieExpiry">Expires</label><input id="cookieExpiry" type="datetime-local" step="1" class="f-exp"></div>
        <div class="fld"><label for="cookieSameSite">SameSite</label><select id="cookieSameSite" class="f-same plain"><option value="unspecified">Unspecified</option><option value="no_restriction">None</option><option value="lax">Lax</option><option value="strict">Strict</option></select></div>
      </div>
      <div class="flags">
        <label class="frow"><span>Host only</span><input type="checkbox" class="f-host sw"></label>
        <label class="frow"><span>Session cookie</span><input type="checkbox" class="f-session sw"></label>
        <label class="frow"><span>Secure</span><input type="checkbox" class="f-secure sw"></label>
        <label class="frow"><span>HttpOnly</span><input type="checkbox" class="f-http sw"></label>
      </div>
    </div>
    <div class="actions"><button class="btn ghost danger" data-act="del">Delete</button><button class="btn primary" data-act="save">Save</button></div>`;
  $('.f-name', f).value = c.name;
  $('.f-value', f).value = c.value;
  $('.f-domain', f).value = c.domain;
  $('.f-path', f).value = c.path;
  $('.f-exp', f).value = c.expirationDate ? toLocalInput(c.expirationDate) : '';
  $('.f-same', f).value = c.sameSite || 'unspecified';
  $('.f-host', f).checked = !!c.hostOnly;
  $('.f-session', f).checked = !!c.session;
  $('.f-secure', f).checked = !!c.secure;
  $('.f-http', f).checked = !!c.httpOnly;
  $('.f-exp', f).disabled = !!c.session;
  return f;
}

async function saveForm(item) {
  const f = $('.form', item), c = cur(item), isNew = item.dataset.i === 'new';
  const n = {
    name: $('.f-name', f).value.trim(), value: $('.f-value', f).value,
    domain: $('.f-domain', f).value.trim() || url.hostname, path: $('.f-path', f).value.trim() || '/',
    hostOnly: $('.f-host', f).checked, session: $('.f-session', f).checked,
    secure: $('.f-secure', f).checked, httpOnly: $('.f-http', f).checked, sameSite: $('.f-same', f).value
  };
  if (!n.name) return toast('Name is required', true);
  if (!n.session) {
    const t = new Date($('.f-exp', f).value).getTime();
    if (isNaN(t)) return toast('Invalid expiration date', true);
    n.expirationDate = t / 1000;
  }
  try {
    await setCookie(n);
    const newKey = keyOf({ domain: normDomain(n), path: n.path, name: n.name });
    if (!isNew && keyOf(c) !== newKey) await removeCookie(c);
    draft = null;
    openKey = newKey;
    toast('Cookie saved');
    await load();
  } catch (e) {
    toast(e.message || 'Could not save cookie', true);
  }
}

async function deleteItem(item) {
  if (item.dataset.i === 'new') return closeForm(item);
  const c = cur(item);
  cookies = cookies.filter(x => x !== c);
  if (openKey === keyOf(c)) openKey = null;
  render();
  try { await removeCookie(c); toast('Cookie deleted', false, { label: 'Undo', fn: () => restore([c]) }); }
  catch { toast('Delete failed', true); load(); }
}

/* ---------- list events (delegated) ---------- */
list.addEventListener('click', e => {
  const em = e.target.closest('[data-empty]');
  if (em) {
    if (em.dataset.empty === 'add') return addNew();
    $('#search').value = ''; setFilter('all'); return render();
  }
  const item = e.target.closest('.item');
  if (!item) return;
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'del') return deleteItem(item);
  if (act === 'save') return saveForm(item);
  if (act === 'copy') {
    const btn = e.target.closest('[data-act]');
    navigator.clipboard.writeText(cur(item).value).then(() => flash(btn, 'copy'), () => toast('Copy failed', true));
    return;
  }
  if (act === 'adv') {
    const button = e.target.closest('.adv-toggle');
    const expanded = button.classList.toggle('on');
    button.setAttribute('aria-expanded', expanded);
    $('.adv', item).classList.toggle('hidden', !expanded);
    return;
  }
  if (e.target.closest('.form')) return;
  if (item.classList.contains('open')) { openKey = null; closeForm(item); }
  else { openKey = item.dataset.i === 'new' ? null : keyOf(cur(item)); openForm(item); }
});
list.addEventListener('scroll', () => list.classList.toggle('scrolled', list.scrollTop > 2), { passive: true });
list.addEventListener('change', e => {
  if (e.target.classList.contains('f-session')) $('.f-exp', e.target.closest('.form')).disabled = e.target.checked;
});
list.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('input[type=text]')) saveForm(e.target.closest('.item'));
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('#exportMenu').classList.contains('hidden')) {
    setExportOpen(false);
    $('#btnExport').focus();
  } else if ($('#mainView').classList.contains('hidden')) {
    showView('main');
  } else if (!$('#searchTools').classList.contains('hidden')
    && (document.activeElement === $('#search') || document.activeElement === $('#btnSearch'))) {
    setSearchOpen(false);
  } else if (openEl) {
    const target = openEl.dataset.i === 'new' ? $('#btnAdd') : $('.hit', openEl);
    openKey = null;
    closeForm(openEl);
    target.focus();
  }
});
function setFilter(f) {
  filter = f;
  document.querySelectorAll('#filters button').forEach(x => paintToggle(x, x.dataset.f === f));
}
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  setFilter(b.dataset.f);
  render();
});

/* ---------- toolbar ---------- */
function addNew() {
  draft = {
    name: '', value: '', domain: url.hostname, path: '/', hostOnly: true, session: false,
    secure: url.protocol === 'https:', httpOnly: false, sameSite: 'unspecified', expirationDate: defaultExpiry()
  };
  $('#search').value = ''; setFilter('all');
  render();
  list.scrollTop = 0;
}
let armTimer;
function setDeleteArmed(armed) {
  $('#btnDeleteAll').classList.toggle('armed', armed);
  $('#btnDeleteAll b').textContent = armed ? 'Confirm delete all' : 'Delete all';
}
async function deleteAll() {
  const b = $('#btnDeleteAll');
  if (!cookies.length) return toast('No cookies to delete', true);
  if (S.confirmDeleteAll && !b.classList.contains('armed')) {
    setDeleteArmed(true);
    clearTimeout(armTimer);
    armTimer = setTimeout(() => setDeleteArmed(false), 3000);
    return;
  }
  clearTimeout(armTimer);
  setDeleteArmed(false);
  const all = cookies;
  cookies = []; openKey = null;
  render();
  await Promise.all(all.map(removeCookie));
  toast('All cookies deleted', false, { label: 'Undo', fn: () => restore(all) });
}

/* ---------- export ---------- */
async function doExport(fmt) {
  setExportOpen(false);
  $('#btnExport').focus();
  if (!cookies.length) return toast('No cookies to export', true);
  let out;
  if (fmt === 'json') {
    out = JSON.stringify(cookies.map(c => ({
      domain: c.domain, expirationDate: c.expirationDate, hostOnly: c.hostOnly, httpOnly: c.httpOnly,
      name: c.name, path: c.path, sameSite: c.sameSite, secure: c.secure, session: c.session,
      storeId: c.storeId, value: c.value
    })), null, 2);
  } else if (fmt === 'header') {
    out = cookies.map(c => `${c.name}=${c.value}`).join('; ');
  } else {
    out = '# Netscape HTTP Cookie File\n' + cookies.map(c => [
      (c.httpOnly ? '#HttpOnly_' : '') + c.domain, c.hostOnly ? 'FALSE' : 'TRUE', c.path,
      c.secure ? 'TRUE' : 'FALSE', c.session ? 0 : Math.floor(c.expirationDate), c.name, c.value
    ].join('\t')).join('\n');
  }
  if (S.exportMode === 'file') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([out], { type: 'text/plain' }));
    a.download = `${url.hostname}-cookies.${fmt === 'json' ? 'json' : 'txt'}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast(`Downloaded ${cookies.length} cookies`);
  } else {
    try { await navigator.clipboard.writeText(out); toast(`Copied ${cookies.length} cookies`); }
    catch { toast('Clipboard write failed', true); }
  }
}

/* ---------- import ---------- */
function normalizeJson(o) {
  if (!o || !o.name) return null;
  const dom = o.domain || url.hostname;
  const exp = o.expirationDate ?? o.expires ?? o.expiry;
  return {
    name: String(o.name), value: String(o.value ?? ''), domain: dom, path: o.path || '/',
    secure: !!o.secure, httpOnly: !!o.httpOnly, hostOnly: o.hostOnly ?? !String(dom).startsWith('.'),
    session: o.session ?? !exp, expirationDate: exp ? Number(exp) : undefined, sameSite: mapSame(o.sameSite)
  };
}
function parseNetscape(text) {
  const out = [];
  for (let line of text.split(/\r?\n/)) {
    line = line.trim();
    if (!line) continue;
    let httpOnly = false;
    if (line.startsWith('#HttpOnly_')) { httpOnly = true; line = line.slice(10); }
    else if (line.startsWith('#')) continue;
    let f = line.split('\t');
    if (f.length < 7) f = line.split(/\s+/);
    if (f.length < 7) continue;
    const [domain, incl, path, secure, exp, name, ...rest] = f;
    const e = Number(exp);
    out.push({
      name, value: rest.join(' '), domain, path, httpOnly, secure: secure.toUpperCase() === 'TRUE',
      hostOnly: incl.toUpperCase() !== 'TRUE', session: !e, expirationDate: e || undefined, sameSite: 'unspecified'
    });
  }
  return out;
}
function parseHeader(text) {
  const exp = defaultExpiry();
  return text.replace(/^cookie:\s*/i, '').split(';').map(p => p.trim()).filter(Boolean).map(p => {
    const i = p.indexOf('=');
    if (i < 1) return null;
    return {
      name: p.slice(0, i).trim(), value: p.slice(i + 1).trim(), domain: url.hostname, path: '/', hostOnly: true,
      session: false, secure: url.protocol === 'https:', httpOnly: false, sameSite: 'unspecified', expirationDate: exp
    };
  }).filter(Boolean);
}
function parseImport(text) {
  text = text.trim();
  if (!text) throw new Error('Nothing to import');
  if (text[0] === '[' || text[0] === '{') {
    const j = JSON.parse(text);
    return (Array.isArray(j) ? j : [j]).map(normalizeJson).filter(Boolean);
  }
  if (/^# Netscape/i.test(text) || text.includes('\t') || text.includes('\n')) return parseNetscape(text);
  return parseHeader(text);
}
async function doImport() {
  let items;
  try { items = parseImport($('#importText').value); }
  catch (e) { return toast('Could not parse: ' + e.message, true); }
  if (!items.length) return toast('No valid cookies found', true);
  const res = await Promise.allSettled(items.map(setCookie));
  const ok = res.filter(r => r.status === 'fulfilled').length;
  const bad = res.find(r => r.status === 'rejected');
  toast(ok === items.length ? `Imported ${ok} cookies` : `Imported ${ok}/${items.length}. ${bad?.reason?.message || ''}`, ok === 0);
  if (ok) { $('#importText').value = ''; showView('main'); await load(); }
}

/* ---------- views & wiring ---------- */
const VIEWS = { main: '#mainView', import: '#importView', settings: '#settingsView' };
let currentView = 'main';
function showView(v) {
  for (const k in VIEWS) $(VIEWS[k]).classList.toggle('hidden', k !== v);
  if (v === 'import') $('#importText').focus();
  if (v === 'settings') {
    paintSettings();
    $('#settingsView .back').focus();
  }
  if (v === 'main' && currentView !== 'main') $(currentView === 'settings' ? '#btnSettings' : '#btnImport').focus();
  currentView = v;
}
let searchTimer;
function setSearchOpen(open) {
  const search = $('#search'), button = $('#btnSearch');
  $('#searchTools').classList.toggle('hidden', !open);
  button.setAttribute('aria-expanded', open);
  if (open) {
    search.focus();
  } else {
    clearTimeout(searchTimer);
    if (search.value) {
      search.value = '';
      render();
    }
    button.focus();
  }
}
$('#search').addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(render, 80); });
$('#btnSearch').onclick = () => setSearchOpen($('#searchTools').classList.contains('hidden'));
$('#btnAdd').onclick = addNew;
$('#btnDeleteAll').onclick = deleteAll;
$('#btnImport').onclick = () => showView('import');
$('#btnSettings').onclick = () => showView('settings');
document.querySelectorAll('.back').forEach(b => (b.onclick = () => showView('main')));
$('#btnDoImport').onclick = doImport;
function setExportOpen(open) {
  $('#exportMenu').classList.toggle('hidden', !open);
  $('#btnExport').setAttribute('aria-expanded', open);
}
$('#btnExport').onclick = e => {
  e.stopPropagation();
  $('#menuTitle').textContent = S.exportMode === 'file' ? 'Download as' : 'Copy to clipboard as';
  const open = $('#exportMenu').classList.contains('hidden');
  setExportOpen(open);
  if (open) $('#exportMenu button').focus();
};
$('#exportMenu').onclick = e => { const b = e.target.closest('[data-fmt]'); if (b) doExport(b.dataset.fmt); e.stopPropagation(); };
document.addEventListener('click', () => setExportOpen(false));

/* settings events */
$('#settingsView').addEventListener('click', e => {
  const seg = e.target.closest('.seg button');
  if (seg) return setSetting(seg.parentElement.dataset.set, seg.dataset.v);
  const sw = e.target.closest('#swatches button');
  if (sw) return setSetting('accent', sw.dataset.v);
});
$('#settingsView').addEventListener('change', e => {
  const el = e.target, k = el.dataset.set;
  if (!k) return;
  if (el.type === 'checkbox') setSetting(k, el.checked);
  else setSetting(k, el.value);
});
$('#btnReset').onclick = () => {
  S = { ...DEF };
  saveSettings(); applyTheme(); paintSettings(); sortCookies();
  if (url) render();
  toast('Settings reset');
};

init();
