const form = document.querySelector('#transaction-form');
const list = document.querySelector('#transactions');
const emptyState = document.querySelector('#empty-state');
const balanceElement = document.querySelector('#balance');
const incomeElement = document.querySelector('#income');
const expensesElement = document.querySelector('#expenses');
const clearButton = document.querySelector('#clear-all');
const STORAGE_KEY = 'budget-buddy-transactions';

let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

function formatMoney(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function render() {
  const income = transactions.filter(item => item.type === 'income').reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions.filter(item => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0);
  balanceElement.textContent = formatMoney(income - expenses);
  incomeElement.textContent = formatMoney(income);
  expensesElement.textContent = formatMoney(expenses);
  list.innerHTML = '';
  emptyState.hidden = transactions.length > 0;

  transactions.forEach(item => {
    const row = document.createElement('li');
    row.innerHTML = `
      <div><strong>${escapeHtml(item.description)}</strong><div class="meta">${item.category}</div></div>
      <span class="money ${item.type}">${item.type === 'income' ? '+' : '-'}${formatMoney(item.amount)}</span>
      <button class="delete" data-id="${item.id}" aria-label="Delete ${escapeHtml(item.description)}">Delete</button>`;
    list.appendChild(row);
  });
}

function escapeHtml(text) {
  const container = document.createElement('div');
  container.textContent = text;
  return container.innerHTML;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const description = document.querySelector('#description').value.trim();
  const amount = Number(document.querySelector('#amount').value);
  const type = document.querySelector('#type').value;
  const category = document.querySelector('#category').value;
  if (!description || !Number.isFinite(amount) || amount <= 0) return;
  transactions.unshift({ id: crypto.randomUUID(), description, amount, type, category });
  saveTransactions();
  form.reset();
  render();
});

list.addEventListener('click', event => {
  const id = event.target.dataset.id;
  if (!id) return;
  transactions = transactions.filter(item => item.id !== id);
  saveTransactions();
  render();
});

clearButton.addEventListener('click', () => {
  if (!transactions.length || !confirm('Delete every transaction?')) return;
  transactions = [];
  saveTransactions();
  render();
});

render();
