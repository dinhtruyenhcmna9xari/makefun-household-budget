'use strict';

// HomeBudget — a household budget site that runs entirely offline.
// All data lives in localStorage; nothing is sent anywhere.

var STORAGE_KEY = 'homebudget-v1';

var CATEGORIES = ['Housing', 'Groceries', 'Transport', 'Utilities', 'Dining', 'Fun', 'Health', 'Family'];

// Dining and Fun share one budget line.
var GROUP = { Dining: 'Dining & fun', Fun: 'Dining & fun' };

var BUDGETS = [
  { cat: 'Housing', limit: 2100 },
  { cat: 'Groceries', limit: 700 },
  { cat: 'Transport', limit: 380 },
  { cat: 'Utilities', limit: 260 },
  { cat: 'Dining & fun', limit: 220 },
  { cat: 'Health', limit: 150 },
  { cat: 'Family', limit: 200 },
];

var GOALS = [
  { name: 'Emergency fund', saved: 4200, target: 5000 },
  { name: 'Family holiday', saved: 900, target: 1200 },
  { name: 'New laptop', saved: 350, target: 900 },
];

var BILLS = [
  { name: 'Rent', amount: 1850, due: '1st', status: 'Paid' },
  { name: 'Internet', amount: 65, due: '5th', status: 'Paid' },
  { name: 'Car insurance', amount: 210, due: '10th', status: 'Paid' },
  { name: 'Electricity', amount: 112.30, due: '12th', status: 'Paid' },
  { name: 'Water', amount: 38.40, due: '17th', status: 'Paid' },
  { name: 'Gym', amount: 35, due: '21st', status: 'Paid' },
  { name: 'Streaming', amount: 15.99, due: '25th', status: 'Paid' },
];

// Demo household for November 2026: income $6,400, spending $3,618.69.
var SEED_TX = [
  { date: '2026-11-01', desc: 'Monthly salary', cat: 'Income', amount: 5200, type: 'income' },
  { date: '2026-11-01', desc: 'Rent — November', cat: 'Housing', amount: 1850, type: 'expense' },
  { date: '2026-11-03', desc: 'Weekly groceries — Market St', cat: 'Groceries', amount: 96.40, type: 'expense' },
  { date: '2026-11-05', desc: 'Electricity bill', cat: 'Utilities', amount: 112.30, type: 'expense' },
  { date: '2026-11-05', desc: 'Internet — monthly', cat: 'Utilities', amount: 65, type: 'expense' },
  { date: '2026-11-07', desc: 'Weekly groceries — Market St', cat: 'Groceries', amount: 84.20, type: 'expense' },
  { date: '2026-11-08', desc: 'Monthly bus pass', cat: 'Transport', amount: 48, type: 'expense' },
  { date: '2026-11-09', desc: 'Dinner with friends', cat: 'Dining', amount: 42.50, type: 'expense' },
  { date: '2026-11-10', desc: 'Car insurance', cat: 'Transport', amount: 210, type: 'expense' },
  { date: '2026-11-11', desc: 'Weekly groceries — Market St', cat: 'Groceries', amount: 118.75, type: 'expense' },
  { date: '2026-11-12', desc: 'Cinema tickets', cat: 'Fun', amount: 28, type: 'expense' },
  { date: '2026-11-13', desc: 'Pharmacy', cat: 'Health', amount: 36.90, type: 'expense' },
  { date: '2026-11-14', desc: 'Freelance design work', cat: 'Income', amount: 1200, type: 'income' },
  { date: '2026-11-14', desc: 'Fuel', cat: 'Transport', amount: 54.60, type: 'expense' },
  { date: '2026-11-15', desc: 'Weekly groceries — Market St', cat: 'Groceries', amount: 102.30, type: 'expense' },
  { date: '2026-11-16', desc: 'School supplies', cat: 'Family', amount: 145, type: 'expense' },
  { date: '2026-11-17', desc: 'Water bill', cat: 'Utilities', amount: 38.40, type: 'expense' },
  { date: '2026-11-18', desc: 'Lunch out', cat: 'Dining', amount: 58.20, type: 'expense' },
  { date: '2026-11-20', desc: 'Weekly groceries — Market St', cat: 'Groceries', amount: 88.45, type: 'expense' },
  { date: '2026-11-21', desc: 'Gym membership', cat: 'Health', amount: 35, type: 'expense' },
  { date: '2026-11-22', desc: 'Taxi home', cat: 'Transport', amount: 22.80, type: 'expense' },
  { date: '2026-11-23', desc: 'Fix leaking tap', cat: 'Housing', amount: 180, type: 'expense' },
  { date: '2026-11-24', desc: 'Weekly groceries — Market St', cat: 'Groceries', amount: 74.60, type: 'expense' },
  { date: '2026-11-25', desc: 'Streaming subscription', cat: 'Fun', amount: 15.99, type: 'expense' },
  { date: '2026-11-26', desc: 'Takeaway dinner', cat: 'Dining', amount: 36.75, type: 'expense' },
  { date: '2026-11-28', desc: 'Weekly groceries — Market St', cat: 'Groceries', amount: 62.15, type: 'expense' },
  { date: '2026-11-29', desc: 'Bakery', cat: 'Groceries', amount: 12.40, type: 'expense' },
];

var state = load();

function load() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.tx)) return parsed;
    }
  } catch (e) { /* corrupted storage: fall back to the demo data */ }
  return { tx: SEED_TX.slice() };
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked: keep going in memory */ }
}

function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function spentByCategory() {
  var out = {};
  state.tx.forEach(function (t) {
    if (t.type !== 'expense') return;
    var key = GROUP[t.cat] || t.cat;
    out[key] = (out[key] || 0) + t.amount;
  });
  return out;
}

function renderSummary() {
  var income = 0, spent = 0, nExp = 0, nInc = 0;
  state.tx.forEach(function (t) {
    if (t.type === 'income') { income += t.amount; nInc++; }
    else { spent += t.amount; nExp++; }
  });
  var left = income - spent;
  var rate = income > 0 ? Math.round((left / income) * 100) : 0;
  document.getElementById('sumIncome').textContent = money(income);
  document.getElementById('sumSpent').textContent = money(spent);
  document.getElementById('sumLeft').textContent = money(left);
  document.getElementById('sumRate').textContent = rate + '%';
  document.getElementById('sumTxCount').textContent = nExp + ' expenses · ' + nInc + ' income';
  var byCat = spentByCategory();
  var over = 0, warn = 0;
  BUDGETS.forEach(function (b) {
    var pct = ((byCat[b.cat] || 0) / b.limit) * 100;
    if (pct > 100) over++;
    else if (pct >= 85) warn++;
  });
  document.getElementById('sumBudgetNote').textContent = warn + ' near limit · ' + over + ' over budget';
}

function renderBudgets() {
  var byCat = spentByCategory();
  var html = '';
  BUDGETS.forEach(function (b) {
    var spent = byCat[b.cat] || 0;
    var pct = (spent / b.limit) * 100;
    var cls = pct > 100 ? 'bar over' : (pct >= 85 ? 'bar warn' : 'bar');
    html += '<div class="bar-row"><div class="top"><span>' + esc(b.cat) + '</span><span>' +
      money(spent) + ' of ' + money(b.limit) + ' · ' + Math.round(pct) + '%</span></div>' +
      '<div class="' + cls + '"><div style="width:' + Math.min(pct, 100) + '%"></div></div></div>';
  });
  document.getElementById('budgets').innerHTML = html;
}

function drawChart() {
  var canvas = document.getElementById('chart');
  var ctx = canvas.getContext('2d');
  var byCat = spentByCategory();
  // Use the budget groups (Dining and Fun share one line) so every
  // expense is counted, including Dining & fun.
  var rows = BUDGETS.map(function (b) { return { cat: b.cat, spent: byCat[b.cat] || 0 }; })
    .filter(function (r) { return r.spent > 0; })
    .sort(function (a, b) { return b.spent - a.spent; });
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '13px system-ui, sans-serif';
  var max = rows.length ? rows[0].spent : 1;
  var rowH = 30, labelW = 92, barMax = 250;
  rows.forEach(function (r, i) {
    var y = 8 + i * rowH;
    ctx.fillStyle = '#1c2733';
    ctx.textAlign = 'right';
    ctx.fillText(r.cat, labelW - 8, y + 13);
    var w = Math.max(4, (r.spent / max) * barMax);
    ctx.fillStyle = i === 0 ? '#d97706' : '#2563eb';
    ctx.fillRect(labelW, y, w, 16);
    ctx.fillStyle = '#1c2733';
    ctx.textAlign = 'left';
    ctx.fillText(money(r.spent), labelW + w + 8, y + 13);
  });
  var total = rows.reduce(function (s, r) { return s + r.spent; }, 0);
  var top = rows[0];
  document.getElementById('chartNote').textContent = top
    ? 'Top category: ' + top.cat + ' — ' + money(top.spent) + ' (' + Math.round((top.spent / total) * 100) + '% of spending).'
    : 'No expenses yet.';
}

function renderTx() {
  var filter = document.getElementById('filterCat').value;
  var rows = state.tx.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
  if (filter) rows = rows.filter(function (t) { return t.cat === filter; });
  var html = '';
  rows.forEach(function (t) {
    var idx = state.tx.indexOf(t);
    var amt = (t.type === 'income' ? '+' : '−') + money(t.amount);
    var cls = t.type === 'income' ? 'num pos' : 'num';
    html += '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.desc) + '</td><td>' + esc(t.cat) +
      '</td><td class="' + cls + '">' + amt + '</td>' +
      '<td><button class="danger" data-del="' + idx + '" title="Delete">×</button></td></tr>';
  });
  document.getElementById('txBody').innerHTML = html || '<tr><td colspan="5">No transactions match this filter.</td></tr>';
}

function renderGoals() {
  var html = '';
  GOALS.forEach(function (g) {
    var pct = Math.round((g.saved / g.target) * 100);
    html += '<div class="goal"><div class="top"><span>' + esc(g.name) + '</span><span>' +
      money(g.saved) + ' of ' + money(g.target) + ' · ' + pct + '%</span></div>' +
      '<div class="bar"><div style="width:' + Math.min(pct, 100) + '%"></div></div></div>';
  });
  document.getElementById('goals').innerHTML = html;
}

function renderBills() {
  var html = '';
  BILLS.forEach(function (b) {
    html += '<li><span>' + esc(b.name) + ' · due ' + esc(b.due) + '</span><span>' + money(b.amount) + ' · ' + esc(b.status) + '</span></li>';
  });
  document.getElementById('bills').innerHTML = html;
}

function renderAll() {
  renderSummary();
  renderBudgets();
  drawChart();
  renderTx();
  renderGoals();
  renderBills();
}

function downloadBlob(blob, name) {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

function exportCsv() {
  var lines = ['Date,Description,Category,Type,Amount'];
  state.tx.forEach(function (t) {
    lines.push([t.date, '"' + t.desc.replace(/"/g, '""') + '"', t.cat, t.type, t.amount.toFixed(2)].join(','));
  });
  downloadBlob(new Blob([lines.join('\n')], { type: 'text/csv' }), 'homebudget-november-2026.csv');
}

// Save a PNG picture of the whole dashboard, rendered from the live page.
// The chart canvas is swapped for an image first, so it survives the capture.
function snapshot() {
  var node = document.getElementById('app');
  var clone = node.cloneNode(true);
  var liveCanvas = document.getElementById('chart');
  var cloneCanvas = clone.querySelector('#chart');
  if (liveCanvas && cloneCanvas) {
    var img = document.createElement('img');
    img.src = liveCanvas.toDataURL('image/png');
    img.style.width = '100%';
    cloneCanvas.replaceWith(img);
  }
  var css = document.querySelector('style').textContent;
  var xml = new XMLSerializer().serializeToString(clone);
  var xhtml = '<div xmlns="http://www.w3.org/1999/xhtml"><style>' + css + '</style>' + xml + '</div>';
  var w = 1280;
  var h = Math.min(node.scrollHeight, 1500);
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">' +
    '<foreignObject width="100%" height="100%">' + xhtml + '</foreignObject></svg>';
  var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  var picture = new Image();
  picture.onload = function () {
    var scale = Math.min(1, 1280 / Math.max(w, h));
    var c = document.createElement('canvas');
    c.width = Math.round(w * scale);
    c.height = Math.round(h * scale);
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#f4f6f8';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(picture, 0, 0, c.width, c.height);
    c.toBlob(function (blob) { downloadBlob(blob, 'homebudget-dashboard.png'); }, 'image/png');
  };
  picture.src = url;
}

// ---- wiring ----
(function init() {
  var filterCat = document.getElementById('filterCat');
  var fCat = document.getElementById('fCat');
  CATEGORIES.forEach(function (c) {
    var o1 = document.createElement('option'); o1.value = c; o1.textContent = c; filterCat.appendChild(o1);
    var o2 = document.createElement('option'); o2.value = c; o2.textContent = c; fCat.appendChild(o2);
  });
  var oInc = document.createElement('option'); oInc.value = 'Income'; oInc.textContent = 'Income';
  filterCat.appendChild(oInc);

  filterCat.addEventListener('change', renderTx);

  document.getElementById('txBody').addEventListener('click', function (e) {
    var idx = e.target && e.target.getAttribute ? e.target.getAttribute('data-del') : null;
    if (idx === null) return;
    state.tx.splice(Number(idx), 1);
    save();
    renderAll();
  });

  document.getElementById('addForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var type = document.getElementById('fType').value;
    var amount = parseFloat(document.getElementById('fAmount').value);
    if (!amount || amount <= 0) return;
    state.tx.push({
      date: document.getElementById('fDate').value || '2026-11-29',
      desc: document.getElementById('fDesc').value.trim(),
      cat: type === 'income' ? 'Income' : document.getElementById('fCat').value,
      amount: Math.round(amount * 100) / 100,
      type: type,
    });
    save();
    renderAll();
    e.target.reset();
    document.getElementById('fDate').value = '2026-11-29';
  });

  document.getElementById('exportCsv').addEventListener('click', exportCsv);
  document.getElementById('snapshot').addEventListener('click', snapshot);
  document.getElementById('resetDemo').addEventListener('click', function () {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  });

  renderAll();
})();
