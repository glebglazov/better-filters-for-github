const RULES_KEY = 'rules';
const container = document.getElementById('rules');

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function getRules() {
  const data = await chrome.storage.sync.get(RULES_KEY);
  return data[RULES_KEY] || [];
}

async function setRules(rules) {
  await chrome.storage.sync.set({ [RULES_KEY]: rules });
}

function render(rules) {
  container.innerHTML = '';
  if (!rules.length) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = 'No rules. Add one below.';
    container.appendChild(empty);
    return;
  }
  rules.forEach((r, i) => {
    const row = document.createElement('div');
    row.className = 'rule';
    row.innerHTML = `
      <input type="text" placeholder="owner or owner/repo" data-i="${i}" data-k="pattern" value="${escapeHtml(r.pattern || '')}">
      <input type="text" placeholder="-author:app/dependabot" data-i="${i}" data-k="filter" value="${escapeHtml(r.filter || '')}">
      <button class="danger" data-del="${i}" title="Delete">×</button>
    `;
    container.appendChild(row);
  });
}

container.addEventListener('input', async (e) => {
  const t = e.target;
  if (t.dataset.i === undefined) return;
  const rules = await getRules();
  const i = +t.dataset.i;
  rules[i] = rules[i] || { pattern: '', filter: '' };
  rules[i][t.dataset.k] = t.value;
  await setRules(rules);
});

container.addEventListener('click', async (e) => {
  const del = e.target.dataset.del;
  if (del === undefined) return;
  const rules = await getRules();
  rules.splice(+del, 1);
  await setRules(rules);
  render(rules);
});

document.getElementById('add').addEventListener('click', async () => {
  const rules = await getRules();
  rules.push({ pattern: '', filter: '' });
  await setRules(rules);
  render(rules);
  const inputs = container.querySelectorAll('input[data-k="pattern"]');
  inputs[inputs.length - 1]?.focus();
});

getRules().then(render);
