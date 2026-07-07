// Data Management
let appData = {
    transactions: [],
    budgets: [],
    pots: [],
    recurringBills: []
};

// Pagination state
let currentPage = 1;
const itemsPerPage = 10;

// Theme colors
const themeColors = {
    green: '#22C55E',
    blue: '#3B82F6',
    purple: '#8B5CF6',
    orange: '#F97316',
    pink: '#EC4899'
};

// Category colors
const categoryColors = {
    Income: themeColors.green,
    Food: themeColors.orange,
    Entertainment: themeColors.purple,
    Transportation: themeColors.blue,
    Shopping: themeColors.pink,
    Health: themeColors.green,
    Bills: themeColors.red
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initializeNavigation();
    initializeOverview();
    initializeTransactions();
    initializeBudgets();
    initializePots();
    initializeRecurringBills();
    initializeModal();
    initializeKeyboardNavigation();
});

// Load data from JSON file
async function loadData() {
    try {
        const response = await fetch('data.json');
        appData = await response.json();
    } catch (error) {
        console.error('Error loading data:', error);
        // Use default data if file not found
        appData = {
            transactions: [],
            budgets: [],
            pots: [],
            recurringBills: []
        };
    }
}

// Navigation
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page');
    const textBtns = document.querySelectorAll('.text-btn');

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            const targetPage = link.dataset.page;
            navigateToPage(targetPage);
        });
    });

    textBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetPage = btn.dataset.page;
            if (targetPage) {
                navigateToPage(targetPage);
            }
        });
    });
}

function navigateToPage(pageName) {
    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === pageName) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        } else {
            link.removeAttribute('aria-current');
        }
    });

    // Update pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
        if (page.id === pageName) {
            page.classList.add('active');
        }
    });

    // Refresh page content
    if (pageName === 'overview') {
        initializeOverview();
    } else if (pageName === 'transactions') {
        renderTransactions();
    } else if (pageName === 'budgets') {
        renderBudgets();
    } else if (pageName === 'pots') {
        renderPots();
    } else if (pageName === 'recurring') {
        renderRecurringBills();
    }
}

// Overview Page
function initializeOverview() {
    updateBalance();
    updateStats();
    renderRecentTransactions();
    renderBudgetOverview();
    renderPotsOverview();
    renderUpcomingBills();
}

function updateBalance() {
    const totalIncome = appData.transactions
        .filter(t => t.amount > 0)
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = appData.transactions
        .filter(t => t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    const totalBalance = totalIncome - totalExpenses;
    
    document.getElementById('totalBalance').textContent = formatCurrency(totalBalance);
}

function updateStats() {
    const totalIncome = appData.transactions
        .filter(t => t.amount > 0)
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = appData.transactions
        .filter(t => t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    const totalSavings = appData.pots.reduce((sum, pot) => sum + pot.saved, 0);
    
    document.getElementById('totalIncome').textContent = formatCurrency(totalIncome);
    document.getElementById('totalExpenses').textContent = formatCurrency(totalExpenses);
    document.getElementById('totalSavings').textContent = formatCurrency(totalSavings);
}

function renderRecentTransactions() {
    const container = document.getElementById('recentTransactions');
    const recentTransactions = appData.transactions
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    container.innerHTML = recentTransactions.map(transaction => `
        <div class="transaction-item">
            <div class="transaction-info">
                <div class="transaction-icon" style="background-color: ${categoryColors[transaction.category] || '#6B7280'}">
                    ${transaction.name.charAt(0).toUpperCase()}
                </div>
                <div class="transaction-details">
                    <span class="transaction-name">${transaction.name}</span>
                    <span class="transaction-date">${formatDate(transaction.date)}</span>
                </div>
            </div>
            <span class="transaction-amount ${transaction.amount >= 0 ? 'positive' : 'negative'}">
                ${transaction.amount >= 0 ? '+' : ''}${formatCurrency(transaction.amount)}
            </span>
        </div>
    `).join('');
}

function renderBudgetOverview() {
    const container = document.getElementById('budgetOverview');
    container.innerHTML = appData.budgets.slice(0, 3).map(budget => {
        const percentage = Math.min((budget.spent / budget.limit) * 100, 100);
        const color = themeColors[budget.theme] || themeColors.blue;
        
        return `
            <div class="budget-card">
                <div class="budget-header">
                    <span class="budget-category">
                        <span class="budget-category-dot" style="background-color: ${color}"></span>
                        ${budget.category}
                    </span>
                    <span class="budget-amount">${formatCurrency(budget.spent)} of ${formatCurrency(budget.limit)}</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${percentage}%; background-color: ${color}"></div>
                </div>
                <div class="budget-footer">
                    <span>${percentage.toFixed(0)}%</span>
                    <span>${formatCurrency(budget.limit - budget.spent)} remaining</span>
                </div>
            </div>
        `;
    }).join('');
}

function renderPotsOverview() {
    const container = document.getElementById('potsOverview');
    container.innerHTML = appData.pots.slice(0, 4).map(pot => {
        const percentage = Math.min((pot.saved / pot.target) * 100, 100);
        const color = themeColors[pot.theme] || themeColors.blue;
        
        return `
            <div class="pot-card">
                <div class="pot-header">
                    <span class="pot-name">${pot.name}</span>
                    <span class="pot-amount">${formatCurrency(pot.saved)}</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${percentage}%; background-color: ${color}"></div>
                </div>
                <div class="pot-target">Target: ${formatCurrency(pot.target)}</div>
            </div>
        `;
    }).join('');
}

function renderUpcomingBills() {
    const container = document.getElementById('upcomingBills');
    const upcomingBills = appData.recurringBills
        .filter(bill => !bill.paidThisMonth)
        .sort((a, b) => new Date(a.nextDueDate) - new Date(b.nextDueDate))
        .slice(0, 4);
    
    container.innerHTML = upcomingBills.map(bill => `
        <div class="bill-item">
            <div class="bill-info">
                <div class="bill-icon">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10 2C5.58172 2 2 5.58172 2 10C2 14.4183 5.58172 18 10 18C14.4183 18 18 14.4183 18 10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                        <path d="M14 6H18V2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
                <div class="bill-details">
                    <span class="bill-name">${bill.name}</span>
                    <span class="bill-due">Due ${formatDate(bill.nextDueDate)}</span>
                </div>
            </div>
            <div>
                <span class="bill-amount">${formatCurrency(bill.amount)}</span>
                <span class="bill-status unpaid">Unpaid</span>
            </div>
        </div>
    `).join('');
}

// Transactions Page
function initializeTransactions() {
    const searchInput = document.getElementById('transactionSearch');
    const categoryFilter = document.getElementById('categoryFilter');
    const sortFilter = document.getElementById('sortFilter');
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');

    searchInput.addEventListener('input', () => {
        currentPage = 1;
        renderTransactions();
    });

    categoryFilter.addEventListener('change', () => {
        currentPage = 1;
        renderTransactions();
    });

    sortFilter.addEventListener('change', () => {
        currentPage = 1;
        renderTransactions();
    });

    prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderTransactions();
        }
    });

    nextBtn.addEventListener('click', () => {
        const filteredTransactions = getFilteredTransactions();
        const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            renderTransactions();
        }
    });

    renderTransactions();
}

function getFilteredTransactions() {
    const searchTerm = document.getElementById('transactionSearch').value.toLowerCase();
    const categoryFilter = document.getElementById('categoryFilter').value;
    const sortFilter = document.getElementById('sortFilter').value;

    let filtered = [...appData.transactions];

    // Filter by search
    if (searchTerm) {
        filtered = filtered.filter(t => 
            t.name.toLowerCase().includes(searchTerm) ||
            t.category.toLowerCase().includes(searchTerm)
        );
    }

    // Filter by category
    if (categoryFilter) {
        filtered = filtered.filter(t => t.category === categoryFilter);
    }

    // Sort
    switch (sortFilter) {
        case 'date-desc':
            filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
            break;
        case 'date-asc':
            filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
            break;
        case 'amount-desc':
            filtered.sort((a, b) => b.amount - a.amount);
            break;
        case 'amount-asc':
            filtered.sort((a, b) => a.amount - b.amount);
            break;
        case 'name-asc':
            filtered.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'name-desc':
            filtered.sort((a, b) => b.name.localeCompare(a.name));
            break;
    }

    return filtered;
}

function renderTransactions() {
    const filteredTransactions = getFilteredTransactions();
    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageTransactions = filteredTransactions.slice(startIndex, endIndex);

    const tbody = document.getElementById('transactionsTableBody');
    tbody.innerHTML = pageTransactions.map(transaction => `
        <tr>
            <td>
                <div class="transaction-info">
                    <div class="transaction-icon" style="background-color: ${categoryColors[transaction.category] || '#6B7280'}">
                        ${transaction.name.charAt(0).toUpperCase()}
                    </div>
                    <span class="transaction-name">${transaction.name}</span>
                </div>
            </td>
            <td>
                <span class="category-badge" style="background-color: ${categoryColors[transaction.category] || '#6B7280'}20; color: ${categoryColors[transaction.category] || '#6B7280'}">
                    ${transaction.category}
                </span>
            </td>
            <td>${formatDate(transaction.date)}</td>
            <td class="transaction-amount ${transaction.amount >= 0 ? 'positive' : 'negative'}">
                ${transaction.amount >= 0 ? '+' : ''}${formatCurrency(transaction.amount)}
            </td>
            <td>
                <button class="btn btn-sm btn-secondary" onclick="editTransaction(${transaction.id})" tabindex="0">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteTransaction(${transaction.id})" tabindex="0">Delete</button>
            </td>
        </tr>
    `).join('');

    // Update pagination
    document.getElementById('currentPage').textContent = currentPage;
    document.getElementById('totalPages').textContent = totalPages || 1;
    document.getElementById('prevPage').disabled = currentPage === 1;
    document.getElementById('nextPage').disabled = currentPage >= totalPages;
}

function editTransaction(id) {
    const transaction = appData.transactions.find(t => t.id === id);
    if (!transaction) return;

    const modalBody = document.getElementById('modalBody');
    document.getElementById('modalTitle').textContent = 'Edit Transaction';
    
    modalBody.innerHTML = `
        <form id="editTransactionForm">
            <div class="form-group">
                <label for="editName">Name *</label>
                <input type="text" id="editName" value="${transaction.name}" required>
                <div class="error-message" id="editNameError">Name is required</div>
            </div>
            <div class="form-group">
                <label for="editCategory">Category *</label>
                <select id="editCategory" required>
                    <option value="Income" ${transaction.category === 'Income' ? 'selected' : ''}>Income</option>
                    <option value="Food" ${transaction.category === 'Food' ? 'selected' : ''}>Food</option>
                    <option value="Entertainment" ${transaction.category === 'Entertainment' ? 'selected' : ''}>Entertainment</option>
                    <option value="Transportation" ${transaction.category === 'Transportation' ? 'selected' : ''}>Transportation</option>
                    <option value="Shopping" ${transaction.category === 'Shopping' ? 'selected' : ''}>Shopping</option>
                    <option value="Health" ${transaction.category === 'Health' ? 'selected' : ''}>Health</option>
                    <option value="Bills" ${transaction.category === 'Bills' ? 'selected' : ''}>Bills</option>
                </select>
                <div class="error-message" id="editCategoryError">Category is required</div>
            </div>
            <div class="form-group">
                <label for="editDate">Date *</label>
                <input type="date" id="editDate" value="${transaction.date}" required>
                <div class="error-message" id="editDateError">Date is required</div>
            </div>
            <div class="form-group">
                <label for="editAmount">Amount *</label>
                <input type="number" id="editAmount" value="${transaction.amount}" step="0.01" required>
                <div class="error-message" id="editAmountError">Amount is required</div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()" tabindex="0">Cancel</button>
                <button type="submit" class="btn btn-primary" tabindex="0">Save Changes</button>
            </div>
        </form>
    `;

    openModal();

    document.getElementById('editTransactionForm').addEventListener('submit', (e) => {
        e.preventDefault();
        if (validateTransactionForm()) {
            const updatedTransaction = {
                ...transaction,
                name: document.getElementById('editName').value,
                category: document.getElementById('editCategory').value,
                date: document.getElementById('editDate').value,
                amount: parseFloat(document.getElementById('editAmount').value)
            };

            const index = appData.transactions.findIndex(t => t.id === id);
            appData.transactions[index] = updatedTransaction;
            
            closeModal();
            renderTransactions();
            initializeOverview();
        }
    });
}

function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        appData.transactions = appData.transactions.filter(t => t.id !== id);
        renderTransactions();
        initializeOverview();
    }
}

function validateTransactionForm() {
    let isValid = true;
    const name = document.getElementById('editName');
    const category = document.getElementById('editCategory');
    const date = document.getElementById('editDate');
    const amount = document.getElementById('editAmount');

    // Reset errors
    [name, category, date, amount].forEach(el => {
        el.classList.remove('error');
        document.getElementById(el.id + 'Error').classList.remove('visible');
    });

    if (!name.value.trim()) {
        name.classList.add('error');
        document.getElementById('editNameError').classList.add('visible');
        isValid = false;
    }

    if (!category.value) {
        category.classList.add('error');
        document.getElementById('editCategoryError').classList.add('visible');
        isValid = false;
    }

    if (!date.value) {
        date.classList.add('error');
        document.getElementById('editDateError').classList.add('visible');
        isValid = false;
    }

    if (!amount.value || isNaN(amount.value)) {
        amount.classList.add('error');
        document.getElementById('editAmountError').classList.add('visible');
        isValid = false;
    }

    return isValid;
}

// Budgets Page
function initializeBudgets() {
    const addBudgetBtn = document.getElementById('addBudgetBtn');
    addBudgetBtn.addEventListener('click', openAddBudgetModal);
    renderBudgets();
}

function renderBudgets() {
    const container = document.getElementById('budgetsGrid');
    container.innerHTML = appData.budgets.map(budget => {
        const percentage = Math.min((budget.spent / budget.limit) * 100, 100);
        const color = themeColors[budget.theme] || themeColors.blue;
        const categoryTransactions = appData.transactions
            .filter(t => t.category === budget.category && t.amount < 0)
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 3);

        return `
            <div class="budget-detail-card">
                <div class="budget-detail-header">
                    <div>
                        <h3 class="budget-detail-title">${formatCurrency(budget.spent)}</h3>
                        <span class="budget-detail-category">${budget.category}</span>
                    </div>
                    <div class="budget-actions">
                        <button class="btn btn-sm btn-secondary" onclick="editBudget(${budget.id})" tabindex="0">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteBudget(${budget.id})" tabindex="0">Delete</button>
                    </div>
                </div>
                <div class="budget-detail-amount">${percentage.toFixed(0)}%</div>
                <div class="budget-detail-limit">Limit: ${formatCurrency(budget.limit)}</div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${percentage}%; background-color: ${color}"></div>
                </div>
                <div class="budget-transactions">
                    <h3>Latest Transactions</h3>
                    ${categoryTransactions.length > 0 ? categoryTransactions.map(t => `
                        <div class="budget-transaction-item">
                            <span>${t.name}</span>
                            <span>${formatCurrency(t.amount)}</span>
                        </div>
                    `).join('') : '<p style="color: var(--text-secondary); font-size: 0.85rem;">No transactions yet</p>'}
                </div>
            </div>
        `;
    }).join('');
}

function openAddBudgetModal() {
    const modalBody = document.getElementById('modalBody');
    document.getElementById('modalTitle').textContent = 'Add New Budget';
    
    modalBody.innerHTML = `
        <form id="addBudgetForm">
            <div class="form-group">
                <label for="budgetCategory">Category *</label>
                <select id="budgetCategory" required>
                    <option value="">Select category</option>
                    <option value="Food">Food</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Transportation">Transportation</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Health">Health</option>
                    <option value="Bills">Bills</option>
                </select>
                <div class="error-message" id="budgetCategoryError">Category is required</div>
            </div>
            <div class="form-group">
                <label for="budgetLimit">Limit *</label>
                <input type="number" id="budgetLimit" step="0.01" min="0" required>
                <div class="error-message" id="budgetLimitError">Limit is required</div>
            </div>
            <div class="form-group">
                <label for="budgetTheme">Theme *</label>
                <select id="budgetTheme" required>
                    <option value="green">Green</option>
                    <option value="blue">Blue</option>
                    <option value="purple">Purple</option>
                    <option value="orange">Orange</option>
                    <option value="pink">Pink</option>
                </select>
                <div class="error-message" id="budgetThemeError">Theme is required</div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()" tabindex="0">Cancel</button>
                <button type="submit" class="btn btn-primary" tabindex="0">Add Budget</button>
            </div>
        </form>
    `;

    openModal();

    document.getElementById('addBudgetForm').addEventListener('submit', (e) => {
        e.preventDefault();
        if (validateBudgetForm()) {
            const newBudget = {
                id: Date.now(),
                category: document.getElementById('budgetCategory').value,
                limit: parseFloat(document.getElementById('budgetLimit').value),
                spent: 0,
                theme: document.getElementById('budgetTheme').value
            };

            appData.budgets.push(newBudget);
            closeModal();
            renderBudgets();
            initializeOverview();
        }
    });
}

function editBudget(id) {
    const budget = appData.budgets.find(b => b.id === id);
    if (!budget) return;

    const modalBody = document.getElementById('modalBody');
    document.getElementById('modalTitle').textContent = 'Edit Budget';
    
    modalBody.innerHTML = `
        <form id="editBudgetForm">
            <div class="form-group">
                <label for="editBudgetCategory">Category *</label>
                <select id="editBudgetCategory" required>
                    <option value="Food" ${budget.category === 'Food' ? 'selected' : ''}>Food</option>
                    <option value="Entertainment" ${budget.category === 'Entertainment' ? 'selected' : ''}>Entertainment</option>
                    <option value="Transportation" ${budget.category === 'Transportation' ? 'selected' : ''}>Transportation</option>
                    <option value="Shopping" ${budget.category === 'Shopping' ? 'selected' : ''}>Shopping</option>
                    <option value="Health" ${budget.category === 'Health' ? 'selected' : ''}>Health</option>
                    <option value="Bills" ${budget.category === 'Bills' ? 'selected' : ''}>Bills</option>
                </select>
                <div class="error-message" id="editBudgetCategoryError">Category is required</div>
            </div>
            <div class="form-group">
                <label for="editBudgetLimit">Limit *</label>
                <input type="number" id="editBudgetLimit" value="${budget.limit}" step="0.01" min="0" required>
                <div class="error-message" id="editBudgetLimitError">Limit is required</div>
            </div>
            <div class="form-group">
                <label for="editBudgetTheme">Theme *</label>
                <select id="editBudgetTheme" required>
                    <option value="green" ${budget.theme === 'green' ? 'selected' : ''}>Green</option>
                    <option value="blue" ${budget.theme === 'blue' ? 'selected' : ''}>Blue</option>
                    <option value="purple" ${budget.theme === 'purple' ? 'selected' : ''}>Purple</option>
                    <option value="orange" ${budget.theme === 'orange' ? 'selected' : ''}>Orange</option>
                    <option value="pink" ${budget.theme === 'pink' ? 'selected' : ''}>Pink</option>
                </select>
                <div class="error-message" id="editBudgetThemeError">Theme is required</div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()" tabindex="0">Cancel</button>
                <button type="submit" class="btn btn-primary" tabindex="0">Save Changes</button>
            </div>
        </form>
    `;

    openModal();

    document.getElementById('editBudgetForm').addEventListener('submit', (e) => {
        e.preventDefault();
        if (validateBudgetForm('edit')) {
            const updatedBudget = {
                ...budget,
                category: document.getElementById('editBudgetCategory').value,
                limit: parseFloat(document.getElementById('editBudgetLimit').value),
                theme: document.getElementById('editBudgetTheme').value
            };

            const index = appData.budgets.findIndex(b => b.id === id);
            appData.budgets[index] = updatedBudget;
            
            closeModal();
            renderBudgets();
            initializeOverview();
        }
    });
}

function deleteBudget(id) {
    if (confirm('Are you sure you want to delete this budget?')) {
        appData.budgets = appData.budgets.filter(b => b.id !== id);
        renderBudgets();
        initializeOverview();
    }
}

function validateBudgetForm(prefix = '') {
    let isValid = true;
    const category = document.getElementById(prefix + 'budgetCategory');
    const limit = document.getElementById(prefix + 'budgetLimit');
    const theme = document.getElementById(prefix + 'budgetTheme');

    // Reset errors
    [category, limit, theme].forEach(el => {
        if (el) {
            el.classList.remove('error');
            const errorEl = document.getElementById(el.id + 'Error');
            if (errorEl) errorEl.classList.remove('visible');
        }
    });

    if (category && !category.value) {
        category.classList.add('error');
        document.getElementById(category.id + 'Error').classList.add('visible');
        isValid = false;
    }

    if (limit && (!limit.value || isNaN(limit.value) || parseFloat(limit.value) < 0)) {
        limit.classList.add('error');
        document.getElementById(limit.id + 'Error').classList.add('visible');
        isValid = false;
    }

    if (theme && !theme.value) {
        theme.classList.add('error');
        document.getElementById(theme.id + 'Error').classList.add('visible');
        isValid = false;
    }

    return isValid;
}

// Pots Page
function initializePots() {
    const addPotBtn = document.getElementById('addPotBtn');
    addPotBtn.addEventListener('click', openAddPotModal);
    renderPots();
}

function renderPots() {
    const container = document.getElementById('potsGrid');
    container.innerHTML = appData.pots.map(pot => {
        const percentage = Math.min((pot.saved / pot.target) * 100, 100);
        const color = themeColors[pot.theme] || themeColors.blue;

        return `
            <div class="pot-detail-card">
                <div class="pot-detail-header">
                    <div>
                        <h3 class="pot-detail-title">${pot.name}</h3>
                        <span class="pot-detail-name">Target: ${formatCurrency(pot.target)}</span>
                    </div>
                    <div class="pot-actions">
                        <button class="btn btn-sm btn-secondary" onclick="editPot(${pot.id})" tabindex="0">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="deletePot(${pot.id})" tabindex="0">Delete</button>
                    </div>
                </div>
                <div class="pot-detail-amount">${formatCurrency(pot.saved)}</div>
                <div class="pot-detail-target">${percentage.toFixed(0)}% of target reached</div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${percentage}%; background-color: ${color}"></div>
                </div>
                <div class="form-actions" style="margin-top: 1rem;">
                    <button class="btn btn-sm btn-primary" onclick="openAddMoneyModal(${pot.id})" tabindex="0">Add Money</button>
                    <button class="btn btn-sm btn-secondary" onclick="openWithdrawMoneyModal(${pot.id})" tabindex="0">Withdraw</button>
                </div>
            </div>
        `;
    }).join('');
}

function openAddPotModal() {
    const modalBody = document.getElementById('modalBody');
    document.getElementById('modalTitle').textContent = 'Add New Pot';
    
    modalBody.innerHTML = `
        <form id="addPotForm">
            <div class="form-group">
                <label for="potName">Name *</label>
                <input type="text" id="potName" required>
                <div class="error-message" id="potNameError">Name is required</div>
            </div>
            <div class="form-group">
                <label for="potTarget">Target *</label>
                <input type="number" id="potTarget" step="0.01" min="0" required>
                <div class="error-message" id="potTargetError">Target is required</div>
            </div>
            <div class="form-group">
                <label for="potSaved">Initial Saved Amount</label>
                <input type="number" id="potSaved" step="0.01" min="0" value="0">
            </div>
            <div class="form-group">
                <label for="potTheme">Theme *</label>
                <select id="potTheme" required>
                    <option value="green">Green</option>
                    <option value="blue">Blue</option>
                    <option value="purple">Purple</option>
                    <option value="orange">Orange</option>
                    <option value="pink">Pink</option>
                </select>
                <div class="error-message" id="potThemeError">Theme is required</div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()" tabindex="0">Cancel</button>
                <button type="submit" class="btn btn-primary" tabindex="0">Add Pot</button>
            </div>
        </form>
    `;

    openModal();

    document.getElementById('addPotForm').addEventListener('submit', (e) => {
        e.preventDefault();
        if (validatePotForm()) {
            const newPot = {
                id: Date.now(),
                name: document.getElementById('potName').value,
                target: parseFloat(document.getElementById('potTarget').value),
                saved: parseFloat(document.getElementById('potSaved').value) || 0,
                theme: document.getElementById('potTheme').value
            };

            appData.pots.push(newPot);
            closeModal();
            renderPots();
            initializeOverview();
        }
    });
}

function editPot(id) {
    const pot = appData.pots.find(p => p.id === id);
    if (!pot) return;

    const modalBody = document.getElementById('modalBody');
    document.getElementById('modalTitle').textContent = 'Edit Pot';
    
    modalBody.innerHTML = `
        <form id="editPotForm">
            <div class="form-group">
                <label for="editPotName">Name *</label>
                <input type="text" id="editPotName" value="${pot.name}" required>
                <div class="error-message" id="editPotNameError">Name is required</div>
            </div>
            <div class="form-group">
                <label for="editPotTarget">Target *</label>
                <input type="number" id="editPotTarget" value="${pot.target}" step="0.01" min="0" required>
                <div class="error-message" id="editPotTargetError">Target is required</div>
            </div>
            <div class="form-group">
                <label for="editPotSaved">Saved Amount</label>
                <input type="number" id="editPotSaved" value="${pot.saved}" step="0.01" min="0">
            </div>
            <div class="form-group">
                <label for="editPotTheme">Theme *</label>
                <select id="editPotTheme" required>
                    <option value="green" ${pot.theme === 'green' ? 'selected' : ''}>Green</option>
                    <option value="blue" ${pot.theme === 'blue' ? 'selected' : ''}>Blue</option>
                    <option value="purple" ${pot.theme === 'purple' ? 'selected' : ''}>Purple</option>
                    <option value="orange" ${pot.theme === 'orange' ? 'selected' : ''}>Orange</option>
                    <option value="pink" ${pot.theme === 'pink' ? 'selected' : ''}>Pink</option>
                </select>
                <div class="error-message" id="editPotThemeError">Theme is required</div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()" tabindex="0">Cancel</button>
                <button type="submit" class="btn btn-primary" tabindex="0">Save Changes</button>
            </div>
        </form>
    `;

    openModal();

    document.getElementById('editPotForm').addEventListener('submit', (e) => {
        e.preventDefault();
        if (validatePotForm('edit')) {
            const updatedPot = {
                ...pot,
                name: document.getElementById('editPotName').value,
                target: parseFloat(document.getElementById('editPotTarget').value),
                saved: parseFloat(document.getElementById('editPotSaved').value) || 0,
                theme: document.getElementById('editPotTheme').value
            };

            const index = appData.pots.findIndex(p => p.id === id);
            appData.pots[index] = updatedPot;
            
            closeModal();
            renderPots();
            initializeOverview();
        }
    });
}

function deletePot(id) {
    if (confirm('Are you sure you want to delete this pot?')) {
        appData.pots = appData.pots.filter(p => p.id !== id);
        renderPots();
        initializeOverview();
    }
}

function openAddMoneyModal(id) {
    const pot = appData.pots.find(p => p.id === id);
    if (!pot) return;

    const modalBody = document.getElementById('modalBody');
    document.getElementById('modalTitle').textContent = `Add Money to ${pot.name}`;
    
    modalBody.innerHTML = `
        <form id="addMoneyForm">
            <div class="form-group">
                <label for="addAmount">Amount *</label>
                <input type="number" id="addAmount" step="0.01" min="0" required>
                <div class="error-message" id="addAmountError">Amount is required</div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()" tabindex="0">Cancel</button>
                <button type="submit" class="btn btn-primary" tabindex="0">Add Money</button>
            </div>
        </form>
    `;

    openModal();

    document.getElementById('addMoneyForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const amount = parseFloat(document.getElementById('addAmount').value);
        if (amount > 0) {
            pot.saved += amount;
            closeModal();
            renderPots();
            initializeOverview();
        }
    });
}

function openWithdrawMoneyModal(id) {
    const pot = appData.pots.find(p => p.id === id);
    if (!pot) return;

    const modalBody = document.getElementById('modalBody');
    document.getElementById('modalTitle').textContent = `Withdraw from ${pot.name}`;
    
    modalBody.innerHTML = `
        <form id="withdrawMoneyForm">
            <div class="form-group">
                <label for="withdrawAmount">Amount *</label>
                <input type="number" id="withdrawAmount" step="0.01" min="0" max="${pot.saved}" required>
                <div class="error-message" id="withdrawAmountError">Amount is required and cannot exceed saved amount</div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()" tabindex="0">Cancel</button>
                <button type="submit" class="btn btn-primary" tabindex="0">Withdraw</button>
            </div>
        </form>
    `;

    openModal();

    document.getElementById('withdrawMoneyForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const amount = parseFloat(document.getElementById('withdrawAmount').value);
        if (amount > 0 && amount <= pot.saved) {
            pot.saved -= amount;
            closeModal();
            renderPots();
            initializeOverview();
        }
    });
}

function validatePotForm(prefix = '') {
    let isValid = true;
    const name = document.getElementById(prefix + 'potName');
    const target = document.getElementById(prefix + 'potTarget');
    const theme = document.getElementById(prefix + 'potTheme');

    // Reset errors
    [name, target, theme].forEach(el => {
        if (el) {
            el.classList.remove('error');
            const errorEl = document.getElementById(el.id + 'Error');
            if (errorEl) errorEl.classList.remove('visible');
        }
    });

    if (name && !name.value.trim()) {
        name.classList.add('error');
        document.getElementById(name.id + 'Error').classList.add('visible');
        isValid = false;
    }

    if (target && (!target.value || isNaN(target.value) || parseFloat(target.value) < 0)) {
        target.classList.add('error');
        document.getElementById(target.id + 'Error').classList.add('visible');
        isValid = false;
    }

    if (theme && !theme.value) {
        theme.classList.add('error');
        document.getElementById(theme.id + 'Error').classList.add('visible');
        isValid = false;
    }

    return isValid;
}

// Recurring Bills Page
function initializeRecurringBills() {
    const searchInput = document.getElementById('billsSearch');
    const sortFilter = document.getElementById('billsSort');

    searchInput.addEventListener('input', renderRecurringBills);
    sortFilter.addEventListener('change', renderRecurringBills);

    renderRecurringBills();
}

function renderRecurringBills() {
    const searchTerm = document.getElementById('billsSearch').value.toLowerCase();
    const sortFilter = document.getElementById('billsSort').value;

    let filtered = [...appData.recurringBills];

    // Filter by search
    if (searchTerm) {
        filtered = filtered.filter(b => 
            b.name.toLowerCase().includes(searchTerm)
        );
    }

    // Sort
    switch (sortFilter) {
        case 'date-asc':
            filtered.sort((a, b) => new Date(a.nextDueDate) - new Date(b.nextDueDate));
            break;
        case 'date-desc':
            filtered.sort((a, b) => new Date(b.nextDueDate) - new Date(a.nextDueDate));
            break;
        case 'amount-desc':
            filtered.sort((a, b) => b.amount - a.amount);
            break;
        case 'amount-asc':
            filtered.sort((a, b) => a.amount - b.amount);
            break;
        case 'name-asc':
            filtered.sort((a, b) => a.name.localeCompare(b.name));
            break;
    }

    const container = document.getElementById('billsGrid');
    container.innerHTML = filtered.map(bill => `
        <div class="bill-card">
            <div class="bill-card-header">
                <div>
                    <h3 class="bill-card-name">${bill.name}</h3>
                    <span class="bill-card-frequency">${bill.frequency}</span>
                </div>
                <button class="btn btn-sm btn-secondary" onclick="toggleBillStatus(${bill.id})" tabindex="0">
                    ${bill.paidThisMonth ? 'Mark Unpaid' : 'Mark Paid'}
                </button>
            </div>
            <div class="bill-card-amount">${formatCurrency(bill.amount)}</div>
            <div class="bill-card-due">Due: ${formatDate(bill.nextDueDate)}</div>
            <span class="bill-card-status ${bill.paidThisMonth ? 'paid' : 'unpaid'}">
                ${bill.paidThisMonth ? 'Paid' : 'Unpaid'}
            </span>
        </div>
    `).join('');
}

function toggleBillStatus(id) {
    const bill = appData.recurringBills.find(b => b.id === id);
    if (bill) {
        bill.paidThisMonth = !bill.paidThisMonth;
        renderRecurringBills();
        initializeOverview();
    }
}

// Modal
function initializeModal() {
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');

    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            closeModal();
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
            closeModal();
        }
    });
}

function openModal() {
    const modalOverlay = document.getElementById('modalOverlay');
    modalOverlay.classList.add('active');
    modalOverlay.setAttribute('aria-hidden', 'false');
    
    // Focus first input
    setTimeout(() => {
        const firstInput = modalOverlay.querySelector('input, select');
        if (firstInput) firstInput.focus();
    }, 100);
}

function closeModal() {
    const modalOverlay = document.getElementById('modalOverlay');
    modalOverlay.classList.remove('active');
    modalOverlay.setAttribute('aria-hidden', 'true');
}

// Keyboard Navigation
function initializeKeyboardNavigation() {
    // Handle keyboard navigation for nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach((link, index) => {
        link.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                e.preventDefault();
                const nextIndex = (index + 1) % navLinks.length;
                navLinks[nextIndex].focus();
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                e.preventDefault();
                const prevIndex = (index - 1 + navLinks.length) % navLinks.length;
                navLinks[prevIndex].focus();
            }
        });
    });

    // Add keyboard shortcuts for page navigation
    document.addEventListener('keydown', (e) => {
        // Only if not in an input field
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') {
            return;
        }

        switch (e.key) {
            case '1':
                navigateToPage('overview');
                break;
            case '2':
                navigateToPage('transactions');
                break;
            case '3':
                navigateToPage('budgets');
                break;
            case '4':
                navigateToPage('pots');
                break;
            case '5':
                navigateToPage('recurring');
                break;
        }
    });
}

// Utility Functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    }).format(date);
}
