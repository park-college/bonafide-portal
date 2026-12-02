/* Shared helpers for all pages */
const BF = window.BF;
const $ = id => document.getElementById(id);
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ss = {
  get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
  del(k) { try { sessionStorage.removeItem(k); } catch (e) {} }
};
const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

async function api(action, data) {
  if (!BF.API_URL || BF.API_URL.indexOf('PASTE') === 0) throw new Error('The app is not connected yet. Put the Apps Script URL in config.js.');
  let r;
  try {
    // No headers on purpose: a plain text POST needs no CORS preflight, which Apps Script does not support.
    r = await fetch(BF.API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ action: action }, data || {})) });
  } catch (e) { throw new Error('Cannot reach the server. Check your internet connection.'); }
  let j;
  try { j = await r.json(); } catch (e) { throw new Error('Unexpected reply from the server. In Apps Script, deploy as Web app with access set to Anyone.'); }
  if (!j.ok) throw new Error(j.error || 'Something went wrong.');
  return j.data;
}

let toastTimer;
function toast(msg) {
  const t = $('toast'); if (!t) return;
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
}

function detailsHtml(r) {
  const rows = [
    ['Student', r.name + ' (' + r.gender + ')'],
    ['Year / Dept', r.year + ' year, ' + r.dept],
    ['Academic year', r.acad],
    ['Residence', r.resi],
    ["Father's name", r.father],
    ['Purpose', r.purpose],
    ['Scholarship', r.schol === 'Yes' ? 'Yes, ' + (r.scholName || '') : 'No'],
    ['Requested by', r.tutor]
  ];
  return '<dl class="dl">' + rows.map(x => '<dt>' + E(x[0]) + '</dt><dd>' + E(x[1]) + '</dd>').join('') + '</dl>';
}

const ICON = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>',
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/></svg>'
};
