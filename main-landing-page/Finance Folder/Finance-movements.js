if (typeof ModuleComponents === 'undefined') { window.ModuleComponents = {}; }

ModuleComponents['finance-movements'] = (container) => {
    container.innerHTML = `
        <div class="module-dashboard">
            <div class="header-actions">
                <h2>Movements</h2>
            </div>
            <div class="action-buttons-row">
                <button id="record-movement-btn" class="btn-icon-circle">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    <span class="btn-label">Record Movements</span>
                </button>
            </div>
            <div id="movements-modal" class="modal movements-modal" style="display: none;">
                <div class="modal-content movements-modal-content">
                    <div class="modal-header-row">
                        <h3>Record Movement</h3>
                        <button class="modal-close-btn" id="close-movements-modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="modal-field">
                            <label for="movement-id">Movement ID</label>
                            <input type="text" id="movement-id" readonly value="MovID-1">
                        </div>
                        <div class="modal-field">
                            <label for="movement-date">Date</label>
                            <input type="date" id="movement-date">
                        </div>
                        <div class="modal-meta-row">
                            <div class="modal-field">
                                <label for="movement-source">Source</label>
                                <select id="movement-source" class="modal-select">
                                    <option value="">Select source account</option>
                                </select>
                            </div>
                            <div class="modal-field">
                                <label for="movement-recipient">Recipient</label>
                                <select id="movement-recipient" class="modal-select">
                                    <option value="">Select recipient account</option>
                                </select>
                            </div>
                        </div>
                        <div class="modal-field">
                            <label for="movement-amount">Amount</label>
                            <input type="text" id="movement-amount" placeholder="0.00">
                        </div>
                        <div class="modal-field">
                            <label for="movement-remarks">Remarks</label>
                            <textarea id="movement-remarks" rows="3"></textarea>
                        </div>
                        <div class="modal-field">
                            <label for="movement-check-details">Check Details</label>
                            <input type="text" id="movement-check-details">
                        </div>
                        <div class="modal-actions">
                            <button type="button" id="cancel-movements-btn" class="btn-secondary">Cancel</button>
                            <button type="button" id="save-movement-btn" class="btn-primary">Save</button>
                        </div>
                    </div>
                </div>
            </div>
            <div style="margin-top: 24px; display: flex; gap: 16px; align-items: stretch;">
                <div class="card graph-placeholder" style="flex: 0 0 75%;">
                <h3>Money movements</h3>
                <div class="table-wrap">
                    <table class="data-table product-table">
                        <thead>
                            <tr>
                                <th>Movement ID</th>
                                <th>Date</th>
                                <th>Source</th>
                                <th>Recipient</th>
                                <th>Amount</th>
                                <th>Remarks</th>
                                <th>Check Details</th>
                                <th>Source Reconcile</th>
                                <th>Recipient Reconcile</th>
                                <th>Created By</th>
                            </tr>
                        </thead>
                        <tbody id="movements-table-body">
                        </tbody>
                    </table>
                </div>
                <div class="pagination" id="movements-pagination">
                    <button class="page-btn" id="movements-first-btn" disabled>&laquo;&laquo; First</button>
                    <button class="page-btn" id="movements-prev-btn" disabled>&laquo; Prev</button>
                    <button class="page-btn active" id="movements-page-1">1</button>
                    <button class="page-btn" id="movements-page-2">2</button>
                    <button class="page-btn" id="movements-page-3">3</button>
                    <button class="page-btn" id="movements-page-4">4</button>
                    <button class="page-btn" id="movements-page-5">5</button>
                    <button class="page-btn" id="movements-page-6">6</button>
                    <button class="page-btn" id="movements-page-7">7</button>
                    <button class="page-btn" id="movements-next-btn">Next &raquo;</button>
                    <button class="page-btn" id="movements-last-btn" disabled>Last &raquo;&raquo;</button>
                </div>
            </div>
            <div class="card graph-placeholder" style="flex: 1;">
                <h3>Accounts</h3>
                <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 12px; height: 100%; overflow: visible;">
                    <div style="width: 145%; padding: 0; border-radius: 8px; background: #f9f9f9; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; margin-left: 0; height: 175px;">
                        <img src="../../assets/Photos/Bank Logo PNB.png" alt="PNB Logo" style="height: 96px; width: auto; max-width: none; object-fit: contain; margin: 0; padding: 8px 0 0 8px;">
                        <div style="align-self: flex-end; text-align: right; padding: 0 8px 8px 8px;">
                            <div style="font-weight: 600; color: #1a1f2e; font-size: 16px;">Philippine National Bank</div>
                            <div style="font-size: 22px; font-weight: 700; color: #1a1f2e; margin-top: 8px;">P 1,234,500.00</div>
                        </div>
                    </div>
                    <div style="width: 145%; padding: 0; border-radius: 8px; background: #f9f9f9; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; margin-left: 0; height: 175px;">
                        <img src="../../assets/Photos/Bank Logo BDO.png" alt="BDO Logo" style="height: 48px; width: auto; max-width: none; object-fit: contain; margin: 0; padding: 8px 0 0 8px;">
                        <div style="align-self: flex-end; text-align: right; padding: 0 8px 8px 8px;">
                            <div style="font-weight: 600; color: #1a1f2e; font-size: 16px;">Banco De Oro</div>
                            <div style="font-size: 22px; font-weight: 700; color: #1a1f2e; margin-top: 8px;">P 5,345,000.00</div>
                        </div>
                    </div>
                    <div style="width: 145%; padding: 0; border-radius: 8px; background: #f9f9f9; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; margin-left: 0; height: 175px;">
                        <img src="../../assets/Photos/Bank Logo MBTC.png" alt="MBTC Logo" style="height: 96px; width: auto; max-width: none; object-fit: contain; margin: 0; padding: 8px 0 0 8px;">
                        <div style="align-self: flex-end; text-align: right; padding: 0 8px 8px 8px;">
                            <div style="font-weight: 600; color: #1a1f2e; font-size: 16px;">Metrobank</div>
                            <div style="font-size: 22px; font-weight: 700; color: #1a1f2e; margin-top: 8px;">P 66,345.00</div>
                        </div>
                    </div>
                    <div style="width: 145%; padding: 0; border-radius: 8px; background: #f9f9f9; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; margin-left: 0; height: 175px;">
                        <img src="../../assets/Photos/Bank-Logo-Cash.png" alt="Cash Logo" style="height: 120px; width: auto; max-width: none; object-fit: contain; margin: 0; padding: 3px 0 0 8px;">
                        <div style="align-self: flex-end; text-align: right; padding: 0 8px 8px 8px;">
                            <div style="font-weight: 600; color: #1a1f2e; font-size: 16px;">Petty Cash</div>
                            <div style="font-size: 22px; font-weight: 700; color: #1a1f2e; margin-top: 8px;">P 123,000.00</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    `;

    const modal = document.getElementById('movements-modal');
    const openBtn = document.getElementById('record-movement-btn');
    const closeBtn = document.getElementById('close-movements-modal');
    const cancelBtn = document.getElementById('cancel-movements-btn');
    const closeModal = () => { if (modal) modal.style.display = 'none'; };

    const maskAccountNo = (accNo) => {
        const digits = (accNo || '').replace(/\D/g, '');
        if (digits.length <= 4) return digits;
        return '*'.repeat(digits.length - 4) + digits.slice(-4);
    };

    let bankAccountsMap = {};

    const loadBankAccountsMap = async () => {
        try {
            const res = await fetch('/api/bank-accounts');
            if (!res.ok) throw new Error('Failed to fetch bank accounts');
            const accounts = await res.json();
            bankAccountsMap = {};
            accounts.forEach(acc => {
                if (acc.bank_account_id) {
                    bankAccountsMap[acc.bank_account_id] = `${acc.bank_code || ''} - ${maskAccountNo(acc.bank_account_number)}`;
                }
            });
        } catch (err) {
            console.error('Failed to load bank accounts map', err);
        }
    };

    const resolveAccountLabel = (accountId) => {
        if (!accountId) return '-';
        return bankAccountsMap[accountId] || accountId;
    };

    const saveBtn = document.getElementById('save-movement-btn');

    const formatAmount = (input) => {
        let value = input.value.replace(/[^0-9.]/g, '');
        const hasDecimal = value.includes('.');
        const parts = value.split('.');
        let intPart = parts[0].replace(/\D/g, '');
        let decPart = parts.length > 1 ? parts[1].replace(/\D/g, '').slice(0, 2) : '';
        intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        input.value = hasDecimal ? intPart + '.' + decPart : intPart;
    };

    const setupAmountInput = () => {
        const amountInput = document.getElementById('movement-amount');
        if (!amountInput) return;
        amountInput.addEventListener('input', (e) => formatAmount(amountInput));
        amountInput.addEventListener('blur', () => {
            const amountInput = document.getElementById('movement-amount');
            if (amountInput.value && !amountInput.value.includes('.')) {
                amountInput.value = amountInput.value + '.00';
            }
        });
    };

    setupAmountInput();

    const loadNextMovementId = async () => {
        const idInput = document.getElementById('movement-id');
        if (!idInput) return;
        try {
            const res = await fetch('/api/movements/next-id');
            if (res.ok) {
                const data = await res.json();
                idInput.value = data.movement_id || 'MovID-1';
            }
        } catch (err) {
            console.error('Failed to load next movement id', err);
        }
    };

    const loadActiveBankAccounts = async () => {
        const sourceSelect = document.getElementById('movement-source');
        const recipientSelect = document.getElementById('movement-recipient');
        if (!sourceSelect || !recipientSelect) return;
        try {
            const res = await fetch('/api/bank-accounts');
            if (!res.ok) throw new Error('Failed to fetch bank accounts');
            const accounts = await res.json();
            const active = accounts.filter(a => (a.status || '').toLowerCase() === 'active');
            const options = active.map(acc => {
                const label = `${acc.bank || 'Unknown Bank'} - ${maskAccountNo(acc.bank_account_number)}`;
                return `<option value="${acc.bank_account_id || ''}">${label}</option>`;
            }).join('');
            sourceSelect.innerHTML = '<option value="">Select source account</option>' + options;
            recipientSelect.innerHTML = '<option value="">Select recipient account</option>' + options;
        } catch (err) {
            console.error('Failed to load active bank accounts', err);
        }
    };

    const getLoggedInUserEmail = () => {
        try {
            const user = JSON.parse(localStorage.getItem('goldenfield_user') || '{}');
            return user.email || 'Unknown';
        } catch (e) {
            return 'Unknown';
        }
    };

    const getLoggedInUserFullName = () => {
        try {
            const user = JSON.parse(localStorage.getItem('goldenfield_user') || '{}');
            const firstName = user.first_name || '';
            const lastName = user.last_name || '';
            const fullName = `${firstName} ${lastName}`.trim();
            return fullName || user.email || user.username || 'Unknown';
        } catch (e) {
            return 'Unknown';
        }
    };

    const renderMovements = (movements, page = 1, perPage = 10) => {
        const tbody = document.getElementById('movements-table-body');
        if (!tbody) return;
        if (!movements || movements.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" style="text-align:center; color: #666; padding: 20px;">No movements recorded yet.</td></tr>';
            return;
        }
        const start = (page - 1) * perPage;
        const end = start + perPage;
        const pageData = movements.slice(start, end);
        tbody.innerHTML = pageData.map(m => `
            <tr>
                <td>${m.movement_id || '-'}</td>
                <td>${m.date ? new Date(m.date).toLocaleDateString() : '-'}</td>
                <td>${resolveAccountLabel(m.source)}</td>
                <td>${resolveAccountLabel(m.recipient)}</td>
                <td>P ${parseFloat(m.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td>${m.remarks || '-'}</td>
                <td>${m.check_details || '-'}</td>
                <td><span class="reconcile-badge ${(m.source_reconcile || 'Unreconciled').toLowerCase() === 'reconciled' ? 'reconciled' : 'unreconciled'}">${m.source_reconcile || 'Unreconciled'}</span></td>
                <td><span class="reconcile-badge ${(m.recipient_reconcile || 'Unreconciled').toLowerCase() === 'reconciled' ? 'reconciled' : 'unreconciled'}">${m.recipient_reconcile || 'Unreconciled'}</span></td>
                <td>${(m.first_name || '') + ' ' + (m.last_name || '') || m.created_by || '-'}</td>
            </tr>
        `).join('');
    };

    const renderMovementsPagination = (movements, currentPage, perPage = 10) => {
        const container = document.getElementById('movements-pagination');
        if (!container) return;
        const totalPages = Math.ceil(movements.length / perPage) || 1;
        let html = '';
        html += `<button class="page-btn" id="movements-first-btn" ${currentPage === 1 || totalPages <= 1 ? 'disabled' : ''}>&laquo;&laquo; First</button>`;
        html += `<button class="page-btn" id="movements-prev-btn" ${currentPage === 1 || totalPages <= 1 ? 'disabled' : ''}>&laquo; Prev</button>`;

        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) {
                html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" id="movements-page-${i}">${i}</button>`;
            }
        } else {
            let startPage = Math.max(1, currentPage - 3);
            let endPage = Math.min(totalPages, startPage + 6);
            const actualStart = Math.max(1, endPage - 6);
            for (let i = actualStart; i <= endPage; i++) {
                html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" id="movements-page-${i}">${i}</button>`;
            }
        }

        html += `<button class="page-btn" id="movements-next-btn" ${currentPage >= totalPages || totalPages <= 1 ? 'disabled' : ''}>Next &raquo;</button>`;
        html += `<button class="page-btn" id="movements-last-btn" ${currentPage >= totalPages || totalPages <= 1 ? 'disabled' : ''}>Last &raquo;&raquo;</button>`;
        container.innerHTML = html;

        document.getElementById('movements-first-btn')?.addEventListener('click', () => {
            if (currentPage !== 1 && totalPages > 1) {
                movementsCurrentPage = 1;
                renderMovements(allMovementsData, movementsCurrentPage, perPage);
                renderMovementsPagination(allMovementsData, movementsCurrentPage, perPage);
            }
        });

        document.getElementById('movements-prev-btn')?.addEventListener('click', () => {
            if (currentPage > 1 && totalPages > 1) {
                movementsCurrentPage--;
                renderMovements(allMovementsData, movementsCurrentPage, perPage);
                renderMovementsPagination(allMovementsData, movementsCurrentPage, perPage);
            }
        });

        document.getElementById('movements-next-btn')?.addEventListener('click', () => {
            if (currentPage < totalPages && totalPages > 1) {
                movementsCurrentPage++;
                renderMovements(allMovementsData, movementsCurrentPage, perPage);
                renderMovementsPagination(allMovementsData, movementsCurrentPage, perPage);
            }
        });

        document.getElementById('movements-last-btn')?.addEventListener('click', () => {
            if (currentPage !== totalPages && totalPages > 1) {
                movementsCurrentPage = totalPages;
                renderMovements(allMovementsData, movementsCurrentPage, perPage);
                renderMovementsPagination(allMovementsData, movementsCurrentPage, perPage);
            }
        });

        const pageCount = totalPages <= 7 ? totalPages : 7;
        const startPage = totalPages <= 7 ? 1 : Math.max(1, currentPage - 3);
        const endPage = totalPages <= 7 ? totalPages : Math.min(totalPages, startPage + 6);
        for (let i = startPage; i <= endPage; i++) {
            const btn = document.getElementById(`movements-page-${i}`);
            if (btn) {
                btn.addEventListener('click', () => {
                    movementsCurrentPage = i;
                    renderMovements(allMovementsData, movementsCurrentPage, perPage);
                    renderMovementsPagination(allMovementsData, movementsCurrentPage, perPage);
                });
            }
        }
    };

    let movementsCurrentPage = 1;
    let movementsPerPage = 10;
    let allMovementsData = [];

    const loadMovements = async () => {
        try {
            const res = await fetch('/api/movements');
            if (!res.ok) throw new Error('Failed to fetch movements');
            allMovementsData = await res.json();
            renderMovements(allMovementsData, movementsCurrentPage, movementsPerPage);
            renderMovementsPagination(allMovementsData, movementsCurrentPage, movementsPerPage);
        } catch (err) {
            console.error('Failed to load movements', err);
            const tbody = document.getElementById('movements-table-body');
            if (tbody) tbody.innerHTML = '<tr><td colspan="10" style="text-align:center; color: #e74c3c; padding: 20px;">Error loading movements.</td></tr>';
        }
    };

    if (openBtn && modal) {
        openBtn.addEventListener('click', async () => {
            await loadNextMovementId();
            loadActiveBankAccounts();
            modal.style.display = 'flex';
        });
    }
    if (closeBtn && modal) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn && modal) cancelBtn.addEventListener('click', closeModal);
        if (saveBtn && modal) {
        saveBtn.addEventListener('click', async () => {
            // Re-fetch next movement ID right before saving to avoid conflicts
            await loadNextMovementId();
            const movementId = document.getElementById('movement-id').value;
            const date = document.getElementById('movement-date').value;
            const source = document.getElementById('movement-source').value;
            const recipient = document.getElementById('movement-recipient').value;
            const amount = document.getElementById('movement-amount').value.replace(/,/g, '');
            const remarks = document.getElementById('movement-remarks').value;
            const checkDetails = document.getElementById('movement-check-details').value;

            if (!date || !source || !recipient || !amount) {
                alert('Please fill in Date, Source, Recipient, and Amount');
                return;
            }

            try {
                const res = await fetch('/api/movements', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        movement_id: movementId,
                        date,
                        source,
                        recipient,
                        amount: parseFloat(amount),
                        remarks,
                        check_details: checkDetails,
                        created_by: getLoggedInUserEmail()
                    })
                });
                if (res.ok) {
                    const data = await res.json();
                    alert('Movement saved successfully');
                    closeModal();
                    document.getElementById('movement-date').value = '';
                    document.getElementById('movement-source').value = '';
                    document.getElementById('movement-recipient').value = '';
                    document.getElementById('movement-amount').value = '';
                    document.getElementById('movement-remarks').value = '';
                    document.getElementById('movement-check-details').value = '';
                    movementsCurrentPage = 1;
                    await loadMovements();
                } else {
                    const errData = await res.json().catch(() => ({}));
                    alert('Error saving movement: ' + (errData.error || 'Unknown error'));
                }
            } catch (err) {
                console.error('Failed to save movement', err);
                alert('Error saving movement: ' + err.message);
            }
        });
    }
    const initMovements = async () => {
        await loadBankAccountsMap();
        await loadMovements();
    };

    initMovements();
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
};

function initializeModule(contentArea) {
    const currentTab = window.__currentTabId || 'finance';
    const render = ModuleComponents[currentTab] || ModuleComponents['finance'];
    if (typeof render !== 'function') {
        console.error('[MODULE RUNTIME ERROR]: render is not a function for tab:', currentTab);
        return;
    }
    render(contentArea);
}
