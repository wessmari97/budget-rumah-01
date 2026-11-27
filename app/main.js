// Budget Rumah — main: state in localStorage, tab routing by hash, and every
// control wired up. The site works fully offline from its own files.

import {
  CATEGORIES,
  MONTHS,
  MONTHLY_INCOME,
  DEFAULT_BUDGETS,
  SEED_TRANSACTIONS,
  SEED_GOALS,
  monthLabel,
} from "./data.js";
import { drawDonut, drawTrend } from "./charts.js";
import {
  fmt,
  renderStats,
  renderAlert,
  donutSlices,
  donutLegend,
  trendMonths,
  renderRecent,
  renderPlanner,
  renderTxForm,
  renderTxFilters,
  renderTxList,
  renderGoals,
  renderTips,
  monthTotals,
} from "./views.js";

const STORAGE_KEY = "budget-rumah-v1";
const VIEWS = ["beranda", "perencana", "transaksi", "tujuan"];

function seedState() {
  return {
    income: MONTHLY_INCOME,
    month: "2026-11",
    budgets: { ...DEFAULT_BUDGETS },
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const s = JSON.parse(raw);
    if (!s || !Array.isArray(s.transactions) || !Array.isArray(s.goals)) return seedState();
    return {
      income: typeof s.income === "number" ? s.income : MONTHLY_INCOME,
      month: typeof s.month === "string" ? s.month : "2026-11",
      budgets: { ...DEFAULT_BUDGETS, ...(s.budgets || {}) },
      transactions: s.transactions,
      goals: s.goals,
    };
  } catch {
    return seedState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

const state = loadState();
let editingId = null;
let filter = { category: "", type: "" };

function $(sel) {
  return document.querySelector(sel);
}

function currentView() {
  const hash = (location.hash || "#beranda").replace("#", "");
  return VIEWS.includes(hash) ? hash : "beranda";
}

function render() {
  const view = currentView();
  for (const v of VIEWS) {
    const section = document.getElementById("view-" + v);
    if (section) section.hidden = v !== view;
    const tab = document.querySelector(`[data-view="${v}"]`);
    if (tab) tab.classList.toggle("active", v === view);
  }
  const monthSelect = $("#month-select");
  if (monthSelect && monthSelect.value !== state.month) monthSelect.value = state.month;
  document.getElementById("month-title").textContent = monthLabel(state.month);

  if (view === "beranda") renderDashboard();
  if (view === "perencana") renderPlannerView();
  if (view === "transaksi") renderTransactionsView();
  if (view === "tujuan") renderGoalsView();
}

function renderDashboard() {
  $("#stats").innerHTML = renderStats(state);
  $("#alert").innerHTML = renderAlert(state);
  const slices = donutSlices(state);
  const t = monthTotals(state, state.month);
  drawDonut($("#donut"), slices, "Total keluar", slices.length ? fmt(t.spending) : "Rp0");
  $("#donut-legend").innerHTML = donutLegend(slices);
  drawTrend($("#trend"), trendMonths(state));
  $("#recent").innerHTML = renderRecent(state);
}

function renderPlannerView() {
  $("#planner").innerHTML = renderPlanner(state);
}

function renderTransactionsView() {
  const editing = editingId ? state.transactions.find((t) => t.id === editingId) || null : null;
  $("#tx-form-wrap").innerHTML = renderTxForm(state, editing);
  const form = $("#tx-form");
  form.addEventListener("submit", onTxSubmit);
  const typeSel = $("#tx-type");
  typeSel.addEventListener("change", () => {
    $("#tx-category").disabled = typeSel.value === "in";
  });
  $("#tx-category").disabled = typeSel.value === "in";
  $("#tx-filters").innerHTML = renderTxFilters(state, filter);
  $("#filter-category").addEventListener("change", (e) => {
    filter.category = e.target.value;
    refreshTxList();
  });
  $("#filter-type").addEventListener("change", (e) => {
    filter.type = e.target.value;
    refreshTxList();
  });
  refreshTxList();
}

function refreshTxList() {
  const { html, summary } = renderTxList(state, filter);
  $("#tx-list-wrap").innerHTML = html;
  $("#tx-summary").textContent = summary.replace(/&middot;/g, "·");
}

function renderGoalsView() {
  $("#goals").innerHTML = renderGoals(state);
  $("#tips").innerHTML = renderTips();
}

function onTxSubmit(e) {
  e.preventDefault();
  const type = $("#tx-type").value;
  const date = $("#tx-date").value;
  const category = type === "in" ? null : $("#tx-category").value;
  const note = $("#tx-note").value.trim();
  const amount = Math.round(Number($("#tx-amount").value));
  const msg = $("#tx-note-msg");
  if (!date || !note || !Number.isFinite(amount) || amount <= 0) {
    msg.textContent = "Isi tanggal, keterangan, dan jumlah yang valid (lebih dari Rp0).";
    return;
  }
  if (editingId) {
    const tx = state.transactions.find((t) => t.id === editingId);
    if (tx) {
      tx.type = type;
      tx.date = date;
      tx.category = category;
      tx.note = note;
      tx.amount = amount;
    }
    editingId = null;
    msg.textContent = "Transaksi berhasil diubah.";
  } else {
    state.transactions.push({
      id: "t-" + Date.now().toString(36),
      date,
      type,
      category,
      note,
      amount,
    });
    msg.textContent = "Transaksi berhasil ditambah.";
  }
  saveState();
  render();
}

function onAction(e) {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;

  if (action === "edit-tx") {
    editingId = id;
    renderTransactionsView();
    document.getElementById("tx-form").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  if (action === "delete-tx") {
    const tx = state.transactions.find((t) => t.id === id);
    if (tx && window.confirm(`Hapus transaksi "${tx.note}" (${fmt(tx.amount)})?`)) {
      state.transactions = state.transactions.filter((t) => t.id !== id);
      if (editingId === id) editingId = null;
      saveState();
      render();
    }
  }
  if (action === "cancel-edit") {
    editingId = null;
    renderTransactionsView();
  }
  if (action === "save-plan") {
    const income = Math.round(Number($("#income-input").value));
    if (!Number.isFinite(income) || income <= 0) {
      $("#plan-note").textContent = "Pemasukan harus lebih dari Rp0.";
      return;
    }
    const budgets = {};
    for (const c of CATEGORIES) {
      const input = document.querySelector(`[data-budget="${c.id}"]`);
      const v = Math.round(Number(input.value));
      budgets[c.id] = Number.isFinite(v) && v >= 0 ? v : 0;
    }
    state.income = income;
    state.budgets = budgets;
    saveState();
    renderPlannerView();
    $("#plan-note").textContent = "Rencana anggaran tersimpan.";
  }
  if (action === "reset-plan") {
    if (window.confirm("Kembalikan anggaran ke rencana awal (Rp7.500.000)?")) {
      state.income = MONTHLY_INCOME;
      state.budgets = { ...DEFAULT_BUDGETS };
      saveState();
      renderPlannerView();
      $("#plan-note").textContent = "Rencana awal dipulihkan.";
    }
  }
  if (action === "add-goal-funds") {
    const input = document.querySelector(`[data-goal-amount="${id}"]`);
    const amount = Math.round(Number(input.value));
    const goal = state.goals.find((g) => g.id === id);
    if (!goal) return;
    if (!Number.isFinite(amount) || amount <= 0) {
      input.focus();
      input.placeholder = "Isi jumlah dulu (Rp)";
      return;
    }
    goal.saved += amount;
    saveState();
    renderGoalsView();
  }
  if (action === "delete-goal") {
    const goal = state.goals.find((g) => g.id === id);
    if (goal && window.confirm(`Hapus tujuan "${goal.name}"?`)) {
      state.goals = state.goals.filter((g) => g.id !== id);
      saveState();
      renderGoalsView();
    }
  }
  if (action === "reset-data") {
    if (window.confirm("Kembalikan semua data ke contoh awal? Perubahan Anda akan hilang.")) {
      const fresh = seedState();
      state.income = fresh.income;
      state.month = fresh.month;
      state.budgets = fresh.budgets;
      state.transactions = fresh.transactions;
      state.goals = fresh.goals;
      editingId = null;
      filter = { category: "", type: "" };
      saveState();
      render();
    }
  }
}

function onGoalSubmit(e) {
  e.preventDefault();
  const name = $("#goal-name").value.trim();
  const target = Math.round(Number($("#goal-target").value));
  const saved = Math.round(Number($("#goal-saved").value)) || 0;
  const msg = $("#goal-note-msg");
  if (!name || !Number.isFinite(target) || target <= 0) {
    msg.textContent = "Isi nama tujuan dan target yang valid (lebih dari Rp0).";
    return;
  }
  state.goals.push({
    id: "g-" + Date.now().toString(36),
    name,
    note: "Tujuan baru — tambahkan dana sedikit demi sedikit.",
    target,
    saved: Math.min(saved, target),
    custom: true,
  });
  saveState();
  renderGoalsView();
  msg.textContent = `Tujuan "${name}" berhasil ditambah.`;
}

function init() {
  const monthSelect = $("#month-select");
  for (const m of MONTHS) {
    const opt = document.createElement("option");
    opt.value = m.id;
    opt.textContent = m.label;
    monthSelect.appendChild(opt);
  }
  monthSelect.value = state.month;
  monthSelect.addEventListener("change", () => {
    state.month = monthSelect.value;
    saveState();
    render();
  });

  document.querySelectorAll("[data-view]").forEach((tab) => {
    tab.addEventListener("click", () => {
      location.hash = "#" + tab.dataset.view;
    });
  });
  window.addEventListener("hashchange", render);
  document.addEventListener("click", onAction);
  document.getElementById("goal-form").addEventListener("submit", onGoalSubmit);
  window.addEventListener("resize", () => {
    if (currentView() === "beranda") renderDashboard();
  });
  render();
}

init();
