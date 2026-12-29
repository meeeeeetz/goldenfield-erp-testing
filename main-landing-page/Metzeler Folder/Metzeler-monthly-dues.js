if (typeof ModuleComponents === 'undefined') { window.ModuleComponents = {}; }

ModuleComponents['metz-monthly-dues'] = (container) => {
    container.innerHTML = `
        <div class="module-dashboard" style="display: flex; flex-direction: column; height: calc(100vh - 150px);">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; width: 100%;">
                <h1>Monthly Dues</h1>
            </div>
            <div style="margin-top: 12px; display: flex; gap: 8px;">
                <button id="pay-dues-btn" class="btn-icon-circle">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"></rect><circle cx="12" cy="12" r="2"></circle><line x1="6" y1="9" x2="6" y2="15"></line><line x1="18" y1="9" x2="18" y2="15"></line></svg>
                    <span class="btn-label">Pay Dues</span>
                </button>
                <button id="add-dues-btn" class="btn-icon-circle">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>
                    <span class="btn-label">Add Dues</span>
                </button>
            </div>

            <div class="card monthly-dues-card">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 12px;">
                    <h2 style="margin: 0;">Monthly Dues</h2>
                </div>
                <div class="table-wrap monthly-dues-table-wrap" style="overflow: auto;">
                    <table class="data-table" id="monthly-dues-table" style="min-width: 900px;">
                        <thead>
                            <tr>
                                <th style="width: 320px;"></th>
                                <th style="text-align: center;">Dec 2026</th>
                                <th style="text-align: center;">Nov 2026</th>
                                <th style="text-align: center;">Oct 2026</th>
                                <th style="text-align: center;">Sep 2026</th>
                                <th style="text-align: center;">Aug 2026</th>
                                <th style="text-align: center;">Jul 2026</th>
                            </tr>
                        </thead>
                        <tbody id="monthly-dues-table-body">
                            <tr>
                                <td colspan="7" style="text-align: center; color: #666; padding: 16px;">Loading...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <div id="monthly-dues-modal" class="modal hidden">
            <div class="modal-content" style="max-width: 640px; width: 95%;">
                <div class="modal-header-row">
                    <h3>Add Dues</h3>
                    <button class="modal-close-btn" id="close-monthly-dues-modal">&times;</button>
                </div>
                <div class="modal-tabs">
                    <button class="modal-tab active" id="tab-add-dues">Add Dues</button>
                    <button class="modal-tab" id="tab-edit-dues">Edit Dues</button>
                </div>

                <div id="panel-add-dues" class="modal-tab-panel" style="display: block;">
                    <div class="modal-field">
                        <label>Dues ID</label>
                        <input type="text" id="add-dues-id" readonly value="DuID-1" />
                    </div>
                    <div class="modal-field">
                        <label>Branch/Category</label>
                        <div class="branch-category-input-wrap">
                            <input type="text" id="add-dues-branch" placeholder="Type or select Branch/Category" autocomplete="off" />
                            <button type="button" id="add-dues-branch-dropdown" class="branch-dropdown-btn" aria-label="Show past categories">&#9662;</button>
                            <div id="add-dues-branch-list" class="branch-dropdown-list" style="display: none;"></div>
                        </div>
                    </div>
                    <div class="modal-field">
                        <label>Item</label>
                        <div class="item-input-wrap">
                            <textarea id="add-dues-item" placeholder="Enter item" rows="1" autocomplete="off"></textarea>
                            <button type="button" id="add-dues-item-dropdown" class="item-dropdown-btn" aria-label="Show past items">&#9662;</button>
                            <div id="add-dues-item-list" class="item-dropdown-list" style="display: none;"></div>
                        </div>
                    </div>
                    <div class="modal-field">
                        <label>Status</label>
                        <select id="add-dues-status" class="modal-select">
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                    <div class="modal-tab-actions">
                        <button id="save-add-dues-btn" class="btn-primary">Save</button>
                    </div>
                </div>

                <div id="panel-edit-dues" class="modal-tab-panel" style="display: none;">
                    <div class="modal-field">
                        <label>Search</label>
                        <input type="text" id="edit-dues-search" placeholder="Search by Dues ID, Branch/Category, or Item" />
                        <div id="edit-dues-results" style="display: none; max-height: 180px; overflow-y: auto; border: 1px solid #D6D6D6; border-radius: 6px; background: #fff;"></div>
                    </div>
                    <div class="modal-field">
                        <label>Dues ID</label>
                        <input type="text" id="edit-dues-id" readonly />
                    </div>
                    <div class="modal-field">
                        <label>Branch/Category</label>
                        <div class="branch-category-input-wrap">
                            <input type="text" id="edit-dues-branch" placeholder="Type or select Branch/Category" autocomplete="off" />
                            <button type="button" id="edit-dues-branch-dropdown" class="branch-dropdown-btn" aria-label="Show past categories">&#9662;</button>
                            <div id="edit-dues-branch-list" class="branch-dropdown-list" style="display: none;"></div>
                        </div>
                    </div>
                    <div class="modal-field">
                        <label>Item</label>
                        <div class="item-input-wrap">
                            <textarea id="edit-dues-item" placeholder="Enter item" rows="1" autocomplete="off"></textarea>
                            <button type="button" id="edit-dues-item-dropdown" class="item-dropdown-btn" aria-label="Show past items">&#9662;</button>
                            <div id="edit-dues-item-list" class="item-dropdown-list" style="display: none;"></div>
                        </div>
                    </div>
                    <div class="modal-field">
                        <label>Status</label>
                        <select id="edit-dues-status" class="modal-select">
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                    <div class="modal-tab-actions">
                        <button id="save-edit-dues-btn" class="btn-primary">Save</button>
                    </div>
                </div>
            </div>
        </div>

        <div id="pay-dues-modal" class="modal hidden">
            <div class="modal-content" style="max-width: 700px; width: 95%;">
                <div class="modal-header-row">
                    <h3>Pay Dues</h3>
                    <button class="modal-close-btn" id="close-pay-dues-modal">&times;</button>
                </div>

                <div class="modal-field">
                    <label>Dues</label>
                    <div class="branch-category-input-wrap">
                        <input type="text" id="pay-dues-search" placeholder="Type or select dues..." autocomplete="off" />
                        <button type="button" id="pay-dues-search-dropdown" class="branch-dropdown-btn" aria-label="Show available dues">&#9662;</button>
                        <div id="pay-dues-search-list" class="pay-dues-search-results" style="display: none;"></div>
                    </div>
                </div>

                <div class="modal-field">
                    <label>Paid Dues ID</label>
                    <input type="text" id="pay-dues-id" readonly value="PaDuID-1" />
                </div>

                <div class="modal-field">
                    <label>Selected Dues</label>
                    <div class="pay-dues-table-wrap">
                        <table class="pay-dues-table">
                            <thead>
                                <tr>
                                    <th style="width: 40%;">Category / Branch</th>
                                    <th style="width: 40%;">Item</th>
                                    <th style="width: 20%;">Action</th>
                                </tr>
                            </thead>
                            <tbody id="pay-dues-table-body">
                            </tbody>
                        </table>
                    </div>
                    <div id="pay-dues-empty" style="color: #666; font-size: 13px; padding: 8px 0; display: none;">No dues selected yet</div>
                </div>

                <div class="modal-field">
                    <label>Date</label>
                    <input type="date" id="pay-dues-date" />
                </div>

                <div class="modal-field">
                    <label>Amount</label>
                    <input type="text" id="pay-dues-amount" class="amount-format-input" placeholder="P 0.00" />
                </div>

                <div class="modal-field">
                    <label>Bank / Source</label>
                    <input type="text" id="pay-dues-bank" placeholder="Enter bank or source" />
                </div>

                <div class="modal-tab-actions pay-dues-actions">
                    <button type="button" id="pay-dues-cancel-btn" class="btn-secondary" style="padding: 8px 14px;">Cancel</button>
                    <button type="button" id="pay-dues-save-btn" class="btn-primary" style="padding: 8px 14px;">Save Payment</button>
                </div>
            </div>
        </div>
    `;

    const branchCategories = [];
    let paidDuesMap = new Map();

    function refreshBranchCategoryOptions() {
        ['add-dues-branch', 'edit-dues-branch'].forEach((id) => {
            const list = document.getElementById(id + '-list');
            if (!list) return;
            list.innerHTML = '';
            if (branchCategories.length === 0) {
                const empty = document.createElement('div');
                empty.style.padding = '8px';
                empty.style.color = '#666';
                empty.style.fontSize = '13px';
                empty.textContent = 'No saved categories';
                list.appendChild(empty);
                return;
            }
            branchCategories.forEach((category) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.textContent = category;
                btn.addEventListener('click', () => {
                    document.getElementById(id).value = category;
                    list.style.display = 'none';
                });
                list.appendChild(btn);
            });
        });
    }

    function toggleBranchDropdown(id) {
        const list = document.getElementById(id + '-list');
        if (!list) return;
        const isVisible = list.style.display === 'block';
        ['add-dues-branch', 'edit-dues-branch'].forEach((otherId) => {
            if (otherId === id) return;
            const otherList = document.getElementById(otherId + '-list');
            if (otherList) otherList.style.display = 'none';
        });
        list.style.display = isVisible ? 'none' : 'block';
    }

    function addBranchCategory(category) {
        const trimmed = category.trim();
        if (trimmed && !branchCategories.includes(trimmed)) {
            branchCategories.push(trimmed);
        }
    }

    ['add-dues-branch', 'edit-dues-branch'].forEach((id) => {
        const btn = document.getElementById(id + '-dropdown');
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleBranchDropdown(id);
            });
        }
    });

    const itemHistory = [];

    function refreshItemOptions() {
        ['add-dues-item', 'edit-dues-item'].forEach((id) => {
            const list = document.getElementById(id + '-list');
            if (!list) return;
            list.innerHTML = '';
            if (itemHistory.length === 0) {
                const empty = document.createElement('div');
                empty.style.padding = '8px';
                empty.style.color = '#666';
                empty.style.fontSize = '13px';
                empty.textContent = 'No saved items';
                list.appendChild(empty);
                return;
            }
            itemHistory.forEach((item) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.textContent = item;
                btn.addEventListener('click', () => {
                    document.getElementById(id).value = item;
                    list.style.display = 'none';
                });
                list.appendChild(btn);
            });
        });
    }

    function toggleItemDropdown(id) {
        const list = document.getElementById(id + '-list');
        if (!list) return;
        const isVisible = list.style.display === 'block';
        ['add-dues-item', 'edit-dues-item'].forEach((otherId) => {
            if (otherId === id) return;
            const otherList = document.getElementById(otherId + '-list');
            if (otherList) otherList.style.display = 'none';
        });
        list.style.display = isVisible ? 'none' : 'block';
    }

    function addItemHistory(item) {
        const trimmed = item.trim();
        if (trimmed && !itemHistory.includes(trimmed)) {
            itemHistory.push(trimmed);
        }
    }

    ['add-dues-item', 'edit-dues-item'].forEach((id) => {
        const btn = document.getElementById(id + '-dropdown');
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleItemDropdown(id);
            });
        }
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.branch-category-input-wrap')) {
            ['add-dues-branch', 'edit-dues-branch'].forEach((id) => {
                const list = document.getElementById(id + '-list');
                if (list) list.style.display = 'none';
            });
        }
        if (!e.target.closest('.item-input-wrap')) {
            ['add-dues-item', 'edit-dues-item'].forEach((id) => {
                const list = document.getElementById(id + '-list');
                if (list) list.style.display = 'none';
            });
        }
    });

    function switchDuesTab(tab) {
        const isAdd = tab === 'add';
        document.getElementById('tab-add-dues').classList.toggle('active', isAdd);
        document.getElementById('tab-edit-dues').classList.toggle('active', !isAdd);
        document.getElementById('panel-add-dues').style.display = isAdd ? 'block' : 'none';
        document.getElementById('panel-edit-dues').style.display = isAdd ? 'none' : 'block';
        if (!isAdd) resetEditForm();
    }

    document.getElementById('tab-add-dues').addEventListener('click', () => switchDuesTab('add'));
    document.getElementById('tab-edit-dues').addEventListener('click', () => switchDuesTab('edit'));

    let selectedDuesId = null;

    function getToken() {
        return localStorage.getItem('goldenfield_auth_token');
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, (ch) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[ch]));
    }

    function getMonthInfo() {
        const info = [];
        const now = new Date();
        for (let i = 0; i < 6; i += 1) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const label = date.toLocaleString('en-US', { month: 'short', year: 'numeric' });
            info.push({
                label: label.charAt(0).toUpperCase() + label.slice(1),
                year: date.getFullYear(),
                month: date.getMonth() + 1
            });
        }
        return info;
    }

    function getPaidCellText(payment, compact) {
        const dateStr = String(payment.payment_date).split('T')[0];
        const amount = formatAmount(payment.amount);
        if (compact) {
            const parts = dateStr.split('-');
            const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
                .toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            return escapeHtml(date + ' · ' + amount);
        }
        return escapeHtml(dateStr) + ' / ' + amount + ' / ' + escapeHtml(payment.bank_source || '');
    }

    function findMonthColumnIndex(monthInfo, paymentDate) {
        if (!paymentDate) return -1;
        const dateStr = String(paymentDate).split('T')[0];
        const parts = dateStr.split('-');
        if (parts.length < 2) return -1;
        const payYear = parseInt(parts[0], 10);
        const payMonth = parseInt(parts[1], 10);
        for (let i = 0; i < monthInfo.length; i += 1) {
            if (monthInfo[i].year === payYear && monthInfo[i].month === payMonth) {
                return i;
            }
        }
        return -1;
    }

    function renderMonthlyDuesTable(rows) {
        const table = document.getElementById('monthly-dues-table');
        if (!table) return;

        const monthInfo = getMonthInfo();
        const grouped = new Map();

        rows.forEach((row) => {
            if (!grouped.has(row.branch_category)) grouped.set(row.branch_category, []);
            grouped.get(row.branch_category).push(row);
        });

        const categories = Array.from(grouped.keys()).sort((a, b) => a.localeCompare(b));
        let html = '<thead><tr><th style="width: 320px;"></th>';
        monthInfo.forEach((m) => {
            html += '<th style="text-align: center;">' + escapeHtml(m.label) + '</th>';
        });
        html += '</tr></thead><tbody>';

        if (categories.length === 0) {
            html += '<tr><td colspan="' + (1 + monthInfo.length) + '" style="text-align: center; color: #666; padding: 16px;">No dues records yet</td></tr>';
        } else {
            categories.forEach((category) => {
                const items = grouped.get(category);
                html += '<tr><td colspan="' + (1 + monthInfo.length) + '" style="background: #f3eee4; font-weight: 700;">' + escapeHtml(category) + '</td></tr>';
                items.forEach((item) => {
                    const payments = paidDuesMap.get(String(item.id)) || [];
                    const cells = new Array(monthInfo.length).fill(null);
                    const titles = new Array(monthInfo.length).fill('');
                    payments.forEach((payment) => {
                        const colIndex = findMonthColumnIndex(monthInfo, payment.payment_date);
                        if (colIndex === -1) return;
                        if (!cells[colIndex]) cells[colIndex] = [];
                        cells[colIndex].push(payment);
                        const detail = payment.payment_date + ' | P ' + payment.amount + ' | ' + (payment.bank_source || '');
                        titles[colIndex] = titles[colIndex] ? titles[colIndex] + '\n' + detail : detail;
                    });
                    html += '<tr><td style="padding-left: 32px;">' + escapeHtml(item.item) + '</td>';
                    for (let i = 0; i < monthInfo.length; i += 1) {
                        if (!cells[i]) {
                            html += '<td></td>';
                            continue;
                        }
                        cells[i].sort((a, b) => String(a.payment_date).localeCompare(String(b.payment_date)));
                        const text = cells[i].length === 1
                            ? getPaidCellText(cells[i][0])
                            : cells[i].map((p) => getPaidCellText(p, true)).join('<br>');
                        html += '<td style="text-align: center; font-size: 11px;" title="' + escapeHtml(titles[i]) + '">' + text + '</td>';
                    }
                    html += '</tr>';
                });
            });
        }

        html += '</tbody>';
        table.innerHTML = html;
    }

    async function loadMonthlyDues() {
        try {
            const token = getToken();
            const res = await fetch('/api/metzeler/dues', {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Failed to load dues');
            }
            const rows = await res.json();
            paidDuesMap.clear();
            try {
                const paidRes = await fetch('/api/metzeler/paid-dues', {
                    headers: token ? { Authorization: `Bearer ${token}` } : {}
                });
                if (paidRes.ok) {
                    const paidDues = await paidRes.json();
                    for (const pd of paidDues) {
                        for (const it of (pd.items || [])) {
                            const duesId = String(it.dues_id);
                            if (!paidDuesMap.has(duesId)) paidDuesMap.set(duesId, []);
                            paidDuesMap.get(duesId).push({
                                paid_dues_id: pd.paid_dues_id,
                                payment_date: pd.payment_date,
                                amount: pd.amount,
                                bank_source: pd.bank_source
                            });
                        }
                    }
                    paidDuesMap.forEach((payments) => {
                        payments.sort((a, b) => String(a.payment_date).localeCompare(String(b.payment_date)));
                    });
                }
            } catch (e) {
                console.error('Failed to load paid dues:', e);
            }
            const activeRows = rows.filter((row) => row.status === 'Active');
            branchCategories.length = 0;
            Array.from(new Set(activeRows.map((row) => row.branch_category).filter(Boolean)))
                .sort((a, b) => a.localeCompare(b))
                .forEach((category) => branchCategories.push(category));
            itemHistory.length = 0;
            Array.from(new Set(activeRows.map((row) => row.item).filter(Boolean)))
                .sort((a, b) => a.localeCompare(b))
                .forEach((item) => itemHistory.push(item));
            refreshBranchCategoryOptions();
            refreshItemOptions();
            renderMonthlyDuesTable(activeRows);
        } catch (err) {
            const table = document.getElementById('monthly-dues-table');
            if (table) {
                table.innerHTML = '<tbody><tr><td style="padding: 16px; text-align: center; color: #b42318;">Error: ' + escapeHtml(err.message) + '</td></tr></tbody>';
            }
        }
    }

    function resetEditForm() {
        selectedDuesId = null;
        document.getElementById('edit-dues-id').value = '';
        document.getElementById('edit-dues-branch').value = '';
        document.getElementById('edit-dues-item').value = '';
        document.getElementById('edit-dues-status').value = 'Active';
        document.getElementById('edit-dues-search').value = '';
        const results = document.getElementById('edit-dues-results');
        results.style.display = 'none';
        results.innerHTML = '';
    }

    const modal = document.getElementById('monthly-dues-modal');
    document.getElementById('add-dues-btn').addEventListener('click', () => {
        resetEditForm();
        modal.classList.remove('hidden');
        loadMonthlyDues();
        document.getElementById('add-dues-branch').focus();
    });
    document.getElementById('close-monthly-dues-modal').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
            modal.classList.add('hidden');
        }
    });

    document.getElementById('save-add-dues-btn').addEventListener('click', async () => {
        const branchCategory = document.getElementById('add-dues-branch').value.trim();
        const item = document.getElementById('add-dues-item').value.trim();
        const status = document.getElementById('add-dues-status').value;

        if (!branchCategory || !item) {
            alert('Branch/Category and Item are required');
            return;
        }

        try {
            const token = getToken();
            const res = await fetch('/api/metzeler/dues', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify({ branch_category: branchCategory, item, status })
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Failed to add dues');
            }

            const created = await res.json();
            document.getElementById('add-dues-id').value = 'DuID-' + created.id;
            document.getElementById('add-dues-item').value = '';
            document.getElementById('add-dues-status').value = 'Active';
            addBranchCategory(branchCategory);
            await loadMonthlyDues();
            document.getElementById('add-dues-branch').value = '';
            alert('Dues added successfully!');
        } catch (err) {
            alert('Error: ' + err.message);
        }
    });

    const payDuesSelection = [];

    function formatAmount(value) {
        const numeric = String(value).replace(/[^0-9.]/g, '');
        if (!numeric) return 'P 0.00';
        const parts = numeric.split('.');
        const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        const decPart = parts.length > 1 ? '.' + parts[1].slice(0, 2) : '.00';
        return 'P ' + intPart + decPart;
    }

    function renderPayDuesTable() {
        const tbody = document.getElementById('pay-dues-table-body');
        const empty = document.getElementById('pay-dues-empty');
        if (!tbody) return;
        tbody.innerHTML = '';
        if (payDuesSelection.length === 0) {
            empty.style.display = 'block';
            return;
        }
        empty.style.display = 'none';
        payDuesSelection.forEach((dues, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td>' + escapeHtml(dues.branch_category) + '</td>' +
                '<td>' + escapeHtml(dues.item) + '</td>' +
                '<td style="text-align: center;"><button type="button" class="pay-dues-delete" data-index="' + index + '">&times;</button></td>';
            tbody.appendChild(tr);
        });

        tbody.querySelectorAll('.pay-dues-delete').forEach((btn) => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-index'), 10);
                payDuesSelection.splice(idx, 1);
                renderPayDuesTable();
            });
        });
    }

    const payModal = document.getElementById('pay-dues-modal');
    const payDuesSearch = document.getElementById('pay-dues-search');
    const payDuesDropdownBtn = document.getElementById('pay-dues-search-dropdown');
    const payDuesList = document.getElementById('pay-dues-search-list');
    let paySearchTimeout;

    async function fetchNextPaidDuesId() {
        try {
            const token = getToken();
            const res = await fetch('/api/metzeler/paid-dues/next-id', {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (!res.ok) throw new Error('Failed to load next paid dues ID');
            const data = await res.json();
            return data.paid_dues_id || 'PaDuID-1';
        } catch (err) {
            console.error('Failed to fetch next paid dues ID:', err);
            return 'PaDuID-1';
        }
    }

    document.getElementById('pay-dues-btn').addEventListener('click', async () => {
        payDuesSelection.length = 0;
        renderPayDuesTable();
        document.getElementById('pay-dues-id').value = await fetchNextPaidDuesId();
        document.getElementById('pay-dues-date').value = '';
        document.getElementById('pay-dues-amount').value = '';
        document.getElementById('pay-dues-bank').value = '';
        document.getElementById('pay-dues-search').value = '';
        payDuesList.style.display = 'none';
        payModal.classList.remove('hidden');
        document.getElementById('pay-dues-search').focus();
    });

    document.getElementById('close-pay-dues-modal').addEventListener('click', () => {
        payModal.classList.add('hidden');
    });
    payModal.addEventListener('click', (e) => {
        if (e.target === payModal) payModal.classList.add('hidden');
    });
    document.getElementById('pay-dues-cancel-btn').addEventListener('click', () => {
        payModal.classList.add('hidden');
    });

    async function renderPayDuesList(rows) {
        const selectedIds = new Set(payDuesSelection.map((d) => d.id));
        const availableRows = rows.filter((row) => !selectedIds.has(row.id));
        payDuesList.innerHTML = '';
        if (availableRows.length === 0) {
            payDuesList.innerHTML = '<div class="empty">No active dues</div>';
        } else {
            availableRows.forEach((row) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.style.cssText = 'display: block; width: 100%; text-align: left; padding: 8px; border: none; background: transparent; cursor: pointer; font-size: 13px;';
                btn.innerHTML = '<strong>DuID-' + row.id + '</strong> · ' + escapeHtml(row.branch_category) + ' · ' + escapeHtml(row.item) +
                    ' <span style="color: #1a7f37;">(Active)</span>';
                btn.addEventListener('click', () => {
                    payDuesSelection.push({ id: row.id, branch_category: row.branch_category, item: row.item });
                    renderPayDuesTable();
                    renderPayDuesList(rows);
                    payDuesSearch.value = '';
                    payDuesList.style.display = 'none';
                });
                payDuesList.appendChild(btn);
            });
        }
    }

    async function fetchActiveDues() {
        const token = getToken();
        const res = await fetch('/api/metzeler/dues', {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (!res.ok) throw new Error('Failed to load dues');
        return res.json();
    }

    payDuesSearch.addEventListener('input', () => {
        clearTimeout(paySearchTimeout);
        const query = payDuesSearch.value.trim();
        if (!query) {
            payDuesList.style.display = 'none';
            return;
        }
        paySearchTimeout = setTimeout(async () => {
            try {
                const allRows = await fetchActiveDues();
                const rows = allRows.filter((row) => row.status === 'Active' &&
                    (row.branch_category.toLowerCase().includes(query.toLowerCase()) ||
                     row.item.toLowerCase().includes(query.toLowerCase())));
                payDuesList.innerHTML = '';
                await renderPayDuesList(rows);
                payDuesList.style.display = 'block';
            } catch (err) {
                payDuesList.style.display = 'block';
                payDuesList.innerHTML = '<div class="empty">Error: ' + escapeHtml(err.message) + '</div>';
            }
        }, 250);
    });

    payDuesDropdownBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const isVisible = payDuesList.style.display === 'block';
        if (isVisible) {
            payDuesList.style.display = 'none';
            return;
        }
        payDuesList.style.display = 'block';
        payDuesList.innerHTML = '<div class="empty" style="padding: 8px; color: #666; font-size: 13px;">Loading...</div>';
        try {
            const allRows = await fetchActiveDues();
            const rows = allRows.filter((row) => row.status === 'Active');
            await renderPayDuesList(rows);
        } catch (err) {
            payDuesList.innerHTML = '<div class="empty">Error: ' + escapeHtml(err.message) + '</div>';
        }
    });

    document.getElementById('pay-dues-amount').addEventListener('input', (e) => {
        const input = e.target;
        const val = input.value;
        if (!val) {
            input.value = '';
            return;
        }
        const numeric = val.replace(/[^0-9.]/g, '');
        if (!numeric) {
            input.value = '';
            return;
        }
        const parts = numeric.split('.');
        const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        const decPart = parts.length > 1 ? '.' + parts[1].slice(0, 2) : '';
        input.value = 'P ' + intPart + decPart;
    });

    async function fetchPaidDuesList() {
        const token = getToken();
        const res = await fetch('/api/metzeler/paid-dues', {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (!res.ok) throw new Error('Failed to check existing payments');
        return res.json();
    }

    function getPaymentsForMonth(paidDues, dateStr, duesIds) {
        const dateParts = String(dateStr).split('-').map(Number);
        const selectedIds = new Set(duesIds.map((id) => String(id)));
        return paidDues.filter((pd) => {
            const pdParts = String(pd.payment_date).split('T')[0].split('-').map(Number);
            if (pdParts[0] !== dateParts[0] || pdParts[1] !== dateParts[1]) return false;
            return (pd.items || []).some((it) => selectedIds.has(String(it.dues_id)));
        });
    }

    let isSavingPayDues = false;

    document.getElementById('pay-dues-save-btn').addEventListener('click', async () => {
        if (isSavingPayDues) return;
        if (payDuesSelection.length === 0) {
            alert('Please select at least one dues to pay');
            return;
        }
        const date = document.getElementById('pay-dues-date').value;
        const amountRaw = document.getElementById('pay-dues-amount').value;
        const bank = document.getElementById('pay-dues-bank').value.trim();
        if (!date || !amountRaw || !bank) {
            alert('Date, Amount, and Bank/Source are required');
            return;
        }
        const amountNum = parseFloat(String(amountRaw).replace(/[^0-9.]/g, ''));
        if (isNaN(amountNum) || amountNum <= 0) {
            alert('Please enter a valid amount');
            return;
        }

        const saveBtn = document.getElementById('pay-dues-save-btn');
        isSavingPayDues = true;
        saveBtn.disabled = true;
        try {
            const selectedDuesIds = payDuesSelection.map((d) => d.id);
            const existingPayments = getPaymentsForMonth(await fetchPaidDuesList(), date, selectedDuesIds);
            if (existingPayments.length > 0) {
                const monthLabel = new Date(date + 'T00:00:00').toLocaleString('en-US', { month: 'long', year: 'numeric' });
                const details = existingPayments.map((pd) => {
                    const matchedIds = (pd.items || [])
                        .filter((it) => selectedDuesIds.some((id) => String(id) === String(it.dues_id)))
                        .map((it) => 'DuID-' + it.dues_id)
                        .join(', ');
                    return '\u2022 ' + (matchedIds || pd.paid_dues_id) + ' \u2014 ' + pd.paid_dues_id + ' \u2014 ' + formatAmount(pd.amount) + ' \u2014 ' + String(pd.payment_date).split('T')[0] +
                        (pd.bank_source ? ' \u2014 ' + pd.bank_source : '');
                }).join('\n');
                const proceed = confirm(
                    'There is already a payment recorded for ' + monthLabel + ' for the selected dues:\n\n' + details +
                    '\n\nDo you still want to save this payment?'
                );
                if (!proceed) return;
            }

            const token = getToken();
            const res = await fetch('/api/metzeler/paid-dues', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify({
                    payment_date: date,
                    amount: amountNum,
                    bank_source: bank,
                    dues_ids: payDuesSelection.map((d) => d.id)
                })
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Failed to save payment');
            }
            await res.json();
            await loadMonthlyDues();
            payModal.classList.add('hidden');
            alert('Payment saved successfully!');
        } catch (err) {
            alert('Error: ' + err.message);
        } finally {
            isSavingPayDues = false;
            saveBtn.disabled = false;
        }
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.branch-category-input-wrap') && !e.target.closest('.pay-dues-search-results')) {
            payDuesList.style.display = 'none';
        }
        if (!e.target.closest('.branch-category-input-wrap')) {
            ['add-dues-branch', 'edit-dues-branch'].forEach((id) => {
                const list = document.getElementById(id + '-list');
                if (list) list.style.display = 'none';
            });
        }
        if (!e.target.closest('.item-input-wrap')) {
            ['add-dues-item', 'edit-dues-item'].forEach((id) => {
                const list = document.getElementById(id + '-list');
                if (list) list.style.display = 'none';
            });
        }
    });

    const editSearch = document.getElementById('edit-dues-search');
    const editResults = document.getElementById('edit-dues-results');
    let searchTimeout;

    editSearch.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        const query = editSearch.value.trim();
        if (!query) {
            editResults.style.display = 'none';
            editResults.innerHTML = '';
            return;
        }

        searchTimeout = setTimeout(async () => {
            try {
                const token = getToken();
                const res = await fetch(`/api/metzeler/dues/search?q=${encodeURIComponent(query)}`, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {}
                });
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.error || 'Search failed');
                }
                const rows = await res.json();
                editResults.innerHTML = '';

                if (rows.length === 0) {
                    editResults.style.display = 'block';
                    editResults.innerHTML = '<div style="padding: 8px; color: #666; font-size: 13px;">No dues found</div>';
                    return;
                }

                rows.forEach((row) => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.style.cssText = 'display: block; width: 100%; text-align: left; padding: 8px; border: none; background: transparent; cursor: pointer; font-size: 13px;';
                    btn.innerHTML = '<strong>DuID-' + row.id + '</strong> · ' + escapeHtml(row.branch_category) + ' · ' + escapeHtml(row.item) +
                        ' <span style="color: ' + (row.status === 'Active' ? '#1a7f37' : '#b42318') + ';">(' + row.status + ')</span>';
                    btn.addEventListener('click', () => {
                        selectedDuesId = row.id;
                        document.getElementById('edit-dues-id').value = 'DuID-' + row.id;
                        document.getElementById('edit-dues-branch').value = row.branch_category;
                        document.getElementById('edit-dues-item').value = row.item;
                        document.getElementById('edit-dues-status').value = row.status;
                        editResults.style.display = 'none';
                        editResults.innerHTML = '';
                        editSearch.value = '';
                    });
                    editResults.appendChild(btn);
                });

                editResults.style.display = 'block';
            } catch (err) {
                editResults.style.display = 'block';
                editResults.innerHTML = '<div style="padding: 8px; color: #b42318; font-size: 13px;">Error: ' + escapeHtml(err.message) + '</div>';
            }
        }, 250);
    });

    document.getElementById('save-edit-dues-btn').addEventListener('click', async () => {
        if (!selectedDuesId) {
            alert('Please search and select a dues record first');
            return;
        }

        const branchCategory = document.getElementById('edit-dues-branch').value.trim();
        const item = document.getElementById('edit-dues-item').value.trim();
        const status = document.getElementById('edit-dues-status').value;

        if (!branchCategory || !item) {
            alert('Branch/Category and Item are required');
            return;
        }

        try {
            const token = getToken();
            const res = await fetch(`/api/metzeler/dues/${selectedDuesId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify({ branch_category: branchCategory, item, status })
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Failed to update dues');
            }

            const updated = await res.json();
            document.getElementById('edit-dues-id').value = 'DuID-' + updated.id;
            addBranchCategory(updated.branch_category);
            addItemHistory(item);
            await loadMonthlyDues();
            document.getElementById('edit-dues-branch').value = updated.branch_category;
            alert('Dues updated successfully!');
        } catch (err) {
            alert('Error: ' + err.message);
        }
    });

    loadMonthlyDues();
};

function initializeModule(contentArea) {
    const currentTab = window.__currentTabId || 'metz-monthly-dues';
    const render = ModuleComponents[currentTab] || ModuleComponents['metz-monthly-dues'];
    render(contentArea);
}