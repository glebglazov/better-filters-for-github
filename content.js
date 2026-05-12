const RULES_KEY = 'rules';

function escapeRegex(s) {
  return s.replace(/[.+^${}()|[\]\\]/g, '\\$&');
}

function globToRegex(g) {
  let out = '';
  for (const ch of g) {
    if (ch === '*') out += '[^/]*';
    else if (ch === '?') out += '[^/]';
    else out += escapeRegex(ch);
  }
  return out || '[^/]+';
}

function compilePattern(p) {
  const parts = p.split('/');
  const owner = new RegExp('^' + globToRegex(parts[0] || '*') + '$');
  const repo = new RegExp('^' + globToRegex(parts.length > 1 ? (parts[1] || '*') : '*') + '$');
  return { owner, repo };
}

function findFilter(rules, owner, repo) {
  for (const r of rules) {
    if (!r || !r.pattern || !r.filter) continue;
    try {
      const { owner: o, repo: rp } = compilePattern(r.pattern.trim());
      if (o.test(owner) && rp.test(repo)) return r.filter.trim();
    } catch (_) {}
  }
  return null;
}

function isOrphaned() {
  return !chrome?.runtime?.id || !chrome?.storage?.sync;
}

let rulesCache = [];

async function loadRules() {
  if (isOrphaned()) return;
  try {
    const data = await chrome.storage.sync.get(RULES_KEY);
    rulesCache = data[RULES_KEY] || [];
  } catch (_) {}
}

loadRules();

if (chrome?.storage?.onChanged) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes[RULES_KEY]) loadRules();
  });
}

function computeRedirect(urlStr) {
  if (!urlStr) return null;
  try {
    const url = new URL(urlStr, location.origin);
    if (url.host !== 'github.com') return null;
    if (url.searchParams.has('q')) return null;
    const m = url.pathname.match(/^\/([^\/]+)\/([^\/]+)\/(pulls|issues)\/?$/);
    if (!m) return null;
    const [, owner, repo, page] = m;
    const filter = findFilter(rulesCache, owner, repo);
    if (!filter) return null;
    const isVal = page === 'pulls' ? 'pr' : 'issue';
    const newQ = `is:open is:${isVal} ${filter}`;
    url.search = '?q=' + encodeURIComponent(newQ).replace(/%20/g, '+');
    return url.href;
  } catch (_) {
    return null;
  }
}

// Cancel Turbo nav before the fetch goes out, then trigger a real nav to the
// filtered URL. The hard nav is caught by DNR... no wait — DNR's regex requires
// no query, and our target has one. The browser just loads the filtered URL
// directly. No flash, no double request.
document.addEventListener('turbo:before-visit', (e) => {
  const target = computeRedirect(e.detail?.url);
  if (target) {
    e.preventDefault();
    location.assign(target);
  }
});

// Belt-and-suspenders: capture-phase click on internal links. Runs before
// Turbo's own click handler so we can rewrite the href and let Turbo do a
// fast SPA nav to the filtered URL instead of a full reload.
document.addEventListener('click', (e) => {
  if (e.defaultPrevented) return;
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest?.('a[href]');
  if (!a) return;
  const target = computeRedirect(a.href);
  if (target && target !== a.href) {
    a.setAttribute('href', target);
  }
}, true);
