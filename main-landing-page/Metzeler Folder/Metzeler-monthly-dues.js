if (typeof ModuleComponents === 'undefined') { window.ModuleComponents = {}; }

ModuleComponents['metz-monthly-dues'] = (container) => {
    container.innerHTML = `
        <div class="module-dashboard">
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

            <div class="card" style="margin-top: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 12px;">
                    <h2 style="margin: 0;">Monthly Dues</h2>
                </div>
                <div class="table-wrap" style="max-height: 50vh; overflow: auto;">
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
                        <select id="add-dues-branch" class="modal-select">
                            <option value="">Select Branch/Category</option>
                        </select>
                    </div>
                    <div class="modal-field">
                        <label>Item</label>
                        <input type="text" id="add-dues-item" placeholder="Enter item" />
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
                        <select id="edit-dues-branch" class="modal-select">
                            <option value="">Select Branch/Category</option>
                        </select>
                    </div>
                    <div class="modal-field">
                        <label>Item</label>
                        <input type="text" id="edit-dues-item" placeholder="Enter item" />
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
    `;

    const branchCategories = [];

    function populateBranchCategorySelects(selectedBranch) {
        ['add-dues-branch', 'edit-dues-branch'].forEach((id) => {
            const select = document.getElementById(id);
            if (!select) return;
            const previous = select.value;
            select.innerHTML = '<option value="">Select Branch/Category</option>';
            branchCategories.forEach((category) => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                select.appendChild(option);
            });
            if (selectedBranch && branchCategories.includes(selectedBranch)) {
                select.value = selectedBranch;
            } else if (previous && branchCategories.includes(previous)) {
                select.value = previous;
            }
        });
    }

    function addBranchCategory(category) {
        const trimmed = category.trim();
        if (trimmed && !branchCategories.includes(trimmed)) {
            branchCategories.push(trimmed);
        }
    }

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

    function getMonthColumns() {
        const columns = [];
        const now = new Date();
        for (let i = 0; i < 6; i += 1) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const label = date.toLocaleString('en-US', { month: 'short', year: 'numeric' });
            columns.push(label.charAt(0).toUpperCase() + label.slice(1));
        }
        return columns;
    }

    function renderMonthlyDuesTable(rows) {
        const table = document.getElementById('monthly-dues-table');
        if (!table) return;

        const columns = getMonthColumns();
        const grouped = new Map();

        rows.forEach((row) => {
            if (!grouped.has(row.branch_category)) grouped.set(row.branch_category, []);
            grouped.get(row.branch_category).push(row);
        });

        const categories = Array.from(grouped.keys()).sort((a, b) => a.localeCompare(b));
        let html = '<thead><tr><th style="width: 320px;"></th>';
        columns.forEach((month) => {
            html += '<th style="text-align: center;">' + escapeHtml(month) + '</th>';
        });
        html += '</tr></thead><tbody>';

        if (categories.length === 0) {
            html += '<tr><td colspan="' + (1 + columns.length) + '" style="text-align: center; color: #666; padding: 16px;">No dues records yet</td></tr>';
        } else {
            categories.forEach((category) => {
                const items = grouped.get(category);
                html += '<tr><td colspan="' + (1 + columns.length) + '" style="background: #f3eee4; font-weight: 700;">' + escapeHtml(category) + '</td></tr>';
                items.forEach((item) => {
                    html += '<tr><td style="padding-left: 32px;">' + escapeHtml(item.item) + '</td>';
                    for (let i = 0; i < columns.length; i += 1) html += '<td></td>';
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
            branchCategories.length = 0;
            Array.from(new Set(rows.map((row) => row.branch_category).filter(Boolean)))
                .sort((a, b) => a.localeCompare(b))
                .forEach((category) => branchCategories.push(category));
            populateBranchCategorySelects();
            renderMonthlyDuesTable(rows);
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