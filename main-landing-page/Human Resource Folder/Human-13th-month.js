// Guard against re-execution on tab switch
if (typeof ModuleComponents === 'undefined') { window.ModuleComponents = {}; }

if (!document.getElementById('hr-13th-month-spin-style')) {
    const style = document.createElement('style');
    style.id = 'hr-13th-month-spin-style';
    style.textContent = `@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`;
    document.head.appendChild(style);
}

if (!document.getElementById('hr-13th-month-print-style')) {
    const printStyle = document.createElement('style');
    printStyle.id = 'hr-13th-month-print-style';
    printStyle.textContent = `
        /* Screen view styles for print preview modal */
        @media screen {
            .print-table { font-size: 8px; }
            .print-table th, .print-table td { padding: 3px 4px; }
            .print-header h2 { font-size: 14px; }
            .print-header p { font-size: 9px; }
        }
    `;
    document.head.appendChild(printStyle);
}

if (!window.HR13thMonthState) {
    window.HR13thMonthState = {
        generate13thModal: null,
        generate13thTableBody: null,
        generate13thLoading: null,
        generate13thGrandTotal: null,
        printGenerate13thBtn: null,
        closeGenerate13thModal: null,
        generate13thRows: [],
        isModalInitialized: false,
        printPreviewModal: null,
        printPreviewContent: null,
        closePrintPreviewBtn: null,
        printPreviewPrintBtn: null,
        isPrintPreviewInitialized: false,
        printPreviewMonthlyData: {},
        printPreviewActiveTab: 'summary',
        printTabSummaryBtn: null,
        printTabAcknowledgementBtn: null,
        abortController: null,
        searchDebounce: null,
        selectedEmployeeId: null
    };
}
var S = window.HR13thMonthState;

window.cleanup13thMonthModule = window.cleanup13thMonthModule || function cleanup13thMonthModule() {
    // Abort any pending requests
    if (S.abortController) {
        S.abortController.abort();
        S.abortController = null;
    }
    
    // Clear timers
    if (S.searchDebounce) {
        clearTimeout(S.searchDebounce);
        S.searchDebounce = null;
    }
    
    // Remove modals from DOM
    if (S.generate13thModal && S.generate13thModal.parentNode) {
        S.generate13thModal.parentNode.removeChild(S.generate13thModal);
        S.generate13thModal = null;
    }
    if (S.printPreviewModal && S.printPreviewModal.parentNode) {
        S.printPreviewModal.parentNode.removeChild(S.printPreviewModal);
        S.printPreviewModal = null;
    }
    
    // Reset state flags
    S.isModalInitialized = false;
    S.isPrintPreviewInitialized = false;
    S.selectedEmployeeId = null;
};

// Register cleanup on page unload
if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', window.cleanup13thMonthModule);
}

var fmtMoney = (val) => {
    const n = Number(val) || 0;
    return 'P ' + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

var parseMoney = (str) => {
    if (!str) return 0;
    const cleaned = str.replace(/[P,\s]/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
};

var formatInputMoney = (str) => {
    if (!str) return '';
    let cleaned = str.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length > 2) {
        cleaned = parts[0] + '.' + parts.slice(1).join('');
    }
    if (parts[0]) {
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    return parts.join('.');
};

var updateGrandTotal = () => {
    if (!S.generate13thGrandTotal) return;
    const total = S.generate13thRows.reduce((sum, row) => {
        const thisYearTotal = (Number(row.amount) || 0) + (Number(row.thisYearBonus) || 0);
        return sum + thisYearTotal;
    }, 0);
    S.generate13thGrandTotal.value = fmtMoney(total);
};

var renderGenerate13thTable = () => {
    if (!S.generate13thTableBody) return;
    if (S.generate13thRows.length === 0) {
        S.generate13thTableBody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 20px; color: #999;">No active employees found</td></tr>';
        if (S.generate13thGrandTotal) S.generate13thGrandTotal.value = '0.00';
        return;
    }
    S.generate13thTableBody.innerHTML = S.generate13thRows.map((row, idx) => `
        <tr>
            <td style="text-align: center !important;"><button class="delete-13th-row-btn" data-idx="${idx}" style="background: none; border: none; cursor: pointer; font-size: 18px; color: #dc3545; padding: 4px;" title="Remove employee">&times;</button></td>
            <td style="text-align: center !important;">${row.employeeName}</td>
            <td style="text-align: center !important; border-left: 2px solid #e2e8f0;">${fmtMoney(row.lastYear || 0)}</td>
            <td style="text-align: center !important;">${fmtMoney(row.lastYearBonus || 0)}</td>
            <td style="text-align: center !important; border-right: 2px solid #e2e8f0;">${fmtMoney((Number(row.lastYear || 0) + Number(row.lastYearBonus || 0)))}</td>
            <td style="text-align: center !important; border-left: 2px solid #e2e8f0;">${fmtMoney(row.amount || 0)}</td>
            <td style="text-align: center !important;"><input type="text" class="generate-13th-this-year-bonus" data-idx="${idx}" placeholder="0.00" value="" style="width: 100px; padding: 4px; border: 1px solid #D6D6D6; border-radius: 4px; text-align: center !important; -moz-appearance: textfield;" onkeydown="if(event.key==='ArrowUp'||event.key==='ArrowDown')event.preventDefault()"></td>
            <td style="text-align: center !important; border-right: 2px solid #e2e8f0;" class="generate-13th-this-year-total">${fmtMoney((Number(row.amount || 0) + Number(row.thisYearBonus || 0)))}</td>
        </tr>
    `).join('');

    S.generate13thTableBody.querySelectorAll('.generate-13th-this-year-bonus').forEach(input => {
        input.addEventListener('input', (e) => {
            const idx = parseInt(e.target.getAttribute('data-idx'), 10);
            const formatted = formatInputMoney(e.target.value);
            e.target.value = formatted;
            const bonus = parseMoney(formatted);
            S.generate13thRows[idx].thisYearBonus = bonus;
            const totalCell = e.target.closest('tr').querySelector('.generate-13th-this-year-total');
            if (totalCell) {
                totalCell.textContent = fmtMoney((Number(S.generate13thRows[idx].amount) || 0) + bonus);
            }
            updateGrandTotal();
        });
        input.addEventListener('blur', (e) => {
            if (e.target.value && !e.target.value.includes('.')) {
                e.target.value = formatInputMoney(e.target.value + '.00');
            }
        });
    });

    S.generate13thTableBody.querySelectorAll('.delete-13th-row-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = parseInt(e.target.getAttribute('data-idx'), 10);
            if (!isNaN(idx) && idx >= 0 && idx < S.generate13thRows.length) {
                S.generate13thRows.splice(idx, 1);
                renderGenerate13thTable();
                updateGrandTotal();
            }
        });
    });

    updateGrandTotal();
};

var openGenerate13thModal = async () => {
    S.generate13thRows = [];
    renderGenerate13thTable();
    if (S.generate13thModal) S.generate13thModal.style.display = 'flex';
    if (S.generate13thLoading) S.generate13thLoading.style.display = 'flex';

    // Create AbortController for this modal session
    S.abortController = new AbortController();
    const signal = S.abortController.signal;

    try {
        const res = await fetch('/api/employee-profiles/all?status=active', { signal });
        if (!res.ok) throw new Error('Failed to load active employees');
        const profiles = await res.json();
        if (!Array.isArray(profiles)) return;

        S.generate13thRows = profiles.map(profile => {
            const empName = [profile.last_name, profile.first_name, profile.middle_name].filter(Boolean).join(', ');
            const salaryAmount = Number(profile.salary_amount) || 0;
            const salaryPayMode = profile.salary_pay_mode || 'Monthly';
            const dailyRate = salaryPayMode === 'Daily' ? salaryAmount : salaryAmount / 22;
            return {
                employeeId: profile.employee_id,
                employeeName: empName || profile.employee_id,
                daysWorked: 0,
                rate: parseFloat(dailyRate.toFixed(2)),
                amount: 0,
                bonus: 0,
                lastYear: 0,
                lastYearBonus: 0,
                thisYearBonus: 0
            };
        });

        const currentYear = new Date().getFullYear();
        const lastYear = currentYear - 1;
        const employeeIds = S.generate13thRows.map(r => r.employeeId).filter(Boolean);
        if (employeeIds.length > 0) {
            const [lastYearRes, thisYearBatchRes, existingYearRes] = await Promise.all([
                fetch(`/api/thirteenth-month-pay/year/${encodeURIComponent(lastYear)}`, { signal }),
                fetch(`/api/employee-profiles/13th-month-batch?employee_ids=${encodeURIComponent(employeeIds.join(','))}&year=${encodeURIComponent(currentYear)}`, { signal }),
                fetch(`/api/thirteenth-month-pay/year/${encodeURIComponent(currentYear)}`, { signal })
            ]);
            if (lastYearRes.ok) {
                const lastYearData = await lastYearRes.json();
                const byEmp = {};
                (Array.isArray(lastYearData) ? lastYearData : []).forEach(r => {
                    byEmp[r.employee_id] = r;
                });
                S.generate13thRows.forEach(row => {
                    const rec = byEmp[row.employeeId];
                    if (rec) {
                        row.lastYear = Number(rec.thirteenth_month) || 0;
                        row.lastYearBonus = Number(rec.bonus) || 0;
                    }
                });
            }
            if (thisYearBatchRes.ok) {
                const thisYearData = await thisYearBatchRes.json();
                S.generate13thRows.forEach(row => {
                    if (thisYearData[row.employeeId] !== undefined) {
                        row.amount = Number(thisYearData[row.employeeId]) || 0;
                    }
                });
            }
            // Build set of employee IDs that already have records for this year
            const existingThisYearIds = new Set();
            if (existingYearRes.ok) {
                const existingYearData = await existingYearRes.json();
                (Array.isArray(existingYearData) ? existingYearData : []).forEach(r => {
                    existingThisYearIds.add(r.employee_id);
                });
            }
            // Exclude employees who already have a 13th month pay record for this year
            S.generate13thRows = S.generate13thRows.filter(row => !existingThisYearIds.has(row.employeeId));
        }

        renderGenerate13thTable();
    } catch (err) {
        if (err.name === 'AbortError') {
            console.log('Fetch aborted: user navigated away');
            return;
        }
        console.error('Failed to load active employees:', err);
    } finally {
        if (S.generate13thLoading) S.generate13thLoading.style.display = 'none';
    }
};

var initializeModal = async () => {
    if (S.isModalInitialized) return;
    if (S.generate13thModal) return;

    S.generate13thModal = document.createElement('div');
    S.generate13thModal.id = 'generate-13th-modal';
    S.generate13thModal.className = 'modal';
    S.generate13thModal.style.cssText = 'display:none; align-items: flex-start; padding-top: 20px; overflow-y: auto;';
    S.generate13thModal.innerHTML = `
        <div class="modal-content" style="max-width: 900px; width: 95%; max-height: 85vh; overflow-y: auto;">
            <div class="modal-header-row">
                <h3 style="margin: 0; font-size: 18px; font-weight: 600; color: #1a1f2e;">Generate 13th month</h3>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <label style="font-size: 13px; font-weight: 600; color: #334155;">Grand Total:</label>
                    <input type="text" id="generate-13th-grand-total" value="0.00" readonly style="width: 140px; padding: 6px 10px; border: 1px solid #D6D6D6; border-radius: 6px; background: #f8fafc; color: #1a1f2e; font-weight: 600; text-align: right;">
                </div>
                <button class="modal-close-btn" id="close-generate-13th-modal">&times;</button>
            </div>
            <div class="modal-body" style="padding: 16px; position: relative;">
                <div id="generate-13th-loading" style="display: none; position: absolute; inset: 0; background: rgba(255,255,255,0.85); z-index: 10; flex-direction: column; align-items: center; justify-content: center; gap: 12px;">
                    <div style="width: 40px; height: 40px; border: 4px solid #e2e8f0; border-top-color: #2563eb; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                    <div style="font-size: 13px; color: #334155; font-weight: 600;">Loading employees...</div>
                </div>
                <div style="overflow-x: auto;">
                    <table class="data-table product-table">
                        <thead>
                            <tr>
                                <th style="text-align: center !important; width: 60px;">Delete</th>
                                <th style="text-align: center !important;">Employee</th>
                                <th style="text-align: center !important; border-left: 2px solid #e2e8f0;">Last Year 13th Month</th>
                                <th style="text-align: center !important;">Last year Bonus</th>
                                <th style="text-align: center !important; border-right: 2px solid #e2e8f0;">Last year Total</th>
                                <th style="text-align: center !important; border-left: 2px solid #e2e8f0;">This Year 13th month</th>
                                <th style="text-align: center !important;">This Year Bonus</th>
                                <th style="text-align: center !important; border-right: 2px solid #e2e8f0;">This Year Total</th>
                            </tr>
                        </thead>
                        <tbody id="generate-13th-table-body">
                            <tr><td colspan="8" style="text-align: center; padding: 20px; color: #999;">Loading employees...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <div class="modal-footer" style="padding: 12px 16px; text-align: right; border-top: 1px solid #e2e8f0;">
                <button id="print-generate-13th-btn" class="btn-primary" type="button">Print</button>
            </div>
        </div>
    `;
    document.body.appendChild(S.generate13thModal);

    await new Promise(r => setTimeout(r, 0));

    S.closeGenerate13thModal = document.getElementById('close-generate-13th-modal');
    S.generate13thTableBody = document.getElementById('generate-13th-table-body');
    S.generate13thLoading = document.getElementById('generate-13th-loading');
    S.generate13thGrandTotal = document.getElementById('generate-13th-grand-total');
    S.printGenerate13thBtn = document.getElementById('print-generate-13th-btn');

    if (S.printGenerate13thBtn) {
        S.printGenerate13thBtn.addEventListener('click', () => {
            openPrintPreviewModal();
        });
    }

    if (S.closeGenerate13thModal) {
        S.closeGenerate13thModal.addEventListener('click', () => {
            S.generate13thModal.style.display = 'none';
        });
    }

    if (S.generate13thModal) {
        S.generate13thModal.addEventListener('click', (e) => {
            if (e.target === S.generate13thModal) S.generate13thModal.style.display = 'none';
        });
    }

    S.isModalInitialized = true;
};

var initializePrintPreviewModal = () => {
    if (S.isPrintPreviewInitialized) return;
    if (S.printPreviewModal) return;

    const existingModal = document.getElementById('13th-month-print-preview-modal');
    if (existingModal) existingModal.remove();

    S.printPreviewModal = document.createElement('div');
    S.printPreviewModal.id = '13th-month-print-preview-modal';
    S.printPreviewModal.className = 'modal';
    S.printPreviewModal.style.cssText = 'display:none;';
    S.printPreviewModal.innerHTML = `
        <div class="modal-content" style="max-width: 1300px; width: 98%; max-height: 95vh; overflow-y: auto;">
            <div class="modal-header-row">
                <h3>13th Month Pay - Print Preview (Landscape)</h3>
                <button class="modal-close-btn" id="close-13th-month-print-preview">&times;</button>
            </div>
            <div style="padding: 16px;">
                <div id="print-preview-tabs" class="modal-tabs" style="display: flex; gap: 6px; border-bottom: 1px solid #d6cfbf; padding-bottom: 0; margin-bottom: 12px;">
                    <button id="print-tab-summary" class="modal-tab active" type="button">13th Month Summary</button>
                    <button id="print-tab-acknowledgement" class="modal-tab" type="button">Acknowledgement Receipt</button>
                </div>
                <div id="print-preview-content" style="background: #fff; border: 1px solid #ddd; border-radius: 6px; padding: 10px; margin-bottom: 16px; overflow-x: auto;"></div>
                <div id="print-tab-action-row" style="display: flex; gap: 12px; justify-content: flex-end; margin-bottom: 12px;">
                    <button id="print-preview-print-btn" class="btn-primary" type="button" style="padding: 10px 20px; font-size: 14px; cursor: pointer;">Print 13th Month Summary</button>
                    <button id="print-preview-final-save-btn" class="btn-secondary" type="button" style="padding: 10px 20px; font-size: 14px; cursor: not-allowed; opacity: 0.5;" disabled>Final Save</button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(S.printPreviewModal);

    S.closePrintPreviewBtn = document.getElementById('close-13th-month-print-preview');
    S.printPreviewContent = document.getElementById('print-preview-content');
    S.printPreviewPrintBtn = document.getElementById('print-preview-print-btn');
    S.printPreviewFinalSaveBtn = document.getElementById('print-preview-final-save-btn');
    S.printTabSummaryBtn = document.getElementById('print-tab-summary');
    S.printTabAcknowledgementBtn = document.getElementById('print-tab-acknowledgement');

    if (S.closePrintPreviewBtn) {
        S.closePrintPreviewBtn.addEventListener('click', () => {
            S.printPreviewModal.style.display = 'none';
        });
    }

    if (S.printPreviewModal) {
        S.printPreviewModal.addEventListener('click', (e) => {
            if (e.target === S.printPreviewModal) S.printPreviewModal.style.display = 'none';
        });
    }

    const setPrintTab = (tab) => {
        S.printPreviewActiveTab = tab;
        if (S.printTabSummaryBtn && S.printTabAcknowledgementBtn) {
            S.printTabSummaryBtn.classList.toggle('active', tab === 'summary');
            S.printTabAcknowledgementBtn.classList.toggle('active', tab === 'acknowledgement');
        }
        if (S.printPreviewPrintBtn) {
            S.printPreviewPrintBtn.textContent = tab === 'acknowledgement' ? 'Print Acknowledgement Receipt' : 'Print 13th Month Summary';
        }
        renderPrintPreviewContent();
    };

    if (S.printTabSummaryBtn) {
        S.printTabSummaryBtn.addEventListener('click', () => setPrintTab('summary'));
    }
    if (S.printTabAcknowledgementBtn) {
        S.printTabAcknowledgementBtn.addEventListener('click', () => setPrintTab('acknowledgement'));
    }

    if (S.printPreviewPrintBtn) {
        S.printPreviewPrintBtn.addEventListener('click', () => {
            // Track which tab has been printed
            S.printedTabs = S.printedTabs || new Set();
            S.printedTabs.add(S.printPreviewActiveTab);
            checkFinalSaveButton();
            openPrintWindow();
        });
    }

    if (S.printPreviewFinalSaveBtn) {
        S.printPreviewFinalSaveBtn.addEventListener('click', handleFinalSave);
    }

    // Initialize printed tabs tracker
    S.printedTabs = new Set();
    S.printPreviewActiveTab = 'summary';
    S.isPrintPreviewInitialized = true;
};

var checkFinalSaveButton = () => {
    if (S.printPreviewFinalSaveBtn && S.printedTabs) {
        const hasPrintedSummary = S.printedTabs.has('summary');
        const hasPrintedAcknowledgement = S.printedTabs.has('acknowledgement');
        const bothPrinted = hasPrintedSummary && hasPrintedAcknowledgement;
        
        S.printPreviewFinalSaveBtn.disabled = !bothPrinted;
        S.printPreviewFinalSaveBtn.style.opacity = bothPrinted ? '1' : '0.5';
        S.printPreviewFinalSaveBtn.style.cursor = bothPrinted ? 'pointer' : 'not-allowed';
    }
};

var handleFinalSave = async () => {
    if (!S.printPreviewFinalSaveBtn || S.printPreviewFinalSaveBtn.disabled) return;
    
    const currentYear = new Date().getFullYear();
    
    // Get logged-in user
    let createdBy = 'HR User';
    try {
        const u = JSON.parse(localStorage.getItem('goldenfield_user') || '{}');
        createdBy = `${u.first_name || ''} ${u.last_name || ''}`.trim() || 'HR User';
    } catch (e) {
        createdBy = 'HR User';
    }
    
    const records = S.generate13thRows.map(row => {
        const nameParts = row.employeeName.split(', ');
        const lastName = nameParts[0] || '';
        const firstName = nameParts.slice(1).join(' ') || '';
        
        return {
            employee_id: row.employeeId,
            last_name: lastName,
            first_name: firstName,
            year: currentYear,
            thirteenth_month: Number(row.amount) || 0,
            bonus: Number(row.thisYearBonus) || 0,
            status: 'Pending',
            payment_date: new Date().toISOString().split('T')[0],
            remarks: `13th Month Pay for ${currentYear}`,
            created_by: createdBy
        };
    });
    
    if (records.length === 0) {
        alert('No records to save');
        return;
    }
    
    // batch_id will be generated by backend (ThrMoBatch-1, ThrMoBatch-2, etc.)
    
    S.printPreviewFinalSaveBtn.disabled = true;
    S.printPreviewFinalSaveBtn.textContent = 'Saving...';
    
    try {
        const response = await fetch('/api/thirteenth-month-pay', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                records,
                created_by: createdBy
            })
        });
        
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.error || 'Failed to save');
        }
        
        alert(`Successfully saved ${result.records.length} records (Batch: ${result.batch_id})`);
        S.printPreviewModal.style.display = 'none';
        // Also close the Generate 13th Month modal
        if (S.generate13thModal) {
            S.generate13thModal.style.display = 'none';
        }
        // Refresh transactions table
        if (typeof loadThirteenthMonthTransactions === 'function') {
            loadThirteenthMonthTransactions();
        }
        
        // Create batch_payroll record
        try {
            const batchResponse = await fetch('/api/thirteenth-month-pay/create-batch-payroll', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    batch_id: result.batch_id,
                    created_by: createdBy
                })
            });
            
            if (batchResponse.ok) {
                const batchResult = await batchResponse.json();
                console.log('Batch payroll created:', batchResult.batch_reference);
            } else {
                console.warn('Batch payroll creation failed:', await batchResponse.json());
            }
        } catch (batchError) {
            console.warn('Batch payroll creation error:', batchError);
        }
    } catch (error) {
        alert(`Error saving: ${error.message}`);
    } finally {
        S.printPreviewFinalSaveBtn.disabled = false;
        S.printPreviewFinalSaveBtn.textContent = 'Final Save';
    }
};

var renderPrintPreviewContent = () => {
    if (S.printPreviewActiveTab === 'summary') {
        S.printPreviewContent.innerHTML = buildPrintTableHTML();
    } else {
        S.printPreviewContent.innerHTML = buildAcknowledgementHTML();
    }
};

var buildAcknowledgementHTML = () => {
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    
    // Group employees into pages of 10 (2x5 grid: 2 cols x 5 rows)
    const pages = [];
    for (let i = 0; i < S.generate13thRows.length; i += 10) {
        pages.push(S.generate13thRows.slice(i, i + 10));
    }
    
    let html = pages.map((page, pageIndex) => {
        const slips = page.map(row => {
            const bonus = Number(row.thisYearBonus) || 0;
            const total13th = Number(row.amount) || 0;
            const grandTotal = total13th + bonus;
            
            const nameParts = row.employeeName.split(', ');
            const lastName = nameParts[0] || '';
            const firstName = nameParts.slice(1).join(' ') || '';
            
            return `
                <div class="acknowledgement-slip" style="border: 1px solid #000; padding: 4mm; background: white; page-break-inside: avoid; box-sizing: border-box; overflow: hidden;">
                    <div style="text-align: center; margin-bottom: 4px;">
                        <div style="font-size: 10px; font-weight: bold;">13th Month Pay - Acknowledgement Receipt</div>
                        <div style="font-size: 7px; color: #666;">${today}</div>
                    </div>
                    
                    <table style="width: 100%; border-collapse: collapse; font-size: 8px; margin-bottom: 4px; line-height: 1.5;">
                        <tbody>
                            <tr>
                                <td style="border: 1px solid #000; padding: 3px 4px; font-weight: bold; width: 40%;">Employee ID</td>
                                <td style="border: 1px solid #000; padding: 3px 4px; text-align: center; font-size: 7px;">${row.employeeId}</td>
                            </tr>
                            <tr>
                                <td style="border: 1px solid #000; padding: 3px 4px; font-weight: bold;">Last Name</td>
                                <td style="border: 1px solid #000; padding: 3px 4px; text-align: center; font-size: 7px;">${lastName}</td>
                            </tr>
                            <tr>
                                <td style="border: 1px solid #000; padding: 3px 4px; font-weight: bold;">First Name</td>
                                <td style="border: 1px solid #000; padding: 3px 4px; text-align: center; font-size: 7px;">${firstName}</td>
                            </tr>
                            <tr>
                                <td style="border: 1px solid #000; padding: 3px 4px; font-weight: bold;">Date</td>
                                <td style="border: 1px solid #000; padding: 3px 4px; text-align: center; font-size: 7px;">${today}</td>
                            </tr>
                            <tr>
                                <td style="border: 1px solid #000; padding: 3px 4px; font-weight: bold;">Total 13th Month</td>
                                <td style="border: 1px solid #000; padding: 3px 4px; text-align: right; font-size: 7px;">${fmtMoney(total13th)}</td>
                            </tr>
                            <tr>
                                <td style="border: 1px solid #000; padding: 3px 4px; font-weight: bold;">Total Bonus</td>
                                <td style="border: 1px solid #000; padding: 3px 4px; text-align: right; font-size: 7px;">${fmtMoney(bonus)}</td>
                            </tr>
                            <tr>
                                <td style="border: 1px solid #000; padding: 3px 4px; font-weight: bold; background: #f0f0f0;">Grand Total</td>
                                <td style="border: 1px solid #000; padding: 3px 4px; text-align: right; font-weight: bold; background: #f0f0f0; font-size: 7px;">${fmtMoney(grandTotal)}</td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <div style="margin-top: 6px;">
                        <div style="display: flex; justify-content: space-between; margin-top: 8px;">
                            <div style="width: 48%; text-align: center;">
                                <div style="border-top: 1px solid #000; padding-top: 2px; font-size: 7px;">Employee Signature</div>
                                <div style="height: 16px;"></div>
                                <div style="border-top: 1px solid #000; padding-top: 2px; font-size: 7px;">Date</div>
                            </div>
                            <div style="width: 48%; text-align: center;">
                                <div style="border-top: 1px solid #000; padding-top: 2px; font-size: 7px;">Authorized Signature</div>
                                <div style="height: 16px;"></div>
                                <div style="border-top: 1px solid #000; padding-top: 2px; font-size: 7px;">Date</div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        return `
            <div style="page-break-before: ${pageIndex === 0 ? 'auto' : 'always'}; display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; margin-bottom: 3mm;">
                ${slips}
            </div>
        `;
    }).join('');
    
    return html;
};

var buildPrintTableHTML = () => {
    const currentYear = new Date().getFullYear();
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
    let html = `
        <div class="print-header">
            <h2>13th Month Pay Summary - ${currentYear}</h2>
            <p>Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <table class="print-table">
            <thead>
                <tr>
                    <th class="col-emp-id" rowspan="2">Employee ID</th>
                    <th class="col-lname" rowspan="2">Last Name</th>
                    <th class="col-fname" rowspan="2">First Name</th>
    `;
    
    months.forEach(month => {
        html += `<th colspan="2">${month}</th>`;
    });
    
    html += `
                    <th class="col-total-days" rowspan="2">Total Days</th>
                    <th class="col-total-amt" rowspan="2">Total Amount</th>
                    <th class="col-bonus" rowspan="2">Bonus</th>
                    <th class="col-grand" rowspan="2">Grand Total</th>
                </tr>
                <tr>
    `;
    
    months.forEach(() => {
        html += `<th class="col-month-days">Days</th><th class="col-month-amt">Amount</th>`;
    });
    
    html += `
                </tr>
            </thead>
            <tbody>
    `;

    let grandTotalDays = 0;
    let grandTotalAmount = 0;
    let grandTotalBonus = 0;
    let grandTotalGrand = 0;

    S.generate13thRows.forEach(row => {
        const empMonthly = S.printPreviewMonthlyData[row.employeeId] || {};
        const bonus = Number(row.thisYearBonus) || 0;
        
        let totalDays = 0;
        let totalAmount = 0;
        
        let monthCells = '';
        months.forEach((month, idx) => {
            const monthNum = idx + 1;
            const monthData = empMonthly[monthNum] || { daysWorked: 0, thirteenthMonth: 0 };
            const days = Number(monthData.daysWorked) || 0;
            const amount = Number(monthData.thirteenthMonth) || 0;
            totalDays += days;
            totalAmount += amount;
            monthCells += `<td>${days.toFixed(2)}</td><td>${fmtMoney(amount).replace('P ', '')}</td>`;
        });
        
        const grandTotal = totalAmount + bonus;
        
        grandTotalDays += totalDays;
        grandTotalAmount += totalAmount;
        grandTotalBonus += bonus;
        grandTotalGrand += grandTotal;

        const nameParts = row.employeeName.split(', ');
        const lastName = nameParts[0] || '';
        const firstName = nameParts.slice(1).join(' ') || '';

        html += `
            <tr>
                <td class="col-emp-id">${row.employeeId}</td>
                <td class="col-lname">${lastName}</td>
                <td class="col-fname">${firstName}</td>
                ${monthCells}
                <td class="col-total-days"><strong>${totalDays.toFixed(2)}</strong></td>
                <td class="col-total-amt"><strong>${fmtMoney(totalAmount).replace('P ', '')}</strong></td>
                <td class="col-bonus">${fmtMoney(bonus).replace('P ', '')}</td>
                <td class="col-grand"><strong>${fmtMoney(grandTotal).replace('P ', '')}</strong></td>
            </tr>
        `;
    });

    html += `
            </tbody>
            <tfoot>
                <tr style="font-weight: bold; background: #f5f5f5;">
                    <td class="col-emp-id" colspan="3">GRAND TOTAL</td>
    `;
    
    months.forEach(() => {
        html += `<td class="col-month-days"></td><td class="col-month-amt"></td>`;
    });
    
    html += `
                    <td class="col-total-days">${grandTotalDays.toFixed(2)}</td>
                    <td class="col-total-amt">${fmtMoney(grandTotalAmount).replace('P ', '')}</td>
                    <td class="col-bonus">${fmtMoney(grandTotalBonus).replace('P ', '')}</td>
                    <td class="col-grand">${fmtMoney(grandTotalGrand).replace('P ', '')}</td>
                </tr>
            </tfoot>
        </table>
    `;

    return html;
};

var openPrintWindow = () => {
    const isAcknowledgement = S.printPreviewActiveTab === 'acknowledgement';
    const printHTML = isAcknowledgement ? buildAcknowledgementHTML() : buildPrintTableHTML();
    const pageSize = isAcknowledgement ? 'portrait' : 'A4 landscape';
    const title = isAcknowledgement ? '13th Month Acknowledgement Receipt' : '13th Month Pay Summary';
    
    const css = isAcknowledgement ? `
        @page { size: portrait; margin: 6mm; }
        body { font-family: Arial, sans-serif; margin: 0; padding: 0; background: white; color: #000; }
        @media print {
            .acknowledgement-slip { page-break-inside: avoid; }
            /* Force 2-column x 5-row equal-height grid */
            div[style*="grid-template-columns: 1fr 1fr"] { 
                display: grid !important; 
                grid-template-columns: 1fr 1fr !important; 
                grid-template-rows: repeat(5, 1fr) !important;
                gap: 3mm !important;
                height: 100vh !important;
            }
            /* Make each slip fill its grid cell equally */
            .acknowledgement-slip { 
                height: 100% !important; 
                min-height: 0 !important; 
                display: flex !important; 
                flex-direction: column !important; 
                justify-content: space-between !important;
                box-sizing: border-box !important;
                overflow: hidden !important;
            }
        }
    ` : `
        @page { size: A4 landscape; margin: 6mm; }
        @media print {
            thead { display: table-header-group; }
            tfoot { display: table-footer-group; }
        }
        body { font-family: Arial, sans-serif; margin: 0; padding: 10px; background: white; }
        .print-header { text-align: center; margin-bottom: 6px; page-break-after: avoid; }
        .print-header h2 { margin: 0; font-size: 12px; font-weight: bold; }
        .print-header p { margin: 1px 0; font-size: 8px; color: #666; }
        .print-table { width: 100%; border-collapse: collapse; font-size: 9px; table-layout: fixed; }
        .print-table th, .print-table td { 
            border: 1px solid #000; 
            padding: 4px 2px; 
            text-align: center; 
            white-space: normal; 
            word-wrap: break-word; 
            overflow-wrap: break-word;
            line-height: 1.2;
        }
        .print-table th { background: #f0f0f0; font-weight: bold; }
        .print-table .col-emp-id { width: 55px; }
        .print-table .col-lname { width: 80px; }
        .print-table .col-fname { width: 80px; }
        .print-table .col-month-days { width: 32px; }
        .print-table .col-month-amt { width: 50px; }
        .print-table .col-total-days { width: 45px; }
        .print-table .col-total-amt { width: 65px; }
        .print-table .col-bonus { width: 65px; }
        .print-table .col-grand { width: 65px; }
    `;
    
    // Create a hidden iframe for printing in the same window
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed; top:-9999px; left:-9999px; width:0; height:0; border:none; visibility:hidden;';
    document.body.appendChild(iframe);
    
    const doc = iframe.contentDocument || iframe.contentWindow.document;
    doc.open();
    doc.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>${title}</title>
            <style>${css}</style>
        </head>
        <body>
            ${printHTML}
        </body>
        </html>
    `);
    doc.close();
    
    iframe.onload = () => {
        try {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
            // Remove iframe after print dialog closes
            setTimeout(() => {
                if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
            }, 1000);
        } catch (e) {
            console.error('Print error:', e);
            if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        }
    };
};

var openPrintPreviewModal = async () => {
    initializePrintPreviewModal();
    
    if (!S.printPreviewModal || !S.printPreviewContent) return;
    
    S.printPreviewContent.innerHTML = '<div style="text-align: center; padding: 40px; color: #666;">Loading print preview...</div>';
    S.printPreviewModal.style.display = 'flex';

    try {
        const currentYear = new Date().getFullYear();
        const employeeIds = S.generate13thRows.map(r => r.employeeId).filter(Boolean);
        
        if (employeeIds.length === 0) {
            S.printPreviewContent.innerHTML = '<div style="text-align: center; padding: 40px; color: #666;">No employees to print</div>';
            return;
        }

        const monthlyRes = await fetch(`/api/employee-profiles/13th-month-batch?employee_ids=${encodeURIComponent(employeeIds.join(','))}&year=${encodeURIComponent(currentYear)}&monthly=true`);
        let monthlyData = {};
        if (monthlyRes.ok) {
            monthlyData = await monthlyRes.json();
        }
        
        // Store monthly data for print window
        S.printPreviewMonthlyData = monthlyData;
        
        // Render content based on active tab
        S.printPreviewActiveTab = 'summary';
        renderPrintPreviewContent();
    } catch (err) {
        console.error('Failed to generate print preview:', err);
        S.printPreviewContent.innerHTML = '<div style="text-align: center; padding: 40px; color: #dc3545;">Failed to load print preview</div>';
    }
};

ModuleComponents['hr-13th-month'] = async (container) => {
    // Step 1: Render basic UI structure (yield to main thread)
    container.innerHTML = `
        <div class="header-actions">
            <h2>13th month Pay</h2>
        </div>
        <div class="action-buttons-row">
            <button id="generate-year-end-13th-btn" class="btn-icon-circle">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"></rect><line x1="8" y1="6" x2="16" y2="6"></line><line x1="8" y1="10" x2="16" y2="10"></line><line x1="8" y1="14" x2="10" y2="14"></line><line x1="14" y1="14" x2="16" y2="14"></line><line x1="8" y1="18" x2="10" y2="18"></line><line x1="14" y1="18" x2="16" y2="18"></line></svg>
                <span class="btn-label">Process 13th-month</span>
            </button>
            <button id="generate-prorated-13th-btn" class="btn-icon-circle">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span class="btn-label">Generate Prorated 13th month</span>
            </button>
        </div>
<div class="tracking-cards-row">
            <div class="card tracking-card">
                <h3>Accumulated 13th month</h3>
                <p class="card-sub-label">grand total for year end 13th month pay</p>
                <div class="card-value-row">
                    <div class="card-value" id="card-accumulated-13th">P 0.00</div>
                </div>
            </div>
            <div class="card tracking-card">
                <h3>Total Prorated Paid-to-date</h3>
                <p class="card-sub-label">a running total of 13th month that had been paid out early</p>
                <div class="card-value-row">
                    <div class="card-value" id="card-prorated-paid">P 0.00</div>
                </div>
            </div>
            <div class="card tracking-card">
                <h3>Last Year 13th month Total payouts</h3>
                <p class="card-sub-label">total accumulation of last years 13th month prorated and Year end</p>
                <div class="card-value-row">
                    <div class="card-value" id="card-last-year-payouts">P 0.00</div>
                </div>
            </div>
        </div>
        <div id="month13-employee-search-card-placeholder"></div>
        <div id="month13-transaction-card-placeholder"></div>
    `;
    
    // Yield to main thread
    await new Promise(r => setTimeout(r, 0));
    
    // Step 2: Render employee search card
    const searchCardPlaceholder = document.getElementById('month13-employee-search-card-placeholder');
    if (searchCardPlaceholder) {
        searchCardPlaceholder.outerHTML = `
        <div class="card graph-placeholder month13-employee-search-card">
            <div class="card-header-row">
                <h3>Employee 13th month Computation</h3>
                <div style="display: flex; gap: 8px; align-items: center; position: relative;">
                    <input type="number" id="month13-year-picker" placeholder="Year" style="padding: 8px 12px; border: 1px solid #D6D6D6; border-radius: 6px; font-size: 14px; width: 100px;">
                    <input type="text" id="month13-employee-search" class="employee-search-input" placeholder="Search employee..." style="width: 220px; position: relative;">
                    <div id="month13-search-results" style="position: absolute; top: 100%; left: 0; right: 0; background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; max-height: 200px; overflow-y: auto; z-index: 10; display: none; box-shadow: 0 4px 6px rgba(0,0,0,0.1);"></div>
                </div>
            </div>
            <div class="month13-search-layout">
                <div class="month13-search-left">
                    <div class="employee-card" id="month13-employee-card">
                        <div class="emp-photo" id="month13-emp-photo">👤</div>
                        <div class="emp-info">
                            <div class="emp-name" id="month13-emp-name">Select an employee</div>
                            <div class="emp-id" id="month13-emp-id"></div>
                            <div class="emp-start" id="month13-emp-start"></div>
                            <div class="emp-accrued" id="month13-emp-accrued"></div>
                            <div class="emp-running" id="month13-emp-running"></div>
                        </div>
                    </div>
                </div>
                <div class="month13-search-right">
                    <table class="data-table product-table">
                        <thead>
                            <tr>
                                <th style="text-align: center !important;">Month</th>
                                <th style="text-align: center !important;">Days Worked</th>
                                <th style="text-align: center !important;">Salary</th>
                                <th style="text-align: center !important;">13th Month Amount</th>
                            </tr>
                        </thead>
                        <tbody id="month13-table-body">
                            <tr><td colspan="4" style="text-align: center; padding: 20px; color: #999;">Search and select an employee to view details</td></tr>
                        </tbody>
                        <tfoot id="month13-table-footer">
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>`;
    }
    
    // Yield to main thread
    await new Promise(r => setTimeout(r, 0));
    
// Step 3: Render transactions card
    const transactionPlaceholder = document.getElementById('month13-transaction-card-placeholder');
    if (transactionPlaceholder) {
        transactionPlaceholder.outerHTML = `
            <div class="card graph-placeholder month13-transaction-card">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; width: 100%; margin-bottom: 8px;">
                    <h3 style="margin: 0;">13th Month Pay Transactions</h3>
                    <input type="text" id="thirteenth-transaction-search" placeholder="Search Employee ID, Name, Batch ID, Year..." style="margin-left: auto; padding: 8px 12px; border: 1px solid #D6D6D6; border-radius: 6px; font-size: 14px; width: 260px; box-sizing: border-box;">
                </div>
                <div class="table-wrap" id="transactions-table-wrap">
                    <table class="data-table product-table" id="thirteenth-month-transactions-table">
                    <thead>
                        <tr>
                            <th class="sortable" data-sort="id" style="text-align: center !important;">Thirteenth Mo ID <span class="sort-arrow">&#8645;</span></th>
                            <th class="sortable" data-sort="batch_id" style="text-align: center !important;">Batch ID <span class="sort-arrow">&#8645;</span></th>
                            <th class="sortable" data-sort="employee_id" style="text-align: center !important;">Employee ID <span class="sort-arrow">&#8645;</span></th>
                            <th class="sortable" data-sort="last_name" style="text-align: center !important;">Last Name <span class="sort-arrow">&#8645;</span></th>
                            <th class="sortable" data-sort="first_name" style="text-align: center !important;">First Name <span class="sort-arrow">&#8645;</span></th>
                            <th class="sortable" data-sort="year" style="text-align: center !important;">Year <span class="sort-arrow">&#8645;</span></th>
                            <th class="sortable" data-sort="months_worked" style="text-align: center !important;">Months Worked <span class="sort-arrow">&#8645;</span></th>
                            <th class="sortable" data-sort="thirteenth_month" style="text-align: center !important;">Thirteenth Month <span class="sort-arrow">&#8645;</span></th>
                            <th class="sortable" data-sort="bonus" style="text-align: center !important;">Bonus <span class="sort-arrow">&#8645;</span></th>
                            <th class="sortable" data-sort="total_amount" style="text-align: center !important;">Total <span class="sort-arrow">&#8645;</span></th>
                            <th style="text-align: center !important;">Status</th>
                        </tr>
                    </thead>
                    <tbody id="thirteenth-month-transactions-body">
                    </tbody>
                </table>
            </div>
            <div class="pagination" id="thirteenth-transaction-pagination">
                <button class="page-btn" id="thirteenth-first-btn">&#120992; 1st</button>
                <button class="page-btn" id="thirteenth-prev-btn">&#8592; Prev</button>
                <button class="page-btn" id="thirteenth-page-1">1</button>
                <button class="page-btn" id="thirteenth-page-2">2</button>
                <button class="page-btn" id="thirteenth-page-3">3</button>
                <button class="page-btn" id="thirteenth-page-4">4</button>
                <button class="page-btn" id="thirteenth-page-5">5</button>
                <button class="page-btn" id="thirteenth-page-6">6</button>
                <button class="page-btn" id="thirteenth-page-7">7</button>
                <button class="page-btn" id="thirteenth-next-btn">Next &#8594;</button>
                <button class="page-btn" id="thirteenth-last-btn">&#120993; Last</button>
            </div>
        </div>`;
    }
    
    // Yield to main thread
    await new Promise(r => setTimeout(r, 0));
    
    // Step 4: Initialize modals and event listeners
    await initializeModal();
    
    const process13thBtn = document.getElementById('generate-year-end-13th-btn');
    if (process13thBtn) {
        process13thBtn.addEventListener('click', () => {
            openGenerate13thModal();
        });
    }

    const yearPicker = document.getElementById('month13-year-picker');
    const searchInput = document.getElementById('month13-employee-search');
    const searchResults = document.getElementById('month13-search-results');
    let searchDebounce = null;
    let selectedEmployeeId = null;

    if (yearPicker) {
        yearPicker.value = new Date().getFullYear();
    }

    // Auto-load transactions on module open
    const transactionsTableWrap = document.getElementById('transactions-table-wrap');
    try {
        await loadThirteenthMonthTransactions();
        if (transactionsTableWrap) transactionsTableWrap.style.display = 'block';
    } catch (err) {
        console.error('Failed to load transactions:', err);
    }

    // Store cleanup reference
    window.__hr13thCleanup = window.cleanup13thMonthModule;
    const renderMonth13Table = (monthlyData, total) => {
        const tbody = document.getElementById('month13-table-body');
        const tfoot = document.getElementById('month13-table-footer');
        if (!tbody || !tfoot) return;

        if (!monthlyData || monthlyData.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 20px; color: #999;">No data available</td></tr>';
            tfoot.innerHTML = '';
            return;
        }

        tbody.innerHTML = monthlyData.map(row => `
            <tr>
                <td style="text-align: center !important;">${row.month}</td>
                <td style="text-align: center !important;">${Number(row.daysWorked).toFixed(2)}</td>
                <td style="text-align: center !important;">${fmtMoney(row.salary)}</td>
                <td style="text-align: center !important;">${fmtMoney(row.thirteenthMonth)}</td>
            </tr>
        `).join('');

        tfoot.innerHTML = `<tr class="month13-total-row"><td colspan="3">Total 13th month</td><td style="text-align: right;">${fmtMoney(total)}</td></tr>`;
    };

    const selectEmployee = async (empId) => {
        selectedEmployeeId = empId;
        const year = yearPicker ? yearPicker.value : new Date().getFullYear();
        if (!year) {
            alert('Please select a year');
            return;
        }

        // Abort any previous request
        S.abortController?.abort();
        S.abortController = new AbortController();
        const signal = S.abortController.signal;

        try {
            const res = await fetch(`/api/employee-profiles/${encodeURIComponent(empId)}/13th-month?year=${encodeURIComponent(year)}`, { signal });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.error || 'Failed to load 13th month data');
            }
            const data = await res.json();

            const photoEl = document.getElementById('month13-emp-photo');
            const nameEl = document.getElementById('month13-emp-name');
            const idEl = document.getElementById('month13-emp-id');
            const startEl = document.getElementById('month13-emp-start');
            const accruedEl = document.getElementById('month13-emp-accrued');
            const runningEl = document.getElementById('month13-emp-running');

            if (photoEl) {
                if (data.photo && data.photo.photo_url) {
                    photoEl.innerHTML = `<img src="${data.photo.photo_url}" style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover;">`;
                } else {
                    photoEl.innerHTML = '👤';
                }
            }
            if (nameEl) nameEl.textContent = [data.employee.last_name, data.employee.first_name, data.employee.middle_name].filter(Boolean).join(' ') || '-';
            if (idEl) idEl.textContent = data.employee.employee_id || '';
            if (startEl) startEl.textContent = data.employee.date_of_hire ? `Start Date: ${new Date(data.employee.date_of_hire).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}` : '';
            if (accruedEl) accruedEl.textContent = `Accrued Total: ${fmtMoney(data.totalThirteenthMonth)}`;
            if (runningEl) runningEl.textContent = `Daily Rate: ${fmtMoney(data.compensation.daily_rate)}`;

            renderMonth13Table(data.monthlyData, data.totalThirteenthMonth);

            if (searchResults) searchResults.style.display = 'none';
            if (searchInput) searchInput.value = '';
        } catch (err) {
            if (err.name === 'AbortError') {
                console.log('Select employee fetch aborted');
                return;
            }
            console.error('Failed to load 13th month data:', err);
            alert(err.message || 'Failed to load 13th month data');
        }
    };

    if (searchInput && searchResults) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();
            if (searchDebounce) clearTimeout(searchDebounce);
            if (query.length < 2) {
                searchResults.style.display = 'none';
                return;
            }
            searchDebounce = setTimeout(async () => {
                try {
                    const res = await fetch(`/api/employee-profiles?search=${encodeURIComponent(query)}`);
                    if (!res.ok) throw new Error('Search failed');
                    const profiles = await res.json();
                    if (!Array.isArray(profiles) || profiles.length === 0) {
                        searchResults.innerHTML = '<div style="padding: 10px; color: #64748b; font-size: 13px;">No employees found</div>';
                        searchResults.style.display = 'block';
                        return;
                    }
                    searchResults.innerHTML = profiles.map(p => `
                        <div class="employee-search-result" data-employee-id="${p.employee_id}" style="padding: 10px; cursor: pointer; border-bottom: 1px solid #f1f5f9; font-size: 14px;">
                            <div style="font-weight: 600; color: #1a1f2e;">${p.last_name || ''}, ${p.first_name || ''} ${p.middle_name || ''}</div>
                            <div style="font-size: 12px; color: #64748b;">${p.employee_id || ''}</div>
                        </div>
                    `).join('');
                    searchResults.style.display = 'block';

                    searchResults.querySelectorAll('.employee-search-result').forEach(item => {
                        item.addEventListener('click', () => {
                            const empId = item.getAttribute('data-employee-id');
                            selectEmployee(empId);
                        });
                    });
                } catch (err) {
                    console.error('Search error:', err);
                }
            }, 300);
        });
    }

    if (yearPicker && searchInput) {
        yearPicker.addEventListener('change', () => {
            if (selectedEmployeeId) {
                selectEmployee(selectedEmployeeId);
            }
        });
    }

// Load 13th Month Pay Transactions from database
    async function loadThirteenthMonthTransactions() {
        const tbody = document.getElementById('thirteenth-month-transactions-body');
        if (!tbody) return;
        
        tbody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 20px; color: #999;">Loading transactions...</td></tr>';
        
        try {
            const res = await fetch('/api/thirteenth-month-pay');
            if (!res.ok) throw new Error('Failed to load transactions');
            const records = await res.json();
            
            if (!records || records.length === 0) {
                tbody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 20px; color: #999;">No transactions found</td></tr>';
                return;
            }
            
            // Store records for client-side filtering/sorting
            window.thirteenthTransactionRecords = records;
            window.thirteenthTransactionCurrentPage = 1;
            window.thirteenthTransactionSortState = { col: null, dir: 1 };
            
            renderThirteenthTransactionPage();
            
        } catch (err) {
            console.error('Failed to load 13th month transactions:', err);
            tbody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 20px; color: #ef4444;">Error loading transactions</td></tr>';
        }
    }

    function renderThirteenthTransactionPage() {
        const tbody = document.getElementById('thirteenth-month-transactions-body');
        const pagination = document.getElementById('thirteenth-transaction-pagination');
        if (!tbody || !pagination) return;
        
        let records = window.thirteenthTransactionRecords || [];
        const searchInput = document.getElementById('thirteenth-transaction-search');
        const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
        
        // Apply search filter
        if (searchTerm) {
            records = records.filter(record => {
                return (record.id || '').toLowerCase().includes(searchTerm) ||
                       (record.batch_id || '').toLowerCase().includes(searchTerm) ||
                       (record.employee_id || '').toLowerCase().includes(searchTerm) ||
                       (record.last_name || '').toLowerCase().includes(searchTerm) ||
                       (record.first_name || '').toLowerCase().includes(searchTerm) ||
                       (record.year || '').toString().includes(searchTerm);
            });
        }
        
        // Apply sorting
        const sortState = window.thirteenthTransactionSortState;
        if (sortState.col) {
            records.sort((a, b) => {
                let va = a[sortState.col];
                let vb = b[sortState.col];
                
                if (sortState.col === 'thirteenth_month' || sortState.col === 'bonus' || sortState.col === 'total_amount' || sortState.col === 'months_worked' || sortState.col === 'year') {
                    va = Number(va) || 0;
                    vb = Number(vb) || 0;
                } else {
                    va = String(va || '').toLowerCase();
                    vb = String(vb || '').toLowerCase();
                }
                
                if (va < vb) return -1 * sortState.dir;
                if (va > vb) return 1 * sortState.dir;
                return 0;
            });
        }
        
        // Pagination
        const PER_PAGE = 10;
        const totalPages = Math.max(1, Math.ceil(records.length / PER_PAGE));
        let currentPage = window.thirteenthTransactionCurrentPage;
        
        if (currentPage > totalPages) {
            currentPage = totalPages;
            window.thirteenthTransactionCurrentPage = currentPage;
        }
        
        const start = (currentPage - 1) * PER_PAGE;
        const pageRecords = records.slice(start, start + PER_PAGE);
        
        if (pageRecords.length === 0) {
            tbody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 20px; color: #999;">No transactions found</td></tr>';
        } else {
            tbody.innerHTML = pageRecords.map(record => `
                <tr>
                    <td style="text-align: center;">${record.id || ''}</td>
                    <td style="text-align: center;">${record.batch_id || ''}</td>
                    <td style="text-align: center;">${record.employee_id || ''}</td>
                    <td style="text-align: center;">${record.last_name || ''}</td>
                    <td style="text-align: center;">${record.first_name || ''}</td>
                    <td style="text-align: center;">${record.year || ''}</td>
                    <td style="text-align: center;">${record.months_worked || ''}</td>
                    <td style="text-align: right; padding-right: 12px;">${fmtMoney(record.thirteenth_month)}</td>
                    <td style="text-align: right; padding-right: 12px;">${fmtMoney(record.bonus)}</td>
                    <td style="text-align: right; padding-right: 12px; font-weight: 600;">${fmtMoney(record.total_amount)}</td>
                    <td style="text-align: center;">
                        <span class="status-badge status-${(record.status || '').toLowerCase()}">${record.status || 'Draft'}</span>
                    </td>
                </tr>
            `).join('');
        }
        
        // Update sort arrows
        const txTable = document.getElementById('thirteenth-month-transactions-table');
        if (txTable && sortState.col) {
            const activeHeader = txTable.querySelector(`th.sortable[data-sort="${sortState.col}"]`);
            if (activeHeader) {
                const arrow = activeHeader.querySelector('.sort-arrow');
                if (arrow) arrow.textContent = sortState.dir === 1 ? '▲' : '▼';
            }
        }
        
        // Render pagination controls
        let html = '';
        html += `<button class="page-btn" id="thirteenth-first-btn" ${currentPage === 1 ? 'disabled' : ''}>&laquo;&laquo; First</button>`;
        html += `<button class="page-btn" id="thirteenth-prev-btn" ${currentPage === 1 || totalPages <= 1 ? 'disabled' : ''}>&laquo; Prev</button>`;
        
        let startPage = 1;
        let endPage = totalPages;
        if (totalPages > 7) {
            startPage = Math.max(1, currentPage - 3);
            endPage = Math.min(totalPages, startPage + 6);
            if (endPage - startPage < 6) {
                startPage = Math.max(1, endPage - 6);
            }
        }
        for (let i = startPage; i <= endPage; i++) {
            html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" id="thirteenth-page-${i}">${i}</button>`;
        }
        
        html += `<button class="page-btn" id="thirteenth-next-btn" ${currentPage >= totalPages || totalPages <= 1 ? 'disabled' : ''}>Next &raquo;</button>`;
        html += `<button class="page-btn" id="thirteenth-last-btn" ${currentPage >= totalPages || totalPages <= 1 ? 'disabled' : ''}>Last &raquo;&raquo;</button>`;
        
        pagination.innerHTML = html;
        
        // Add pagination click handlers
        document.getElementById('thirteenth-first-btn')?.addEventListener('click', () => {
            if (currentPage !== 1 && totalPages > 1) {
                window.thirteenthTransactionCurrentPage = 1;
                renderThirteenthTransactionPage();
            }
        });
        document.getElementById('thirteenth-prev-btn')?.addEventListener('click', () => {
            if (currentPage > 1 && totalPages > 1) {
                window.thirteenthTransactionCurrentPage--;
                renderThirteenthTransactionPage();
            }
        });
        document.getElementById('thirteenth-next-btn')?.addEventListener('click', () => {
            if (currentPage < totalPages && totalPages > 1) {
                window.thirteenthTransactionCurrentPage++;
                renderThirteenthTransactionPage();
            }
        });
        document.getElementById('thirteenth-last-btn')?.addEventListener('click', () => {
            if (currentPage !== totalPages && totalPages > 1) {
                window.thirteenthTransactionCurrentPage = totalPages;
                renderThirteenthTransactionPage();
            }
        });
        for (let i = startPage; i <= endPage; i++) {
            const btn = document.getElementById(`thirteenth-page-${i}`);
            if (btn) {
                btn.addEventListener('click', () => {
                    window.thirteenthTransactionCurrentPage = i;
                    renderThirteenthTransactionPage();
                });
            }
        }
    }

    // Load dashboard summary cards
    async function loadDashboardSummary() {
        const currentYear = new Date().getFullYear();
        const lastYear = currentYear - 1;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        try {
            const token = localStorage.getItem('goldenfield_auth_token');
            console.log('Loading dashboard summary for year:', currentYear, 'token:', token ? 'present' : 'MISSING');
            
            console.log('Fetching accumulated...');
            const accumulatedRes = await fetch(`/api/employee-profiles/13th-month/accumulated?year=${currentYear}`, {
                headers: { 'Authorization': `Bearer ${token}` },
                signal: controller.signal
            });
            console.log('Accumulated response:', accumulatedRes.status, accumulatedRes.ok);
            if (accumulatedRes.ok) {
                const data = await accumulatedRes.json();
                console.log('Accumulated data:', data);
                const el = document.getElementById('card-accumulated-13th');
                if (el) el.textContent = fmtMoney(data.totalAccumulated || 0);
            } else {
                console.error('Accumulated failed:', await accumulatedRes.text());
            }

            console.log('Fetching prorated...');
            const proratedRes = await fetch(`/api/thirteenth-month-pay/prorated-paid/${currentYear}`, {
                headers: { 'Authorization': `Bearer ${token}` },
                signal: controller.signal
            });
            console.log('Prorated response:', proratedRes.status, proratedRes.ok);
            if (proratedRes.ok) {
                const data = await proratedRes.json();
                console.log('Prorated data:', data);
                const el = document.getElementById('card-prorated-paid');
                if (el) el.textContent = fmtMoney(data.grand_total || 0);
            } else {
                console.error('Prorated failed:', await proratedRes.text());
            }

            console.log('Fetching last year...');
            const lastYearRes = await fetch(`/api/thirteenth-month-pay/last-year-payouts/${lastYear}`, {
                headers: { 'Authorization': `Bearer ${token}` },
                signal: controller.signal
            });
            console.log('Last year response:', lastYearRes.status, lastYearRes.ok);
            if (lastYearRes.ok) {
                const data = await lastYearRes.json();
                console.log('Last year data:', data);
                const el = document.getElementById('card-last-year-payouts');
                if (el) el.textContent = fmtMoney(data.grand_total || 0);
            } else {
                console.error('Last year failed:', await lastYearRes.text());
            }
        } catch (err) {
            console.error('Failed to load dashboard summary:', err.name, err.message);
        } finally {
            clearTimeout(timeoutId);
        }
    }

    // Load dashboard after rendering
    loadDashboardSummary();

    // Load 13th Month Pay Transactions from database
    loadThirteenthMonthTransactions();

    // Search filter
    const thirteenthTransactionSearchInput = document.getElementById('thirteenth-transaction-search');
    if (thirteenthTransactionSearchInput) {
        let searchDebounce;
        thirteenthTransactionSearchInput.addEventListener('input', (e) => {
            clearTimeout(searchDebounce);
            searchDebounce = setTimeout(() => {
                window.thirteenthTransactionCurrentPage = 1;
                renderThirteenthTransactionPage();
            }, 200);
        });
    }

    // Sortable headers
    document.querySelectorAll('#thirteenth-month-transactions-table th.sortable').forEach(th => {
        th.addEventListener('click', () => {
            const col = th.dataset.sort;
            if (!col) return;
            if (window.thirteenthTransactionSortState.col === col) {
                window.thirteenthTransactionSortState.dir *= -1;
            } else {
                window.thirteenthTransactionSortState.col = col;
                window.thirteenthTransactionSortState.dir = 1;
            }
            renderThirteenthTransactionPage();
        });
    });

};

function initializeModule(contentArea) {
    const currentTab = window.__currentTabId || 'human-resources';
    const render = ModuleComponents[currentTab] || ModuleComponents['human-resources'];
    if (typeof render !== 'function') {
        console.error('[MODULE RUNTIME ERROR]: render is not a function for tab:', currentTab);
        return;
    }
    const result = render(contentArea);
    if (result && typeof result.then === 'function') {
        result.catch(err => {
            console.error('[MODULE RUNTIME ERROR]:', err);
            if (contentArea) {
                contentArea.innerHTML = '<div class="placeholder-content"><h2>Module Error</h2><p>Failed to load module. See console.</p></div>';
            }
        });
    }
}

// End of module
// (no load guard)
