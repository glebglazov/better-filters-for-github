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

function parsePattern(pattern) {
  const parts = pattern.split('/');
  const owner = parts[0] || '*';
  const repo = parts.length > 1 ? (parts[1] || '*') : '*';
  return { owner: globToRegex(owner), repo: globToRegex(repo) };
}

function encodeFilter(filter) {
  return filter.trim().split(/\s+/).filter(Boolean).map(encodeURIComponent).join('+');
}

function buildRules(userRules) {
  const dnrRules = [];
  let id = 1;
  for (const r of userRules) {
    if (!r || !r.pattern || !r.filter) continue;
    const { owner, repo } = parsePattern(r.pattern.trim());
    const encoded = encodeFilter(r.filter);
    if (!encoded) continue;
    const pages = [['pulls', 'pr'], ['issues', 'issue']];
    for (const [page, isVal] of pages) {
      const target = `https://github.com/\\1/\\2/${page}?q=is%3Aopen+is%3A${isVal}+${encoded}`;
      // Only fire when there is no query string. Any q means user touched filters.
      dnrRules.push({
        id: id++,
        priority: 1,
        action: { type: 'redirect', redirect: { regexSubstitution: target } },
        condition: {
          regexFilter: `^https://github\\.com/(${owner})/(${repo})/${page}/?$`,
          resourceTypes: ['main_frame']
        }
      });
    }
  }
  return dnrRules;
}

async function syncRules() {
  try {
    const data = await chrome.storage.sync.get(RULES_KEY);
    const userRules = data[RULES_KEY] || [];
    const newRules = buildRules(userRules);
    const existing = await chrome.declarativeNetRequest.getDynamicRules();
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: existing.map(r => r.id),
      addRules: newRules
    });
    console.log('[GBF] synced', newRules.length, 'rules');
  } catch (e) {
    console.error('[GBF] sync failed', e);
  }
}

chrome.runtime.onInstalled.addListener(syncRules);
chrome.runtime.onStartup.addListener(syncRules);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes[RULES_KEY]) syncRules();
});
