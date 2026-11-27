// Budget Rumah — views: turns state into HTML for each tab. No network,
// no side effects beyond returning markup and the numbers the charts need.

import { CATEGORIES, TIPS, categoryById, monthLabel } from "./data.js";
import { formatShort } from "./charts.js";

export function fmt(n) {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function monthTransactions(state, monthId) {
  return state.transactions.filter((t) => t.date.startsWith(monthId));
}

export function monthTotals(state, monthId) {
  const txs = monthTransactions(state, monthId);
  let income = 0;
  let spending = 0;
  const byCategory = {};
  for (const c of CATEGORIES) byCategory[c.id] = 0;
  for (const t of txs) {
    if (t.type === "in") income += t.amount;
    else {
      spending += t.amount;
      if (t.category && byCategory[t.category] !== undefined) byCategory[t.category] += t.amount;
    }
  }
  return { income, spending, remaining: income - spending, byCategory };
}

export function savingsRate(state, monthId) {
  const t = monthTotals(state, monthId);
  if (t.income <= 0) return 0;
  const saved = (t.byCategory.tabungan || 0) + (t.byCategory.darurat || 0);
  return saved / t.income;
}

function dateLabel(iso) {
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"][Number(m) - 1]} ${y}`;
}

// ---- Dashboard ------------------------------------------------------------

export function renderStats(state) {
  const t = monthTotals(state, state.month);
  const rate = savingsRate(state, state.month);
  const remainingClass = t.remaining < 0 ? "stat-value danger" : "stat-value";
  return `
    <div class="stat-card">
      <div class="stat-label">Pemasukan ${escapeHtml(monthLabel(state.month))}</div>
      <div class="stat-value">${fmt(t.income)}</div>
      <div class="stat-sub">Gaji + pemasukan lain</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Pengeluaran</div>
      <div class="stat-value">${fmt(t.spending)}</div>
      <div class="stat-sub">${fmt(t.spending)} dari ${fmt(t.income)} terpakai</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Sisa Uang</div>
      <div class="${remainingClass}">${fmt(t.remaining)}</div>
      <div class="stat-sub">${t.remaining < 0 ? "Pengeluaran melebihi pemasukan!" : "Aman — masih ada sisa"}</div>
    </div>
    <div class="stat-card highlight">
      <div class="stat-label">Tingkat Tabungan</div>
      <div class="stat-value">${Math.round(rate * 100)}%</div>
      <div class="stat-sub">dari pemasukan disisihkan (${fmt((t.byCategory.tabungan || 0) + (t.byCategory.darurat || 0))})</div>
    </div>`;
}

export function renderAlert(state) {
  const t = monthTotals(state, state.month);
  const over = CATEGORIES.filter((c) => t.byCategory[c.id] > state.budgets[c.id]);
  const near = CATEGORIES.filter(
    (c) => t.byCategory[c.id] > state.budgets[c.id] * 0.8 && t.byCategory[c.id] <= state.budgets[c.id],
  );
  if (over.length > 0) {
    const names = over.map((c) => `${c.name} (${Math.round((t.byCategory[c.id] / state.budgets[c.id]) * 100)}%)`).join(", ");
    return `<div class="alert danger"><strong>Perhatian:</strong> anggaran ${escapeHtml(names)} sudah lewat batas bulan ini. Cek tab Perencana untuk menyesuaikan.</div>`;
  }
  if (near.length > 0) {
    const names = near.map((c) => c.name).join(", ");
    return `<div class="alert warn"><strong>Harga naik, waspada:</strong> ${escapeHtml(names)} sudah melewati 80% anggaran bulan ini. Masak di rumah dan tunda belanja yang tidak mendesak.</div>`;
  }
  return `<div class="alert ok"><strong>Semua terkendali:</strong> tidak ada kategori yang melewati 80% anggaran bulan ini.</div>`;
}

export function donutSlices(state) {
  const t = monthTotals(state, state.month);
  return CATEGORIES.map((c) => ({
    label: c.name,
    value: t.byCategory[c.id] || 0,
    color: c.color,
  })).filter((s) => s.value > 0);
}

export function donutLegend(slices) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  return slices
    .map(
      (s) => `<li><span class="dot" style="background:${s.color}"></span>
        <span class="legend-name">${escapeHtml(s.label)}</span>
        <span class="legend-amount">${fmt(s.value)}</span>
        <span class="legend-pct">${total ? Math.round((s.value / total) * 100) : 0}%</span></li>`,
    )
    .join("");
}

export function trendMonths(state) {
  const short = { "2026-09": "Sep", "2026-10": "Okt", "2026-11": "Nov" };
  return ["2026-09", "2026-10", "2026-11"].map((m) => {
    const t = monthTotals(state, m);
    return { label: short[m], income: t.income, spending: t.spending };
  });
}

export function renderRecent(state) {
  const txs = monthTransactions(state, state.month)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5);
  if (txs.length === 0) return `<p class="empty">Belum ada transaksi di bulan ini.</p>`;
  return `<ul class="tx-list compact">${txs.map((t) => txRow(t, false)).join("")}</ul>`;
}

export function txRow(t, withActions) {
  const cat = t.category ? categoryById(t.category) : null;
  const sign = t.type === "in" ? "+" : "−";
  const cls = t.type === "in" ? "amount in" : "amount out";
  return `<li class="tx-row">
    <div class="tx-main">
      <span class="tx-date">${dateLabel(t.date)}</span>
      <span class="tx-note">${escapeHtml(t.note)}</span>
      ${cat ? `<span class="chip" style="--chip:${cat.color}">${escapeHtml(cat.name)}</span>` : `<span class="chip income">Pemasukan</span>`}
    </div>
    <div class="tx-right">
      <span class="${cls}">${sign} ${fmt(t.amount)}</span>
      ${
        withActions
          ? `<button class="btn small" data-action="edit-tx" data-id="${t.id}">Ubah</button>
             <button class="btn small danger-outline" data-action="delete-tx" data-id="${t.id}">Hapus</button>`
          : ""
      }
    </div>
  </li>`;
}

// ---- Planner ---------------------------------------------------------------

export function renderPlanner(state) {
  const t = monthTotals(state, state.month);
  const totalBudget = CATEGORIES.reduce((s, c) => s + (state.budgets[c.id] || 0), 0);
  const rows = CATEGORIES.map((c) => {
    const budget = state.budgets[c.id] || 0;
    const spent = t.byCategory[c.id] || 0;
    const pct = budget > 0 ? (spent / budget) * 100 : 0;
    const barClass = pct > 100 ? "bar over" : pct > 80 ? "bar near" : "bar";
    const status =
      pct > 100
        ? `<span class="status over">Lewat ${fmt(spent - budget)}</span>`
        : `<span class="status">Sisa ${fmt(Math.max(0, budget - spent))}</span>`;
    return `<div class="budget-row">
      <div class="budget-head">
        <span class="budget-name"><span class="dot" style="background:${c.color}"></span>${escapeHtml(c.name)}</span>
        ${status}
      </div>
      <div class="budget-body">
        <label>Anggaran <input type="number" min="0" value="${budget}" data-budget="${c.id}" inputmode="numeric"> </label>
        <div class="progress"><div class="${barClass}" style="width:${Math.min(100, pct)}%"></div></div>
        <div class="budget-numbers">${fmt(spent)} dari ${fmt(budget)} &middot; ${Math.round(pct)}%</div>
      </div>
    </div>`;
  }).join("");
  const remaining = state.income - totalBudget;
  return `
    <div class="planner-top">
      <label class="income-field">Pemasukan bulanan
        <input type="number" min="0" id="income-input" value="${state.income}" inputmode="numeric">
      </label>
      <div class="planner-summary">
        <div>Total anggaran: <strong>${fmt(totalBudget)}</strong></div>
        <div>${remaining >= 0 ? `Belum dialokasikan: <strong>${fmt(remaining)}</strong>` : `Melebihi pemasukan: <strong class="danger-text">${fmt(-remaining)}</strong>`}</div>
      </div>
    </div>
    <div class="budget-list">${rows}</div>
    <div class="form-actions">
      <button class="btn primary" data-action="save-plan">Simpan rencana anggaran</button>
      <button class="btn" data-action="reset-plan">Kembalikan ke rencana awal</button>
      <span class="save-note" id="plan-note"></span>
    </div>`;
}

// ---- Transactions ----------------------------------------------------------

export function renderTxForm(state, editing) {
  const catOptions = CATEGORIES.map(
    (c) => `<option value="${c.id}"${editing && editing.category === c.id ? " selected" : ""}>${escapeHtml(c.name)}</option>`,
  ).join("");
  const type = editing ? editing.type : "out";
  const date = editing ? editing.date : `${state.month}-01`;
  const amount = editing ? editing.amount : "";
  const note = editing ? editing.note : "";
  return `
    <form id="tx-form" class="card form-card">
      <h3>${editing ? "Ubah transaksi" : "Tambah transaksi"}</h3>
      <div class="form-grid">
        <label>Jenis
          <select name="type" id="tx-type">
            <option value="out"${type === "out" ? " selected" : ""}>Pengeluaran</option>
            <option value="in"${type === "in" ? " selected" : ""}>Pemasukan</option>
          </select>
        </label>
        <label>Tanggal
          <input type="date" name="date" id="tx-date" value="${date}" required>
        </label>
        <label>Kategori
          <select name="category" id="tx-category">${catOptions}</select>
        </label>
        <label>Jumlah (Rp)
          <input type="number" name="amount" id="tx-amount" min="1000" value="${amount}" placeholder="mis. 150000" required inputmode="numeric">
        </label>
        <label class="wide">Keterangan
          <input type="text" name="note" id="tx-note" maxlength="80" value="${escapeHtml(note)}" placeholder="mis. Belanja pasar minggu 5" required>
        </label>
      </div>
      <div class="form-actions">
        <button class="btn primary" type="submit">${editing ? "Simpan perubahan" : "Tambah transaksi"}</button>
        ${editing ? `<button class="btn" type="button" data-action="cancel-edit">Batal</button>` : ""}
        <span class="save-note" id="tx-note-msg"></span>
      </div>
    </form>`;
}

export function renderTxFilters(state, filter) {
  const catOptions = `<option value="">Semua kategori</option>` + CATEGORIES.map(
    (c) => `<option value="${c.id}"${filter.category === c.id ? " selected" : ""}>${escapeHtml(c.name)}</option>`,
  ).join("");
  return `
    <div class="filters">
      <label>Kategori
        <select id="filter-category">${catOptions}</select>
      </label>
      <label>Jenis
        <select id="filter-type">
          <option value=""${filter.type === "" ? " selected" : ""}>Semua</option>
          <option value="in"${filter.type === "in" ? " selected" : ""}>Pemasukan</option>
          <option value="out"${filter.type === "out" ? " selected" : ""}>Pengeluaran</option>
        </select>
      </label>
    </div>`;
}

export function renderTxList(state, filter) {
  let txs = monthTransactions(state, state.month).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  if (filter.category) txs = txs.filter((t) => t.category === filter.category);
  if (filter.type) txs = txs.filter((t) => t.type === filter.type);
  const totalIn = txs.filter((t) => t.type === "in").reduce((s, t) => s + t.amount, 0);
  const totalOut = txs.filter((t) => t.type === "out").reduce((s, t) => s + t.amount, 0);
  const list = txs.length
    ? `<ul class="tx-list">${txs.map((t) => txRow(t, true)).join("")}</ul>`
    : `<p class="empty">Tidak ada transaksi yang cocok dengan filter ini.</p>`;
  return { html: list, summary: `${txs.length} transaksi &middot; masuk ${fmt(totalIn)} &middot; keluar ${fmt(totalOut)}` };
}

// ---- Goals & tips ----------------------------------------------------------

export function renderGoals(state) {
  return state.goals
    .map((g) => {
      const pct = g.target > 0 ? Math.min(100, (g.saved / g.target) * 100) : 0;
      const left = Math.max(0, g.target - g.saved);
      return `<article class="goal-card">
        <div class="goal-head">
          <h3>${escapeHtml(g.name)}</h3>
          <span class="goal-pct">${Math.round(pct)}%</span>
        </div>
        <p class="goal-note">${escapeHtml(g.note)}</p>
        <div class="progress big"><div class="bar" style="width:${pct}%"></div></div>
        <div class="goal-numbers">${fmt(g.saved)} dari ${fmt(g.target)} &middot; kurang ${fmt(left)}</div>
        <div class="goal-add">
          <input type="number" min="1000" placeholder="Tambah dana (Rp)" data-goal-amount="${g.id}" inputmode="numeric">
          <button class="btn primary small" data-action="add-goal-funds" data-id="${g.id}">Tambah dana</button>
          ${g.custom ? `<button class="btn small danger-outline" data-action="delete-goal" data-id="${g.id}">Hapus</button>` : ""}
        </div>
      </article>`;
    })
    .join("");
}

export function renderTips() {
  return TIPS.map(
    (tip, i) => `<article class="tip-card">
      <div class="tip-num">${i + 1}</div>
      <h3>${escapeHtml(tip.title)}</h3>
      <p>${escapeHtml(tip.body)}</p>
    </article>`,
  ).join("");
}

export { formatShort };
