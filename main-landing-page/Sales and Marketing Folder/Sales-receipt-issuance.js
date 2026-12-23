if (typeof ModuleComponents === 'undefined') { window.ModuleComponents = {}; }

var receiptTransactionsData = [];
var receiptCurrentPage = 1;
var receiptRowsPerPage = 12;
var tempReceiptData = null;
var receiptSortColumn = 'si_number';
var receiptSortDirection = 'desc';
var receiptSearchQuery = '';
var receiptPaymentsData = [];
var receiptPaymentsSearchQuery = '';
var receiptPaymentsSortColumn = '';
var receiptPaymentsSortDirection = 1;

function formatDateForDisplay(dateStr) {
    if (!dateStr) return '';
    if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return dateStr;
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function buildReceiptHtml(receipt, items) {
    const fmt = (val) => 'P ' + parseFloat(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const itemsHtml = (items && Array.isArray(items)) ? items.map(item => `
        <tr>
            <td style="padding: 6px 0; text-align: center;">${item.qty || 0}</td>
            <td style="padding: 6px 0; text-align: center;">${item.product || ''}</td>
            <td style="padding: 6px 0; text-align: center;">${fmt(item.total / (item.qty || 1))}</td>
            <td style="padding: 6px 0; text-align: center;">${fmt(item.total)}</td>
        </tr>
    `).join('') : '';

    return `<!DOCTYPE html>
<html>
<head>
    <title>Receipt ${receipt.si_number}</title>
    <style>
        @page {
            size: portrait;
            margin: 1in;
        }
        body {
            font-family: Arial, sans-serif;
            background: white;
            margin: 0;
            padding: 24px;
            display: flex;
            justify-content: center;
        }
        .receipt-paper {
            background: white;
            width: 100%;
            max-width: 650px;
            padding: 40px 0 0 0;
        }
        .receipt-header {
            text-align: center;
            margin-bottom: 20px;
        }
        .receipt-header h1 {
            font-size: 18px;
            margin: 0 0 8px;
        }
        .receipt-meta {
            display: flex;
            justify-content: space-between;
            margin-bottom: 12px;
            font-size: 13px;
        }
        .receipt-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
        }
        .receipt-table th {
            text-align: center;
            padding: 6px 0;
            border-bottom: 1px solid #000;
            font-size: 12px;
            font-weight: bold;
        }
        .receipt-table td {
            padding: 6px 0;
            border-bottom: 1px solid #eee;
            font-size: 12px;
        }
        .receipt-total-section {
            border-top: 1px solid #000;
            padding-top: 10px;
            text-align: right;
            font-size: 14px;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="receipt-paper">
        <div class="receipt-header">
            <h1>Official Receipt</h1>
        </div>
        <div class="receipt-meta">
            <span>SI# ${receipt.si_number}</span>
            <span>Customer: ${receipt.customer}</span>
            <span>Date: ${formatDateForDisplay(receipt.date)}</span>
        </div>
        <table class="receipt-table">
            <thead>
                <tr>
                    <th style="text-align: center;">Qty</th>
                    <th style="text-align: center;">Products</th>
                    <th style="text-align: center;">Price</th>
                    <th style="text-align: center;">Amount</th>
                </tr>
            </thead>
            <tbody>
                ${itemsHtml}
            </tbody>
        </table>
        <div class="receipt-total-section">
            Grand Total: ${fmt(receipt.grand_total || 0)}
        </div>
    </div>
</body>
</html>`;
}

ModuleComponents['sales-receipt-issuance'] = (container) => {
        container.innerHTML = `
            <div class="header-actions">
                <h2>Receipt Issuance</h2>
            </div>
            <div class="action-buttons-row">
                <button id="issue-receipt-btn" class="btn-icon-circle" style="background-color: #F7F18B; color: #1a1f2e;">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    <span class="btn-label">Issue Receipt</span>
                </button>
                <button id="pay-receipts-btn" class="btn-icon-circle" style="background-color: #EAD355; color: #1a1f2e;">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></svg>
                    <span class="btn-label">Pay Receipts</span>
                </button>
                <button id="check-balance-btn" class="btn-icon-circle" style="background-color: #2E86DE; color: #fff;">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
                    <span class="btn-label">Check & Balance</span>
                </button>
                <button id="upload-db-btn" class="btn-icon-circle btn-upload-db" style="background-color: #D8A309; color: #fff;">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                    <span class="btn-label">Upload Receipts Database</span>
                </button>
            </div>
            <div class="tracking-cards-row sales-cards-row">
                <div class="card tracking-card">
                    <h3>Monthly Sales</h3>
                    <p class="card-sub-label">Accumulated Sales for the month</p>
                    <p class="card-value" id="monthly-sales-value">P 0.00</p>
                    <p class="card-value-row"><span class="trend-up">&#9650; 5%</span> <span class="vs-last-month">VS last month</span></p>
                </div>
                <div class="card tracking-card">
                    <h3>Total Receivables</h3>
                    <p class="card-sub-label">All Customer Outstanding Payments</p>
                    <p class="card-value" id="total-receivables-value">P 0.00</p>
                </div>
            </div>

            <!-- ROW 1: Customer Receivables and Weekly Schedule -->
            <div class="receivables-schedule-row">
                <div class="card shipping-box customer-receivables-box">
                    <h3>Customer Receivables</h3>
                    <div class="table-wrap">
                        <table class="data-table product-table">
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Receivables</th>
                                </tr>
                            </thead>
                            <tbody id="customer-receivables-body">
                                <tr><td colspan="2">Loading...</td></tr>
                            </tbody>
                        </table>
                    </div>
                    <div class="pagination">
                        <button class="page-btn">&laquo; Prev</button>
                        <button class="page-btn active">1</button>
                        <button class="page-btn">Next &raquo;</button>
                    </div>
                </div>
                <div class="card shipping-box weekly-schedule-box">
                    <h3>Weekly Customer Schedule</h3>
                    <div class="table-wrap">
                        <table class="data-table product-table weekly-schedule-table">
                            <thead>
                                <tr>
                                    <th>Sunday</th>
                                    <th>Monday</th>
                                    <th>Tuesday</th>
                                    <th>Wednesday</th>
                                    <th>Thursday</th>
                                    <th>Friday</th>
                                    <th>Saturday</th>
                                </tr>
                            </thead>
                            <tbody id="weekly-schedule-body">
                                <tr>
                                    <td><textarea class="schedule-cell" data-day="0" rows="15"></textarea></td>
                                    <td><textarea class="schedule-cell" data-day="1" rows="15"></textarea></td>
                                    <td><textarea class="schedule-cell" data-day="2" rows="15"></textarea></td>
                                    <td><textarea class="schedule-cell" data-day="3" rows="15"></textarea></td>
                                    <td><textarea class="schedule-cell" data-day="4" rows="15"></textarea></td>
                                    <td><textarea class="schedule-cell" data-day="5" rows="15"></textarea></td>
                                    <td><textarea class="schedule-cell" data-day="6" rows="15"></textarea></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- ROW 2: Receipt Transaction Box Only -->
            <div class="transactions-row">
                <div class="card shipping-box receipt-transaction-box">
                    <div class="box-header-row">
                        <h3>Receipt Transaction</h3>
                        <input type="text" id="receipt-search-input" placeholder="Search receipts..." style="padding: 6px 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px; width: 220px;">
                    </div>
                    <div class="table-wrap">
                        <table class="data-table product-table">
                            <thead>
                                <tr>
                                    <th class="sortable" data-sort="si_number">Invoice No.<span class="sort-arrow">&#8645;</span></th>
                                    <th class="sortable" data-sort="date">Date<span class="sort-arrow">&#8645;</span></th>
                                    <th>Customer</th>
                                    <th class="sortable" data-sort="grand_total">Amount<span class="sort-arrow">&#8645;</span></th>
                                    <th>Status</th>
                                    <th>Created By</th>
                                    <th>PDF</th>
                                    <th id="receipt-void-header">Action</th>
                                </tr>
                            </thead>
                            <tbody id="receipt-transactions-body">
                                <tr><td colspan="8">Loading...</td></tr>
                            </tbody>
                        </table>
                    </div>
                    <div class="pagination" id="receipt-pagination">
                        <button class="page-btn" id="receipt-prev-btn">&laquo; Prev</button>
                        <button class="page-btn active" id="receipt-page-1">1</button>
                        <button class="page-btn" id="receipt-next-btn">Next &raquo;</button>
                    </div>
                </div>
            </div>

            <!-- ROW 3: Receipt Payments -->
            <div class="transactions-row">
                <div class="card shipping-box receipt-payments-box" style="margin-top: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; width: 100%;">
                        <h3 style="margin: 0;">Receipt Payments</h3>
                        <input type="text" id="receipt-payments-search" placeholder="Search Customer, Recipient Account, ID..." style="margin-left: auto; padding: 8px 12px; border: 1px solid #D6D6D6; border-radius: 6px; font-size: 14px; width: 260px; box-sizing: border-box;">
                    </div>
                    <div class="table-wrap" style="max-height: 320px; overflow-y: auto;">
                        <table class="data-table product-table">
                            <thead>
                                <tr>
                                    <th class="sortable" data-sort="id" style="text-align:center;">ID <span class="sort-arrow">&#8645;</span></th>
                                    <th class="sortable" data-sort="payment_date" style="text-align:center;">Payment Date <span class="sort-arrow">&#8645;</span></th>
                                    <th style="text-align:center;">Customer</th>
                                    <th class="sortable" data-sort="amount" style="text-align:center;">Amount <span class="sort-arrow">&#8645;</span></th>
                                    <th style="text-align:center;">Recipient Account</th>
                                    <th style="text-align:center;">Reconcile</th>
                                    <th style="text-align:center;">Unapplied Amount</th>
                                    <th style="text-align:center;">Discrepancy Amount</th>
                                </tr>
                            </thead>
                            <tbody id="receipt-payments-body">
                                <tr><td colspan="8" style="text-align:center;">Loading...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- ROW 4: Receipt Payment Allocation -->
            <div class="transactions-row">
                <div class="card shipping-box receipt-payment-allocations-box" style="margin-top: 16px;">
                    <h3>Receipt Payment Allocation</h3>
                    <div class="table-wrap" style="max-height: 320px; overflow-y: auto;">
                        <table class="data-table product-table">
                            <thead>
                                <tr>
                                    <th>Payment ID</th>
                                    <th>Receipt SI Number</th>
                                    <th>Allocated Amount</th>
                                </tr>
                            </thead>
                            <tbody id="receipt-payment-allocations-body">
                                <tr><td colspan="3">Loading...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div id="receipt-modal" class="modal receipt-modal" style="display:none;">
                <div class="modal-content egg-products-modal">
                    <div class="modal-header-row">
                        <h3>Issue Receipt</h3>
                        <button class="modal-close-btn" id="close-receipt-modal">&times;</button>
                    </div>
                    <div class="receipt-form">
                        <div class="receipt-header-row">
                            <div class="receipt-field">
                                <label>SI #</label>
                                <input type="text" id="receipt-si-number" readonly>
                            </div>
                            <div class="receipt-field">
                                <label>Date</label>
                                <input type="date" id="receipt-date" readonly>
                            </div>
                            <div class="receipt-field">
                                <label>Customer</label>
                                <select id="receipt-customer" class="modal-select">
                                    <option value="">Select customer...</option>
                                </select>
                            </div>
                            <button type="button" id="add-case-btn" class="btn-primary receipt-add-case-btn">Add Case</button>
                        </div>
                        <div class="table-wrap">
                            <table class="data-table product-table">
                                <thead>
                                    <tr>
                                        <th>Qty</th>
                                        <th>Product</th>
                                        <th>Price per unit</th>
                                        <th>Egg Tray Used</th>
                                        <th>Total</th>
                                    </tr>
                                </thead>
                                <tbody id="receipt-items-body">
                                </tbody>
                            </table>
                        </div>
                        <div class="receipt-footer">
                            <label>Grand Total:</label>
                            <input type="text" id="receipt-grand-total" readonly>
                        </div>
                        <div class="modal-tab-actions">
                            <button class="btn-secondary" id="preview-receipt-btn">Preview Receipt</button>
                            <button class="btn-primary" id="final-save-receipt-btn">Final Save</button>
                        </div>
                    </div>
                </div>
                <div class="receipt-computation-box">
                    <h4>Computation</h4>
                    <div class="computation-item">
                        <span>Egg Tray Used:</span>
                        <span id="computation-tray-total">0</span>
                    </div>
                </div>
            </div>

            <div id="receipt-preview-modal" class="modal" style="display:none; background: rgba(0, 0, 0, 0.85);">
                <div style="background: white; border-radius: 8px; width: 100%; max-width: 700px; max-height: 90vh; overflow-y: auto; padding: 0;">
                    <div style="padding: 16px 20px; border-bottom: 1px solid #ddd; display: flex; justify-content: space-between; align-items: center;">
                        <h3 id="receipt-preview-title" style="margin: 0; font-size: 16px; font-weight: 600;">Receipt</h3>
                        <button class="modal-close-btn" id="close-preview-modal">&times;</button>
                    </div>
                    <div id="receipt-preview-content" style="padding: 24px;">
                    </div>
                    <div style="padding: 12px 20px; border-top: 1px solid #ddd; display: flex; justify-content: flex-end; gap: 10px;">
                        <button class="btn-secondary" id="print-receipt-btn">Print</button>
                        <button class="btn-danger" id="close-preview-modal-bottom">Cancel</button>
                    </div>
                </div>
            </div>

<div id="pay-modal" class="modal" style="display:none;">
                <div class="modal-content egg-products-modal" style="padding: 20px; box-sizing: border-box; overflow: auto; max-height: 90vh; width: 90%; max-width: 900px;">
                    <div class="modal-header-row">
                        <h3>Pay Receipt</h3>
                        <button class="modal-close-btn" id="close-pay-modal">&times;</button>
                    </div>
                    <div class="receipt-form">
                        <div id="pay-add-si-wrap" style="display:flex; flex-direction:column; gap:4px;">
                            <label id="pay-add-si-label" style="font-size:13px; font-weight:600; color:#1a1f2e;">Add another SI</label>
                            <div style="position:relative;">
                                <input type="text" id="pay-add-si-search" class="modal-select" placeholder="Search Pending/Partial SI # or Customer..." autocomplete="off">
                                <div id="pay-add-si-results" style="position:absolute; top:100%; left:0; right:0; background:#fff; border:1px solid #e2e8f0; border-radius:6px; max-height:220px; overflow-y:auto; z-index:20; display:none; box-shadow:0 4px 6px rgba(0,0,0,0.1);"></div>
                            </div>
                        </div>
                        <div id="pay-si-lines" style="display:flex; flex-direction:column; gap:12px;"></div>
                        <div class="receipt-footer">
                            <label>Total Amount:</label>
                            <input type="text" id="pay-total-amount" readonly value="0.00" style="padding: 6px 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px; background: #f5f5f5;">
                        </div>
                        <div id="pay-unapplied-note" style="display:none; font-size:13px; color:#1a1f2e; background:#e6f4ea; border:1px solid #28a745; border-radius:6px; padding:8px 10px;"></div>
                        <div class="table-wrap">
                            <table class="data-table product-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Amount</th>
                                        <th>Recipient</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody id="pay-items-body">
                                    <tr>
                                        <td><input type="date" class="pay-date"></td>
<td><input type="text" class="pay-amount" value=""></td>
<td><select class="pay-bank modal-select" style="min-width: 220px;"><option value="">-- Select Bank --</option></select></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <button class="btn-secondary" type="button" id="pay-add-row-btn" style="margin-top: 8px;">+</button>
                        <div class="receipt-footer">
                            <label>Grand Total:</label>
                            <input type="text" id="pay-grand-total" readonly value="0.00" style="padding: 6px 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px; background: #f5f5f5;">
                        </div>
                        <div class="receipt-footer">
                            <label>Payment Discrepancy:</label>
                            <input type="text" id="pay-discrepancy" readonly value="0.00" style="padding: 6px 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px; background: #f5f5f5; color: #000;">
                        </div>
                        <div class="modal-tab-actions">
                            <button class="btn-primary" id="save-pay-btn">Save</button>
                        </div>
                    </div>
                </div>
            </div>
            <div id="check-balance-modal" class="modal" style="display:none;">
                <div class="modal-content egg-products-modal" style="padding: 20px; box-sizing: border-box; overflow: auto; max-height: 90vh; width: 90%; max-width: 1000px;">
                    <div class="modal-header-row">
                        <h3>Check & Balance - Customer Receivables</h3>
                        <button class="modal-close-btn" id="close-check-balance-modal">&times;</button>
                    </div>
                        <div class="cb-form">
                            <div style="display:flex; gap:12px; margin-bottom:16px; flex-wrap:wrap; align-items:flex-end;">
                                <div class="modal-field" style="flex:1; min-width:200px;">
                                    <label>Customer</label>
                                    <select id="cb-customer-select" class="modal-select" style="width:100%;">
                                        <option value="">-- Select Customer --</option>
                                    </select>
                                </div>
                                <div class="modal-field" style="min-width:160px;">
                                    <label>Status Filter</label>
                                    <select id="cb-status-filter" class="modal-select">
                                        <option value="all">All</option>
                                        <option value="Pending">Pending</option>
                                        <option value="Partial">Partial</option>
                                        <option value="Paid">Paid</option>
                                    </select>
                                </div>
                            </div>
                        <div class="table-wrap" style="max-height:500px; overflow-y:auto;">
                            <table class="data-table product-table">
                                <thead>
                                    <tr>
                                        <th>SI Number</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th>Grand Total</th>
                                        <th>Paid</th>
                                        <th>Remaining</th>
                                        <th>Payments</th>
                                    </tr>
                                </thead>
                                <tbody id="cb-receipts-body">
                                    <tr><td colspan="7" style="text-align:center; color:#888;">Select a customer to load data</td></tr>
                                </tbody>
                            </table>
                        </div>
                        <div style="margin-top:16px; padding:12px; background:#f8f9fa; border-radius:6px;">
                            <div style="display:flex; gap:24px; flex-wrap:wrap;">
                                <div><strong>Total Receivables:</strong> <span id="cb-total-receivables">P 0.00</span></div>
                                <div><strong>Total Payments:</strong> <span id="cb-total-payments">P 0.00</span></div>
                                <div><strong>Unapplied Credit:</strong> <span id="cb-unapplied-credit">P 0.00</span></div>
                                <div><strong>Net Balance:</strong> <span id="cb-net-balance" style="color:#dc3545;">P 0.00</span></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div id="upload-modal" class="modal upload-modal" style="display:none;">
                <div class="modal-content upload-modal-content">
                    <div class="modal-header-row">
                        <h3>Admin only: Upload datas to database</h3>
                        <button class="modal-close-btn" id="close-upload-modal">&times;</button>
                    </div>
                    <div class="upload-modal-body">
                        <div class="upload-drop-zone" id="upload-drop-zone">
                            <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                <polyline points="17 8 12 3 7 8"></polyline>
                                <line x1="12" y1="3" x2="12" y2="15"></line>
                            </svg>
                            <p class="upload-text">Drag & Drop your file here</p>
                            <p class="upload-subtext">or click to browse</p>
                        </div>
                        <input type="file" id="upload-file-input" accept=".csv,.xlsx,.xls" style="display:none;">
                        <div id="upload-validation" style="display:none; padding: 10px; border-radius: 6px; font-size: 13px; line-height: 1.4; max-height: 200px; overflow-y: auto; white-space: pre-wrap;"></div>
                        <div class="upload-actions">
                            <button class="btn-secondary" id="download-template-btn">Download Template</button>
                            <button class="btn-secondary" id="save-to-db-btn">Save to Database</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    };

var API_BASE_RECEIPTS = '/api/receipt-issues';
var API_BASE_CUSTOMERS = '/api/customers';
var API_BASE_PRICE_CHANGES = "/api/price-changes";
var API_BASE_PRODUCTS = '/api/products';

function getReceiptAuthHeaders() {
    const token = localStorage.getItem('goldenfield_auth_token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
}

var payBankOptionsCache = null;
var payBankOptionsPromise = null;
var payUnappliedCache = { customer: '', rows: [], total: 0 };
var payUnappliedCreditAppliedPreview = 0;

function maskPayAccountNumber(accountNumber) {
    if (!accountNumber || String(accountNumber).length < 6) return accountNumber || '';
    const num = String(accountNumber);
    const first2 = num.slice(0, 2);
    const last3 = num.slice(-3);
    const stars = '*'.repeat(num.length - 5);
    return `${first2}${stars}${last3}`;
}

function buildPayBankSelectOptions(select) {
    if (!select) return;
    const currentValue = select.value;
    select.innerHTML = '<option value="">-- Select Bank --</option>';
    (payBankOptionsCache || []).forEach(item => {
        const option = document.createElement('option');
        option.value = item.value;
        option.textContent = item.text;
        if (item.disabled) option.disabled = true;
        if (item.loanAccountId) option.dataset.loanAccountId = item.loanAccountId;
        select.appendChild(option);
    });
    if (currentValue) select.value = currentValue;
}

function populatePayBankSelects() {
    document.querySelectorAll('.pay-bank').forEach(buildPayBankSelectOptions);
}

function getPaySweepPreview(payableTotal, paymentsTotal, creditTotal, creditAppliedSelected) {
    const empty = { sweptAmount: 0, sweptFromPayments: 0, sweptFromCredit: 0, receipts: [], totalSweptRemaining: 0 };
    const customer = getPayBatchCustomer();
    if (!customer || payableTotal <= 0) return empty;
    const selected = getPaySiNumbersInModal();
    const round2 = (n) => Math.round((parseFloat(n) || 0) * 100) / 100;
    let fundsNew = round2(Math.max(paymentsTotal - payableTotal, 0));
    let fundsCredit = round2(Math.max((creditTotal || 0) - (creditAppliedSelected || 0), 0));
    if (fundsNew <= 0 && fundsCredit <= 0) return empty;
    const candidates = (Array.isArray(receiptTransactionsData) ? receiptTransactionsData : [])
        .filter(r => isPayableSiReceipt(r)
            && String(r.customer || '').trim() === customer
            && !selected.has(String(r.si_number))
            && r.posted !== false && r.posted !== 'false'
            && getReceiptRemainingBalance(r) > 0)
        .sort((a, b) => {
            const byDate = new Date(a.date) - new Date(b.date);
            return byDate !== 0 ? byDate : String(a.si_number).localeCompare(String(b.si_number));
        });
    const result = { ...empty, receipts: [] };
    candidates.forEach(r => {
        let needed = round2(getReceiptRemainingBalance(r));
        result.totalSweptRemaining = round2(result.totalSweptRemaining + needed);
        const fromNew = round2(Math.min(fundsNew, needed));
        fundsNew = round2(fundsNew - fromNew);
        needed = round2(needed - fromNew);
        const fromCredit = round2(Math.min(fundsCredit, needed));
        fundsCredit = round2(fundsCredit - fromCredit);
        needed = round2(needed - fromCredit);
        const amount = round2(fromNew + fromCredit);
        if (amount > 0) {
            result.receipts.push({ si_number: r.si_number, amount, fromPayments: fromNew, fromCredit });
            result.sweptFromPayments = round2(result.sweptFromPayments + fromNew);
            result.sweptFromCredit = round2(result.sweptFromCredit + fromCredit);
            result.sweptAmount = round2(result.sweptAmount + amount);
        }
    });
    return result;
}

function updatePayTotals() {
    let total = 0;
    document.querySelectorAll('.pay-amount').forEach(inp => {
        total += parseFloat(String(inp.value || '').replace(/,/g, '')) || 0;
    });
    const gt = document.getElementById('pay-grand-total');
    if (gt) gt.value = total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    let addedSiTotal = 0;
    document.querySelectorAll('.pay-si-amount').forEach(inp => {
        addedSiTotal += parseFloat(String(inp.value || '').replace(/,/g, '')) || 0;
    });
    const payableTotal = addedSiTotal;
    const totalAmtEl = document.getElementById('pay-total-amount');
    if (totalAmtEl) totalAmtEl.value = payableTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const fmtPayAmount = (val) => parseFloat(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const creditTotal = payUnappliedCache.total || 0;
    const shortfall = Math.max(payableTotal - total, 0);
    const creditApplied = Math.round(Math.min(creditTotal, shortfall) * 100) / 100;
    payUnappliedCreditAppliedPreview = creditApplied;

    const sweepPreview = getPaySweepPreview(payableTotal, total, creditTotal, creditApplied);

    const noteEl = document.getElementById('pay-unapplied-note');
    if (noteEl) {
        const noteParts = [];
        if (payableTotal > 0 && creditTotal > 0) {
            if (creditApplied > 0) {
                let remainingToShow = creditApplied;
                const usedIds = [];
                (payUnappliedCache.rows || []).forEach(row => {
                    if (remainingToShow <= 0) return;
                    const take = Math.min(parseFloat(row.unapplied_amount) || 0, remainingToShow);
                    if (take > 0) {
                        usedIds.push(row.id);
                        remainingToShow = Math.round((remainingToShow - take) * 100) / 100;
                    }
                });
                noteParts.push(`Note: ${fmtPayAmount(creditApplied)} unapplied credit (Payment ID(s): ${usedIds.join(', ')}) will be automatically applied.`);
            } else if (sweepPreview.sweptFromCredit <= 0) {
                const allIds = (payUnappliedCache.rows || []).map(row => row.id).join(', ');
                noteParts.push(`Note: ${fmtPayAmount(creditTotal)} unapplied credit (Payment ID(s): ${allIds}) is available — not needed for this payment.`);
            }
        }
        if (sweepPreview.sweptAmount > 0) {
            const siList = sweepPreview.receipts.slice(0, 6).map(r => r.si_number).join(', ');
            const moreText = sweepPreview.receipts.length > 6 ? ` and ${sweepPreview.receipts.length - 6} more` : '';
            noteParts.push(`Note: ${fmtPayAmount(sweepPreview.sweptAmount)} excess will be automatically applied to oldest unpaid SI(s): ${siList}${moreText}.`);
        }
        if (noteParts.length > 0) {
            noteEl.textContent = noteParts.join(' ');
            noteEl.style.display = 'block';
        } else {
            noteEl.style.display = 'none';
        }
    }

    let discrepancy = Math.round((total + creditApplied + sweepPreview.sweptFromCredit - payableTotal - sweepPreview.sweptAmount) * 100) / 100;
    if (discrepancy === 0) discrepancy = 0;

    const discEl = document.getElementById('pay-discrepancy');
    if (discEl) {
        discEl.value = (discrepancy > 0 ? '+' : '') + discrepancy.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const isBalanced = discrepancy === 0;
        discEl.style.color = isBalanced ? '#28a745' : '#dc3545';
        discEl.style.borderColor = isBalanced ? '#28a745' : '#dc3545';
        discEl.style.background = isBalanced ? '#e6f4ea' : '#fde8e9';
        discEl.style.fontWeight = '700';
    }
    return discrepancy;
}

function syncPayLoanRowRestriction() {
    const rows = Array.from(document.querySelectorAll('#pay-items-body tr'));
    const addBtn = document.getElementById('pay-add-row-btn');
    const loanSelects = rows
        .map(r => r.querySelector('.pay-bank'))
        .filter(Boolean)
        .filter(s => String(s.value || '').startsWith('LOAN:'));
    if (loanSelects.length > 0 && rows.length > 1) {
        loanSelects.forEach(s => { s.value = ''; });
        alert('Loan account can only be used as the only payment row. Remove the extra payment rows first.');
    }
    const hasLoan = loanSelects.some(s => String(s.value || '').startsWith('LOAN:'));
    if (addBtn) {
        addBtn.disabled = hasLoan;
        addBtn.title = hasLoan ? 'Loan payment must be the only payment row' : '';
    }
}

function getPaySiNumbersInModal() {
    const siNumbers = new Set();
    document.querySelectorAll('.pay-si-sino').forEach(inp => {
        if (inp.value) siNumbers.add(String(inp.value));
    });
    return siNumbers;
}

function getPayBatchCustomer() {
    const el = document.querySelector('.pay-si-customer');
    return el ? String(el.value || '').trim() : '';
}

async function refreshPayUnapplied() {
    const customer = getPayBatchCustomer();
    const labelEl = document.getElementById('pay-add-si-label');
    if (labelEl) labelEl.textContent = customer ? `Add another SI (${customer})` : 'Add another SI';
    if (!customer) {
        payUnappliedCache = { customer: '', rows: [], total: 0 };
        updatePayTotals();
        return;
    }
    if (payUnappliedCache.customer === customer) {
        updatePayTotals();
        return;
    }
    try {
        const res = await fetch(`${API_BASE_RECEIPTS}/unapplied?customer=${encodeURIComponent(customer)}`, { headers: getReceiptAuthHeaders() });
        const data = await res.json().catch(() => []);
        if (getPayBatchCustomer() !== customer) return;
        const rows = Array.isArray(data) ? data : [];
        const total = Math.round(rows.reduce((sum, r) => sum + (parseFloat(r.unapplied_amount) || 0), 0) * 100) / 100;
        payUnappliedCache = { customer, rows, total };
    } catch (err) {
        console.error('Failed to load unapplied credit', err);
        if (getPayBatchCustomer() === customer) {
            payUnappliedCache = { customer, rows: [], total: 0 };
        }
    }
    updatePayTotals();
}

function isPayableSiReceipt(receipt) {
    if (!receipt || !receipt.si_number) return false;
    const status = String(receipt.status || '').trim().toLowerCase();
    return status === 'pending' || status === 'partial';
}

function getReceiptRemainingBalance(receipt) {
    if (!receipt) return 0;
    if (receipt.remaining_balance !== undefined && receipt.remaining_balance !== null) {
        return parseFloat(receipt.remaining_balance) || 0;
    }
    return Math.max((parseFloat(receipt.grand_total) || 0) - (parseFloat(receipt.already_paid) || 0), 0);
}

function hidePaySiSearchResults() {
    const box = document.getElementById('pay-add-si-results');
    if (box) box.style.display = 'none';
}

function renderPaySiSearchResults(query) {
    const box = document.getElementById('pay-add-si-results');
    if (!box) return;
    const q = String(query || '').trim().toLowerCase();
    const alreadyAdded = getPaySiNumbersInModal();
    const matches = (Array.isArray(receiptTransactionsData) ? receiptTransactionsData : [])
        .filter(r => isPayableSiReceipt(r) && !alreadyAdded.has(String(r.si_number)))
        .filter(r => {
            const batchCustomer = getPayBatchCustomer();
            return !batchCustomer || String(r.customer || '').trim() === batchCustomer;
        })
        .filter(r => !q
            || String(r.si_number || '').toLowerCase().includes(q)
            || String(r.customer || '').toLowerCase().includes(q)
            || String(formatDateForDisplay(r.date) || '').toLowerCase().includes(q))
        .slice(0, 30);

    box.innerHTML = '';
    if (matches.length === 0) {
        const empty = document.createElement('div');
        empty.textContent = 'No matching Pending/Partial SI found';
        empty.style.cssText = 'padding:10px; font-size:13px; color:#999;';
        box.appendChild(empty);
        box.style.display = 'block';
        return;
    }
    matches.forEach(receipt => {
        const item = document.createElement('div');
        item.dataset.siNumber = receipt.si_number;
        item.textContent = `${receipt.si_number} | ${formatDateForDisplay(receipt.date)} | ${receipt.customer || ''} | ${getReceiptRemainingBalance(receipt).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        item.style.cssText = 'padding:8px 10px; font-size:13px; color:#1a1f2e; cursor:pointer; border-bottom:1px solid #f0f0f0;';
        item.addEventListener('mouseenter', () => { item.style.background = '#f5f5f5'; });
        item.addEventListener('mouseleave', () => { item.style.background = ''; });
        box.appendChild(item);
    });
    box.style.display = 'block';
}

function addPaySiLine(receipt) {
    if (!receipt || !receipt.si_number) return false;
    if (getPaySiNumbersInModal().has(String(receipt.si_number))) return false;
    const batchCustomer = getPayBatchCustomer();
    if (batchCustomer && String(receipt.customer || '').trim() !== batchCustomer) return false;
    const container = document.getElementById('pay-si-lines');
    if (!container) return false;

    const line = document.createElement('div');
    line.className = 'pay-si-line receipt-header-row';

    const fields = [
        ['SI #', 'pay-si-sino', receipt.si_number],
        ['Date', 'pay-si-date', formatDateForDisplay(receipt.date)],
        ['Customer', 'pay-si-customer', receipt.customer || ''],
        ['Amount', 'pay-si-amount', getReceiptRemainingBalance(receipt).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })]
    ];
    fields.forEach(([labelText, className, value]) => {
        const field = document.createElement('div');
        field.className = 'receipt-field';
        const label = document.createElement('label');
        label.textContent = labelText;
        const input = document.createElement('input');
        input.type = 'text';
        input.className = className;
        input.value = value;
        input.readOnly = true;
        input.style.cssText = 'padding: 6px 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px; background: #f5f5f5;';
        field.appendChild(label);
        field.appendChild(input);
        line.appendChild(field);
    });

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'pay-si-remove btn-secondary';
    removeBtn.textContent = '×';
    removeBtn.title = 'Remove SI';
    removeBtn.style.cssText = 'align-self:flex-end; height:36px; padding:0 10px;';
    line.appendChild(removeBtn);

    container.appendChild(line);
    updatePayTotals();
    refreshPayUnapplied();
    return true;
}

function addPaySiLineByNumber(siNumber) {
    const receipt = (Array.isArray(receiptTransactionsData) ? receiptTransactionsData : [])
        .find(r => String(r.si_number) === String(siNumber));
    if (addPaySiLine(receipt)) {
        const search = document.getElementById('pay-add-si-search');
        if (search) search.value = '';
        hidePaySiSearchResults();
        if (search) search.focus();
    }
}

function resetPaySiLines() {
    const container = document.getElementById('pay-si-lines');
    if (container) container.innerHTML = '';
    const search = document.getElementById('pay-add-si-search');
    if (search) search.value = '';
    payUnappliedCache = { customer: '', rows: [], total: 0 };
    const labelEl = document.getElementById('pay-add-si-label');
    if (labelEl) labelEl.textContent = 'Add another SI';
    hidePaySiSearchResults();
}

async function openPayModalEmpty() {
    const modal = document.getElementById('pay-modal');
    if (!modal) return;
    const payBody = document.getElementById('pay-items-body');
    if (payBody) {
        payBody.innerHTML = '<tr><td><input type="date" class="pay-date"></td><td><input type="text" class="pay-amount" value=""></td><td><select class="pay-bank modal-select" style="min-width: 220px;"><option value="">-- Select Bank --</option></select></td></tr>';
    }
    resetPaySiLines();
    await loadPayBankAccounts();
    updatePayTotals();
    syncPayLoanRowRestriction();
    modal.style.display = 'flex';
}

async function openCheckBalanceModal() {
    const modal = document.getElementById('check-balance-modal');
    if (!modal) return;
    resetCheckBalanceModal();
    modal.style.display = 'flex';
    await loadCheckBalanceCustomers();
}

function resetCheckBalanceModal() {
    const select = document.getElementById('cb-customer-select');
    if (select) select.value = '';
    const status = document.getElementById('cb-status-filter');
    if (status) status.value = 'all';
    const tbody = document.getElementById('cb-receipts-body');
    if (tbody) tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#888;">Select a customer to load data</td></tr>';
    ['cb-total-receivables','cb-total-payments','cb-unapplied-credit','cb-net-balance'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = 'P 0.00';
    });
    document.getElementById('cb-net-balance').style.color = '#dc3545';
    checkBalanceCustomer = '';
    checkBalanceData = [];
}

async function loadCheckBalanceCustomers() {
    try {
        const res = await fetch(`${API_BASE_RECEIPTS}/customers`, { headers: getReceiptAuthHeaders() });
        if (res.ok) {
            checkBalanceCustomersCache = await res.json();
            populateCheckBalanceCustomerSelect();
        }
    } catch (err) {
        console.error('Failed to load customers for check balance', err);
    }
}

function populateCheckBalanceCustomerSelect() {
    const select = document.getElementById('cb-customer-select');
    if (!select) return;
    const currentValue = select.value;
    select.innerHTML = '<option value="">-- Select Customer --</option>';
    checkBalanceCustomersCache.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        select.appendChild(opt);
    });
    if (currentValue && checkBalanceCustomersCache.includes(currentValue)) {
        select.value = currentValue;
    }
}

var checkBalanceCustomersCache = [];
var checkBalanceCustomer = '';
var checkBalanceData = [];

function setupCheckBalanceModalEvents() {
    const select = document.getElementById('cb-customer-select');
    if (select) {
        select.addEventListener('change', (e) => {
            const customer = e.target.value;
            if (customer) {
                loadCheckBalanceData(customer);
            } else {
                resetCheckBalanceModal();
            }
        });
    }
    const statusFilter = document.getElementById('cb-status-filter');
    if (statusFilter) {
        statusFilter.addEventListener('change', () => {
            if (checkBalanceCustomer) loadCheckBalanceData(checkBalanceCustomer);
        });
    }
    const closeBtn = document.getElementById('close-check-balance-modal');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            const modal = document.getElementById('check-balance-modal');
            if (modal) modal.style.display = 'none';
        });
    }
    const modal = document.getElementById('check-balance-modal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.style.display = 'none';
        });
    }
}

async function loadCheckBalanceData(customer) {
    checkBalanceCustomer = customer;
    const statusFilter = document.getElementById('cb-status-filter');
    const status = statusFilter ? statusFilter.value : 'all';
    const tbody = document.getElementById('cb-receipts-body');
    if (tbody) tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#888;">Loading...</td></tr>';
    try {
        const res = await fetch(`${API_BASE_RECEIPTS}/check-balance?customer=${encodeURIComponent(customer)}&status=${status}`, { headers: getReceiptAuthHeaders() });
        if (!res.ok) throw new Error('Failed to load check balance data');
        const data = await res.json();
        checkBalanceData = data.receipts || [];
        renderCheckBalanceTable();
        updateCheckBalanceSummary(data.summary);
    } catch (err) {
        console.error('Failed to load check balance', err);
        if (tbody) tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#e74c3c;">Failed to load data</td></tr>';
    }
}

function renderCheckBalanceTable() {
    const tbody = document.getElementById('cb-receipts-body');
    if (!tbody) return;
    const fmt = (n) => 'P ' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const statusFilter = document.getElementById('cb-status-filter');
    const status = statusFilter ? statusFilter.value : 'all';
    let filtered = checkBalanceData;
    if (status !== 'all') {
        filtered = checkBalanceData.filter(r => r.status === status);
    }
    if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#888;">No receipts found</td></tr>';
        return;
    }
    tbody.innerHTML = filtered.map(r => `
        <tr>
            <td>${r.si_number || '-'}</td>
            <td>${r.date ? new Date(r.date).toLocaleDateString() : '-'}</td>
            <td><span style="padding:2px 8px; border-radius:4px; font-size:12px; background:${r.status==='Paid'?'#d4edda':r.status==='Partial'?'#fff3cd':'#f8d7da'}; color:${r.status==='Paid'?'#155724':r.status==='Partial'?'#856404':'#721c24'};">${r.status}</span></td>
            <td>${fmt(r.grand_total)}</td>
            <td>${fmt(r.paid)}</td>
            <td>${fmt(r.remaining)}</td>
            <td>${fmt(r.payments)}</td>
        </tr>
    `).join('');
}

function updateCheckBalanceSummary(summary) {
    const fmt = (n) => 'P ' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const totalRec = document.getElementById('cb-total-receivables');
    const totalPay = document.getElementById('cb-total-payments');
    const unappCredit = document.getElementById('cb-unapplied-credit');
    const netBal = document.getElementById('cb-net-balance');
    if (totalRec) totalRec.textContent = fmt(summary.total_receivables);
    if (totalPay) totalPay.textContent = fmt(summary.total_payments);
    if (unappCredit) unappCredit.textContent = fmt(summary.unapplied_credit);
    if (netBal) {
        netBal.textContent = fmt(summary.net_balance);
        netBal.style.color = summary.net_balance <= 0 ? '#28a745' : '#dc3545';
    }
}

async function loadPayBankAccounts() {
    if (payBankOptionsCache) {
        populatePayBankSelects();
        return payBankOptionsCache;
    }
    if (payBankOptionsPromise) {
        await payBankOptionsPromise;
        populatePayBankSelects();
        return payBankOptionsCache;
    }
    payBankOptionsPromise = (async () => {
        const options = [];
        try {
            const bankRes = await fetch('/api/bank-accounts', { headers: getReceiptAuthHeaders() });
            if (bankRes.ok) {
                const banks = await bankRes.json();
                const activeBanks = (Array.isArray(banks) ? banks : []).filter(b => b.status === 'Active');
                activeBanks.forEach(bank => {
                    const masked = maskPayAccountNumber(bank.bank_account_number);
                    options.push({
                        value: bank.bank_code || bank.bank,
                        text: `${bank.bank_code || bank.bank} (${masked})`
                    });
                });
            }
        } catch (err) {
            console.error('Failed to load banks', err);
        }
        try {
            const loanRes = await fetch('/api/loan-accounts', { headers: getReceiptAuthHeaders() });
            if (loanRes.ok) {
                const loanAccounts = await loanRes.json();
                const activeLoanAccounts = (Array.isArray(loanAccounts) ? loanAccounts : []).filter(a => a.status === 'Active');
                if (activeLoanAccounts.length > 0) {
                    options.push({ value: '', text: '--- Active Loan Accounts ---', disabled: true });
                    activeLoanAccounts.forEach(account => {
                        options.push({
                            value: 'LOAN:' + account.loan_account_id,
                            text: account.company_individual || account.loan_account_id,
                            loanAccountId: account.loan_account_id
                        });
                    });
                }
            }
        } catch (err) {
            console.error('Failed to load loan accounts', err);
        }
        payBankOptionsCache = options;
        return options;
    })();
    try {
        await payBankOptionsPromise;
    } finally {
        payBankOptionsPromise = null;
    }
    populatePayBankSelects();
    return payBankOptionsCache;
}

function generateReceiptItems() {
    const tbody = document.getElementById('receipt-items-body');
    if (!tbody) return;
    tbody.innerHTML = '';
    for (let i = 0; i < 10; i++) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="number" class="receipt-qty" value="" min="0" step="0.01" style="width: 120px;"></td>
            <td>
                <select class="receipt-product modal-select">
                    <option value="">Select product...</option>
                </select>
            </td>
            <td><input type="text" class="receipt-price" value="0" min="0" step="0.01" style="width: 100px;" readonly></td>
            <td><input type="text" class="receipt-tray" value="0" min="0" step="0.01" readonly style="width: 100px;"></td>
            <td><input type="text" class="receipt-total" value="0" min="0" step="0.01" readonly style="width: 100px;"></td>
        `;
        tbody.appendChild(row);
    }
    updateComputationBox();
}

async function loadCustomersForReceipt() {
    try {
        const res = await fetch(`${API_BASE_CUSTOMERS}`, { headers: getReceiptAuthHeaders() });
        const customers = await res.json();
        const select = document.getElementById('receipt-customer');
        if (!select) return;
        customers.forEach(c => {
            const option = document.createElement('option');
            option.value = c.customer_id;
            option.textContent = c.company || c.customer_name || c.customer_id;
            select.appendChild(option);
        });
    } catch (err) {
        console.error('Failed to load customers for receipt', err);
    }
}

async function loadProductsForReceipt() {
    try {
        const res = await fetch(`${API_BASE_PRODUCTS}`, { headers: getReceiptAuthHeaders() });
        const products = await res.json();
        const selects = document.querySelectorAll('.receipt-product');
        selects.forEach(select => {
            select.innerHTML = '<option value="">Select product...</option>';
            products.forEach(p => {
                const option = document.createElement('option');
                option.value = p.product_id;
                option.textContent = p.product;
                option.dataset.price = p.egg_tray_used || 0;
                option.dataset.tray = p.egg_tray_used || 0;
                select.appendChild(option);
            });
        });
    } catch (err) {
        console.error('Failed to load products for receipt', err);
    }
}

async function refreshCustomerLifetimeValue() {
    try {
        const res = await fetch(`${API_BASE_CUSTOMERS}/top-by-receipts`, { headers: getReceiptAuthHeaders() });
        if (!res.ok) return;
        const data = await res.json();
        
        const tbody = document.getElementById('top-customers-body');
        if (!tbody) return;
        
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="2" style="text-align:center;">No data available</td></tr>';
            return;
        }
        
        tbody.innerHTML = data.map(c => `
            <tr>
                <td>${c.company}</td>
                <td>₱${parseFloat(c.gross_receipts).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Failed to refresh customer lifetime value', err);
    }
}



async function addCaseProducts() {
    const tbody = document.getElementById('receipt-items-body');
    const customerSelect = document.getElementById('receipt-customer');
    const customerName = customerSelect ? customerSelect.options[customerSelect.selectedIndex].textContent.trim() : '';
    
    if (!customerName) {
        alert('Please select a customer first');
        return;
    }
    
    const firstSelect = document.querySelector('.receipt-product');
    const caseProducts = [];
    if (firstSelect) {
        Array.from(firstSelect.options).forEach(opt => {
            if (opt.value && opt.textContent.toLowerCase().includes('case')) {
                caseProducts.push({
                    value: opt.value,
                    text: opt.textContent,
                    tray: opt.dataset.tray || 0,
                    price: opt.dataset.price || 0
                });
            }
        });
    }
    
    if (caseProducts.length === 0) {
        alert('No case products found');
        return;
    }
    
    const rows = tbody.querySelectorAll('tr');
    const existingProducts = new Set();
    
    for (let i = 0; i < rows.length; i++) {
        const productSelect = rows[i].querySelector('.receipt-product');
        if (productSelect && productSelect.value) {
            existingProducts.add(productSelect.value);
        }
    }
    
    const caseOrder = ['J - Case', 'XL - Case', 'L - Case', 'M - Case', 'S - Case', 'XS - Case', 'PW - Case', 'NW - Case'];
    const newCaseProducts = caseProducts.filter(cp => !existingProducts.has(cp.value));
    newCaseProducts.sort((a, b) => {
        const idxA = caseOrder.indexOf(a.text);
        const idxB = caseOrder.indexOf(b.text);
        return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
    });
    
    if (newCaseProducts.length === 0) {
        alert('All case products are already added');
        return;
    }
    
    let emptyRowIndex = -1;
    
    for (let i = 0; i < rows.length; i++) {
        const productSelect = rows[i].querySelector('.receipt-product');
        if (productSelect && !productSelect.value) {
            emptyRowIndex = i;
            break;
        }
    }
    
    if (emptyRowIndex === -1) {
        for (let i = 0; i < newCaseProducts.length; i++) {
            const row = document.createElement('tr');
            row.innerHTML = '<td><input type="number" class="receipt-qty" value="" min="0" step="0.01" style="width: 120px;"></td><td><select class="receipt-product modal-select"><option value="">Select product...</option></select></td><td><input type="text" class="receipt-price" value="0.00" readonly style="width: 100px;"></td><td><input type="text" class="receipt-tray" value="0" readonly style="width: 100px;"></td><td><input type="text" class="receipt-total" value="0.00" readonly style="width: 100px;"></td>';
            tbody.appendChild(row);
            
            const newSelect = row.querySelector('.receipt-product');
            const existingSelect = document.querySelector('.receipt-product');
            if (existingSelect && newSelect) {
                newSelect.innerHTML = existingSelect.innerHTML;
            }
        }
    }
    
    const allRows = tbody.querySelectorAll('tr');
    let rowIndex = emptyRowIndex === -1 ? allRows.length - newCaseProducts.length : emptyRowIndex;
    
    for (let i = 0; i < newCaseProducts.length; i++) {
        const row = allRows[rowIndex + i];
        if (!row) continue;
        
        const productSelect = row.querySelector('.receipt-product');
        const priceInput = row.querySelector('.receipt-price');
        const trayInput = row.querySelector('.receipt-tray');
        const totalInput = row.querySelector('.receipt-total');
        
        productSelect.value = newCaseProducts[i].value;
        trayInput.value = newCaseProducts[i].tray;
        trayInput.dataset.originalTray = newCaseProducts[i].tray;
        
        try {
            const res = await fetch(API_BASE_PRICE_CHANGES + '/today?customer=' + encodeURIComponent(customerName) + '&products=' + encodeURIComponent(newCaseProducts[i].text), { headers: getReceiptAuthHeaders() });
            const data = await res.json();
            
            if (data.length > 0 && data[0].price) {
                priceInput.value = parseFloat(data[0].price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            } else {
                priceInput.value = '0.00';
            }
        } catch (err) {
            console.error('Failed to fetch price for', newCaseProducts[i].text, err);
            priceInput.value = '0.00';
        }
        
        calculateRowTotal(row);
    }
    updateComputationBox();
}

function calculateRowTotal(row) {
    const qtyInput = row ? row.querySelector('.receipt-qty') : null;
    const priceInput = row ? row.querySelector('.receipt-price') : null;
    const trayInput = row ? row.querySelector('.receipt-tray') : null;
    const totalInput = row ? row.querySelector('.receipt-total') : null;
    const qty = qtyInput ? (parseFloat(qtyInput.value) || 0) : 0;
    const price = priceInput ? (parseFloat(String(priceInput.value).replace(/,/g, '')) || 0) : 0;
    const tray = trayInput ? (parseFloat(trayInput.dataset.originalTray || trayInput.value) || 0) : 0;
    const productSelect = row ? row.querySelector('.receipt-product') : null;
    const productName = productSelect && productSelect.selectedIndex > 0 ? productSelect.options[productSelect.selectedIndex].textContent.trim() : '';
    const isCashReimbursement = productName === 'Cash Reimbursement';
    const trayTotal = qty * tray;
    const priceTotal = isCashReimbursement ? -qty : (qty * price);
    if (trayInput) trayInput.value = trayTotal.toFixed(0);
    if (totalInput) totalInput.value = priceTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    calculateGrandTotal();
    updateComputationBox();
}

function calculateGrandTotal() {
    const totals = document.querySelectorAll('.receipt-total');
    let grandTotal = 0;
    totals.forEach(input => {
        grandTotal += parseFloat(input.value.replace(/,/g, '')) || 0;
    });
    const grandTotalInput = document.getElementById('receipt-grand-total');
    if (grandTotalInput) {
        grandTotalInput.value = grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
}

function updateComputationBox() {
    const rows = document.querySelectorAll('#receipt-items-body tr');
    let eggTrayUsed = 0;
    
    rows.forEach(row => {
        const productSelect = row.querySelector('.receipt-product');
        const trayInput = row.querySelector('.receipt-tray');
        
        if (!productSelect || !trayInput) return;
        
        const productName = productSelect.options[productSelect.selectedIndex]?.textContent.trim() || '';
        const isTrayProduct = productName.includes('Tray (New)') || productName.includes('Tray (Old)');
        
        if (!isTrayProduct) {
            eggTrayUsed += parseFloat(trayInput.value) || 0;
        }
    });
    
    const trayTotalEl = document.getElementById('computation-tray-total');
    if (trayTotalEl) {
        trayTotalEl.textContent = eggTrayUsed.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
}

async function generateNextSINumber() {
    const siInput = document.getElementById('receipt-si-number');
    if (!siInput) return;
    try {
        const res = await fetch(`${API_BASE_RECEIPTS}/next-si`, { headers: getReceiptAuthHeaders() });
        const data = await res.json();
        siInput.value = data.si_number || 'SI# 000001';
    } catch (err) {
        console.error('Failed to get next SI number', err);
        siInput.value = 'SI# 000001';
    }
}

function setTodayDate() {
    const dateInput = document.getElementById('receipt-date');
    if (!dateInput) return;
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    dateInput.value = `${year}-${month}-${day}`;
}

function resetReceiptModal() {
    const siInput = document.getElementById('receipt-si-number');
    if (siInput) siInput.value = '';
    const dateInput = document.getElementById('receipt-date');
    if (dateInput) dateInput.value = '';
    const customerSelect = document.getElementById('receipt-customer');
    if (customerSelect) customerSelect.selectedIndex = 0;
    const grandTotalInput = document.getElementById('receipt-grand-total');
    if (grandTotalInput) grandTotalInput.value = '0.00';
    const itemsBody = document.getElementById('receipt-items-body');
    if (itemsBody) itemsBody.innerHTML = '';
    tempReceiptData = null;
}

function initializeReceiptModal() {
    const modal = document.getElementById('receipt-modal');
    const openBtn = document.getElementById('issue-receipt-btn');
    const closeBtn = document.getElementById('close-receipt-modal');

    if (!modal || !openBtn) return;

    openBtn.addEventListener('click', async () => {
        resetReceiptModal();
        modal.style.display = 'flex';
        await generateNextSINumber();
        setTodayDate();
        generateReceiptItems();
        await loadCustomersForReceipt();
        await loadProductsForReceipt();
        document.getElementById('receipt-grand-total').value = '0.00';
    });

    document.getElementById('add-case-btn').addEventListener('click', async () => {
        await addCaseProducts();
    });
    closeBtn.addEventListener('click', () => {
        resetReceiptModal();
        modal.style.display = 'none';
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            resetReceiptModal();
            modal.style.display = 'none';
        }
    });

    document.getElementById('receipt-items-body').addEventListener('input', (e) => {
        const row = e.target.closest('tr');
        if (row && (e.target.classList.contains('receipt-qty') || e.target.classList.contains('receipt-price') || e.target.classList.contains('receipt-tray'))) {
            calculateRowTotal(row);
            updateComputationBox();
        }
    });

    document.getElementById('receipt-items-body').addEventListener('change', async (e) => {
        if (e.target.classList.contains('receipt-product')) {
            const row = e.target.closest('tr');
            const priceInput = row.querySelector('.receipt-price');
            const trayInput = row.querySelector('.receipt-tray');
            const customerSelect = document.getElementById('receipt-customer');
            const selectedOption = e.target.options[e.target.selectedIndex];
            const productName = selectedOption ? selectedOption.textContent.trim() : '';
            
            if (selectedOption && selectedOption.dataset.tray !== undefined) {
                trayInput.value = selectedOption.dataset.tray;
                trayInput.dataset.originalTray = selectedOption.dataset.tray;
            } else {
                trayInput.value = 0;
                trayInput.dataset.originalTray = 0;
            }
            
            if (!customerSelect.value || !productName) {
                priceInput.value = '0.00';
                calculateRowTotal(row);
                updateComputationBox();
                return;
            }
            
            const customerName = customerSelect.options[customerSelect.selectedIndex].textContent.trim();
            
            try {
                const res = await fetch(API_BASE_PRICE_CHANGES + '/today?customer=' + encodeURIComponent(customerName) + '&products=' + encodeURIComponent(productName), { headers: getReceiptAuthHeaders() });
                const data = await res.json();
                
                if (data.length > 0 && data[0].price) {
                    priceInput.value = parseFloat(data[0].price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                } else {
                    priceInput.value = '0.00';
                }
            } catch (err) {
                console.error('Failed to fetch price', err);
                priceInput.value = '0.00';
            }
            
            calculateRowTotal(row);
            updateComputationBox();
        }
    });

    document.getElementById('preview-receipt-btn').addEventListener('click', async () => {
        const siNumber = document.getElementById('receipt-si-number').value;
        const date = document.getElementById('receipt-date').value;
        const customerId = document.getElementById('receipt-customer').value;
        const customerName = customerId ? document.getElementById('receipt-customer').options[document.getElementById('receipt-customer').selectedIndex].textContent.trim() : '';
        const rows = document.querySelectorAll('#receipt-items-body tr');
        const items = [];
        
        rows.forEach(row => {
            const productSelect = row.querySelector('.receipt-product');
            const qty = parseFloat(row.querySelector('.receipt-qty').value) || 0;
            const total = parseFloat(row.querySelector('.receipt-total').value.replace(/,/g, '')) || 0;
            const productName = productSelect && productSelect.selectedIndex > 0 ? productSelect.options[productSelect.selectedIndex].textContent.trim() : '';
            
            if (productName && qty > 0) {
                items.push({
                    si_number: siNumber,
                    date: date,
                    customer: customerName,
                    qty: qty,
                    product: productName,
                    total: total
                });
            }
        });

        if (!customerId) return alert('Please select a customer');
        if (items.length === 0) return alert('Please add at least one item');

        tempReceiptData = { si_number: siNumber, date, customer: customerName, receipts: items };

        const receipt = {
            si_number: siNumber,
            date: date,
            customer: customerName,
            grand_total: items.reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0)
        };

        const html = buildReceiptHtml(receipt, items);
        const htmlWithClose = html.replace('</body>', `<script>window.addEventListener("afterprint", function(){ window.close(); });<\/script></body>`);
        const previewWindow = window.open('', '_blank');
        if (!previewWindow) {
            alert('Popup blocked. Please allow popups for this site.');
            return;
        }
        previewWindow.document.write(htmlWithClose);
        previewWindow.document.close();
        previewWindow.focus();
        previewWindow.print();
        previewWindow.addEventListener('afterprint', function() {
            previewWindow.close();
        });
    });

    document.getElementById('final-save-receipt-btn').addEventListener('click', async () => {
        if (!tempReceiptData) return;
        const saveBtn = document.getElementById('final-save-receipt-btn');
        const originalText = saveBtn ? saveBtn.textContent : '';
        const si_number = tempReceiptData.si_number;
        const receipts = tempReceiptData.receipts;
        if (saveBtn) {
            saveBtn.disabled = true;
            saveBtn.textContent = 'Saving...';
        }
        try {
            const res = await fetch(`${API_BASE_RECEIPTS}/batch`, {
                method: 'POST',
                headers: { ...getReceiptAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify({ receipts })
            });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || `Server error: ${res.status}`);
            }
            alert('Receipt issued successfully: ' + si_number);
            resetReceiptModal();
            if (saveBtn) {
                saveBtn.disabled = false;
                saveBtn.textContent = originalText;
            }
            document.getElementById('receipt-modal').style.display = 'none';
            loadReceiptTransactions();
            loadCustomerReceivables();
            loadTotalReceivables();
            loadMonthlySales();
            loadWeeklySchedule();
            refreshCustomerLifetimeValue();
        } catch (err) {
            console.error('Failed to save receipt', err);
            alert('Error saving receipt: ' + err.message);
            if (saveBtn) {
                saveBtn.disabled = false;
                saveBtn.textContent = originalText;
            }
        }
    });

    }

    async function loadWeeklySchedule() {
        const cells = document.querySelectorAll('.schedule-cell');
        if (!cells.length) return;
        try {
            const res = await fetch(`${API_BASE_RECEIPTS}/weekly-schedule`, { headers: getReceiptAuthHeaders() });
            const data = await res.json();
            if (!Array.isArray(data)) {
                console.error('Weekly schedule data is not an array', data);
                return;
            }
            cells.forEach(cell => {
                const day = parseInt(cell.dataset.day);
                const row = data.find(r => r.day_of_week === day);
                if (row) {
                    cell.value = row.content || '';
                }
            });
        } catch (err) {
            console.error('Failed to load weekly schedule', err);
        }
    }

    async function saveWeeklyScheduleCell(dayOfWeek, content) {
        try {
            await fetch(`${API_BASE_RECEIPTS}/weekly-schedule`, {
                method: 'POST',
                headers: { ...getReceiptAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify({ schedule: [{ day_of_week: dayOfWeek, content }] })
            });
        } catch (err) {
            console.error('Failed to save schedule cell', err);
        }
    }

    function initializeScheduleCells() {
        const cells = document.querySelectorAll('.schedule-cell');
        cells.forEach(cell => {
            cell.addEventListener('blur', async () => {
                const day = parseInt(cell.dataset.day);
                await saveWeeklyScheduleCell(day, cell.value);
        });
    });
}

    function initializeModule(contentArea) {
        const render = ModuleComponents['sales-receipt-issuance'];
        render(contentArea);
        initializeReceiptModal();
        applyReceiptRoleVisibility();
        setupCheckBalanceModalEvents();
        
        const payItemsBody = document.getElementById('pay-items-body');
        if (payItemsBody) {
            payItemsBody.addEventListener('input', (e) => {
                if (e.target.classList.contains('pay-amount')) {
                    let raw = e.target.value.replace(/,/g, '');
                    if (raw === '') { e.target.value = ''; } else if (raw.endsWith('.')) {
                        const intPart = raw.slice(0, -1);
                        const formatted = intPart ? parseFloat(intPart).toLocaleString('en-US') : '';
                        e.target.value = formatted + '.';
                    } else if (raw.includes('.')) {
                        const [intPart, decPart] = raw.split('.');
                        const formatted = intPart ? parseFloat(intPart).toLocaleString('en-US') : '';
                        e.target.value = formatted + '.' + decPart;
                    } else {
                        const num = parseFloat(raw);
                        if (!isNaN(num)) {
                            e.target.value = num.toLocaleString('en-US');
                        }
                    }
                    updatePayTotals();
                }
            });
            payItemsBody.addEventListener('change', (e) => {
                if (e.target.classList && e.target.classList.contains('pay-bank')) {
                    syncPayLoanRowRestriction();
                }
            });
        }
        loadPayBankAccounts();
        updatePayTotals();
        const paySiSearch = document.getElementById('pay-add-si-search');
        const paySiResults = document.getElementById('pay-add-si-results');
        const paySiLines = document.getElementById('pay-si-lines');
        if (paySiSearch && paySiResults) {
            paySiSearch.addEventListener('input', () => renderPaySiSearchResults(paySiSearch.value));
            paySiSearch.addEventListener('focus', () => renderPaySiSearchResults(paySiSearch.value));
            paySiSearch.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    hidePaySiSearchResults();
                } else if (e.key === 'Enter' && paySiResults.style.display !== 'none') {
                    const first = paySiResults.querySelector('[data-si-number]');
                    if (first) {
                        e.preventDefault();
                        addPaySiLineByNumber(first.dataset.siNumber);
                    }
                }
            });
            paySiResults.addEventListener('mousedown', (e) => e.preventDefault());
            paySiResults.addEventListener('click', (e) => {
                const item = e.target.closest('[data-si-number]');
                if (!item) return;
                addPaySiLineByNumber(item.dataset.siNumber);
            });
            document.addEventListener('click', (e) => {
                if (!e.target.closest('#pay-add-si-wrap')) hidePaySiSearchResults();
            });
        }
        if (paySiLines) {
            paySiLines.addEventListener('click', (e) => {
                const removeBtn = e.target.closest('.pay-si-remove');
                if (!removeBtn) return;
                const line = removeBtn.closest('.pay-si-line');
                if (line) {
                    line.remove();
                    updatePayTotals();
                    refreshPayUnapplied();
                }
            });
        }
        const payAddRowBtn = document.getElementById('pay-add-row-btn');
        if (payAddRowBtn) {
            payAddRowBtn.addEventListener('click', async () => {
                const hasLoanRecipient = Array.from(document.querySelectorAll('.pay-bank')).some(s => String(s.value || '').startsWith('LOAN:'));
                if (hasLoanRecipient) {
                    alert('Loan account can only be used as the only payment row');
                    return;
                }
                const tbody = document.getElementById('pay-items-body');
                if (!tbody) return;
                const row = document.createElement('tr');
                row.innerHTML = '<td><input type="date" class="pay-date"></td><td><input type="text" class="pay-amount" value=""></td><td><select class="pay-bank modal-select" style="min-width: 220px;"><option value="">-- Select Bank --</option></select></td>';
                tbody.appendChild(row);
                await loadPayBankAccounts();
                updatePayTotals();
            });
        }
        const payReceiptsBtn = document.getElementById('pay-receipts-btn');
        if (payReceiptsBtn) {
            payReceiptsBtn.addEventListener('click', async () => {
                await openPayModalEmpty();
                const search = document.getElementById('pay-add-si-search');
                if (search) search.focus();
            });
        }
        const checkBalanceBtn = document.getElementById('check-balance-btn');
        if (checkBalanceBtn) {
            checkBalanceBtn.addEventListener('click', async () => {
                await openCheckBalanceModal();
            });
        }
        const closePayBtn = document.getElementById('close-pay-modal');
        if (closePayBtn) {
            closePayBtn.addEventListener('click', () => {
                const modal = document.getElementById('pay-modal');
                if (modal) modal.style.display = 'none';
            });
        }

        const savePayBtn = document.getElementById('save-pay-btn');
        if (savePayBtn) {
            savePayBtn.addEventListener('click', async () => {
                const siReceipts = Array.from(document.querySelectorAll('.pay-si-line')).map(line => ({
                    si_number: line.querySelector('.pay-si-sino') ? line.querySelector('.pay-si-sino').value : '',
                    date: line.querySelector('.pay-si-date') ? line.querySelector('.pay-si-date').value : '',
                    customer: line.querySelector('.pay-si-customer') ? line.querySelector('.pay-si-customer').value : '',
                    amount: parseFloat(String(line.querySelector('.pay-si-amount') ? line.querySelector('.pay-si-amount').value : '').replace(/,/g, '')) || 0
                })).filter(r => r.si_number);
                if (siReceipts.length === 0) {
                    alert('Please add at least one SI to pay');
                    return;
                }
                const batchCustomers = [...new Set(siReceipts.map(r => String(r.customer || '').trim()))];
                if (batchCustomers.length !== 1) {
                    alert('One customer per payment batch: selected receipts must all belong to the same customer');
                    return;
                }
                siReceipts.sort((a, b) => {
                    const byDate = String(a.date).localeCompare(String(b.date));
                    return byDate !== 0 ? byDate : String(a.si_number).localeCompare(String(b.si_number));
                });

                const paymentRows = [];
                const payBodyRows = document.querySelectorAll('#pay-items-body tr');
                for (let i = 0; i < payBodyRows.length; i++) {
                    const row = payBodyRows[i];
                    const dateEl = row.querySelector('.pay-date');
                    const amountEl = row.querySelector('.pay-amount');
                    const bankEl = row.querySelector('.pay-bank');
                    const paymentDate = dateEl ? dateEl.value : '';
                    const amountRaw = amountEl ? amountEl.value : '';
                    const recipientAccount = bankEl ? bankEl.value : '';
                    if (!paymentDate && !String(amountRaw).trim() && !recipientAccount) continue;
                    const amount = parseFloat(String(amountRaw).replace(/,/g, ''));
                    if (!paymentDate) {
                        alert(`Payment row ${i + 1}: date is required`);
                        if (dateEl) dateEl.focus();
                        return;
                    }
                    if (!isFinite(amount) || amount <= 0) {
                        alert(`Payment row ${i + 1}: amount must be greater than 0`);
                        if (amountEl) amountEl.focus();
                        return;
                    }
                    if (!recipientAccount) {
                        alert(`Payment row ${i + 1}: recipient is required`);
                        if (bankEl) bankEl.focus();
                        return;
                    }
                    paymentRows.push({ payment_date: paymentDate, amount, recipient_account: recipientAccount });
                }
                if (paymentRows.length === 0 && !(payUnappliedCreditAppliedPreview > 0)) {
                    alert('Please add at least one payment row or unapplied credit');
                    return;
                }
                const loanPaymentRows = paymentRows.filter(p => String(p.recipient_account || '').startsWith('LOAN:'));
                if (loanPaymentRows.length > 0 && paymentRows.length !== 1) {
                    alert('Loan account can only be used as the only payment row');
                    return;
                }

                const discrepancyEl = document.getElementById('pay-discrepancy');
                const discrepancyAmount = parseFloat(String(discrepancyEl ? discrepancyEl.value : '').replace(/,/g, '')) || 0;

                const originalText = savePayBtn.textContent;
                savePayBtn.disabled = true;
                savePayBtn.textContent = 'Saving...';
                try {
                    const res = await fetch(`${API_BASE_RECEIPTS}/pay`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', ...getReceiptAuthHeaders() },
                        body: JSON.stringify({ receipts: siReceipts, payments: paymentRows, discrepancy_amount: discrepancyAmount })
                    });
                    const data = await res.json().catch(() => ({}));
                    if (!res.ok) {
                        throw new Error(data.error || 'Failed to save receipt payment');
                    }
                    const loanTxCreated = Array.isArray(data.loan_transactions_created) && data.loan_transactions_created.length ? data.loan_transactions_created[0] : null;
                    const sweptAmount = parseFloat(data.swept_amount) || 0;
                    const sweptCount = Array.isArray(data.swept_receipts) ? data.swept_receipts.length : 0;
                    alert((parseFloat(data.unapplied_credit_used) > 0
                        ? `Receipt payment saved successfully (${parseFloat(data.unapplied_credit_used).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} unapplied credit applied)`
                        : 'Receipt payment saved successfully')
                        + (sweptAmount > 0 ? ` ${sweptAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} excess automatically applied to ${sweptCount} oldest unpaid receipt(s).` : '')
                        + (loanTxCreated ? ` Loan transaction ${loanTxCreated.loan_transaction_id} created.` : ''));
                    const modal = document.getElementById('pay-modal');
                    if (modal) modal.style.display = 'none';
                    resetPaySiLines();
                    const payBody = document.getElementById('pay-items-body');
                    if (payBody) {
                        payBody.innerHTML = '<tr><td><input type="date" class="pay-date"></td><td><input type="text" class="pay-amount" value=""></td><td><select class="pay-bank modal-select" style="min-width: 220px;"><option value="">-- Select Bank --</option></select></td></tr>';
                    }
                    updatePayTotals();
                    syncPayLoanRowRestriction();
                    loadReceiptTransactions();
                    loadCustomerReceivables();
                    loadTotalReceivables();
                    loadMonthlySales();
                    loadReceiptPayments();
                    loadReceiptPaymentAllocations();
                } catch (err) {
                    alert(err.message || 'Failed to save receipt payment');
                } finally {
                    savePayBtn.disabled = false;
                    savePayBtn.textContent = originalText;
                }
            });
        }

        const uploadBtn = document.getElementById('upload-db-btn');
        if (uploadBtn) {
            uploadBtn.addEventListener('click', () => {
                const modal = document.getElementById('upload-modal');
                if (modal) modal.style.display = 'flex';
            });
        }
        
        const closeUploadBtn = document.getElementById('close-upload-modal');
        if (closeUploadBtn) {
            closeUploadBtn.addEventListener('click', () => {
                const modal = document.getElementById('upload-modal');
                if (modal) modal.style.display = 'none';
            });
        }
        
        const dropZone = document.getElementById('upload-drop-zone');
        const fileInput = document.getElementById('upload-file-input');
        let selectedFile = null;
        
        if (dropZone && fileInput) {
            let dragCounter = 0;
            
            dropZone.addEventListener('dragenter', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dragCounter++;
                dropZone.classList.add('drag-over');
            });
            
            dropZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropZone.classList.add('drag-over');
            });
            
            dropZone.addEventListener('dragleave', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dragCounter--;
                if (dragCounter === 0) {
                    dropZone.classList.remove('drag-over');
                }
            });
            
            dropZone.addEventListener('drop', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dragCounter = 0;
                dropZone.classList.remove('drag-over');
                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    selectedFile = files[0];
                    handleFileSelected(selectedFile);
                }
            });
            
            fileInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    selectedFile = e.target.files[0];
                    handleFileSelected(selectedFile);
                }
            });
        }
        
        function handleFileSelected(file) {
            const dropZone = document.getElementById('upload-drop-zone');
            const saveToDbBtn = document.getElementById('save-to-db-btn');
            
            if (dropZone) {
                dropZone.innerHTML = `
                    <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                    </svg>
                    <p class="upload-text">${file.name}</p>
                    <p class="upload-subtext">Click to change file</p>
                `;
                dropZone.classList.add('file-selected');
            }
            
            if (saveToDbBtn) {
                saveToDbBtn.classList.add('btn-save-enabled');
            }
        }
        
        const downloadTemplateBtn = document.getElementById('download-template-btn');
        if (downloadTemplateBtn) {
            downloadTemplateBtn.addEventListener('click', () => {
                window.open(`${API_BASE_RECEIPTS}/template`, '_blank');
            });
        }
        
        const saveToDbBtn = document.getElementById('save-to-db-btn');
        if (saveToDbBtn) {
            saveToDbBtn.addEventListener('click', async () => {
                if (!selectedFile) {
                    alert('Please select a file to upload');
                    return;
                }

                const validationDiv = document.getElementById('upload-validation');
                if (validationDiv) {
                    validationDiv.style.display = 'none';
                    validationDiv.textContent = '';
                }

                try {
                    const text = await selectedFile.text();
                    const lines = text.trim().split('\n');
                    if (lines.length < 2) {
                        alert('CSV file is empty or has no data rows');
                        return;
                    }

                    function parseCSVLine(line) {
                        const result = [];
                        let current = '';
                        let inQuotes = false;
                        for (let i = 0; i < line.length; i++) {
                            const char = line[i];
                            if (char === '"') {
                                if (inQuotes && line[i + 1] === '"') {
                                    current += '"';
                                    i++;
                                } else {
                                    inQuotes = !inQuotes;
                                }
                            } else if (char === ',' && !inQuotes) {
                                result.push(current.trim());
                                current = '';
                            } else {
                                current += char;
                            }
                        }
                        result.push(current.trim());
                        return result;
                    }

                    const expectedHeaders = ['si_number', 'date', 'customer', 'qty', 'product', 'total', 'status', 'posted', 'created_at'];
                    const actualHeaders = parseCSVLine(lines[0]).map(h => h.trim().toLowerCase());
                    const headerErrors = [];
                    expectedHeaders.forEach((expected, index) => {
                        if (actualHeaders[index] !== expected) {
                            headerErrors.push(`Column ${index + 1}: expected "${expected}", got "${actualHeaders[index] || 'MISSING'}"`);
                        }
                    });

                    if (headerErrors.length > 0) {
                        throw new Error('Invalid CSV headers: ' + headerErrors.join('; '));
                    }

                    const [customersRes, productsRes] = await Promise.all([
                        fetch(`${API_BASE_CUSTOMERS}`, { headers: getReceiptAuthHeaders() }),
                        fetch(`${API_BASE_PRODUCTS}`, { headers: getReceiptAuthHeaders() })
                    ]);

                    if (!customersRes.ok || !productsRes.ok) {
                        alert('Failed to fetch reference data from server');
                        return;
                    }

                    const customers = await customersRes.json();
                    const products = await productsRes.json();
                    const customerNames = new Set(customers.map(c => (c.company || '').trim()));
                    const productNames = new Set(products.map(p => (p.product || '').trim()));

                    const errors = [];
                    for (let i = 1; i < lines.length; i++) {
                        const cols = parseCSVLine(lines[i]);
                        if (cols.length !== expectedHeaders.length) {
                            errors.push(`Row ${i + 1}: expected ${expectedHeaders.length} columns, got ${cols.length}`);
                            continue;
                        }

                        const [si_number, date, customer, qty, product, total, status, posted, created_at] = cols;

                        if (!si_number || !date || !customer || !product) {
                            errors.push(`Row ${i + 1}: missing required fields (si_number, date, customer, product)`);
                            continue;
                        }

                        if (!/^SI#\s*\d{6}$/.test(si_number)) {
                            errors.push(`Row ${i + 1}: invalid SI number format "${si_number}". Expected format: SI# 000001`);
                        }

                        if (!customerNames.has(customer)) {
                            errors.push(`Row ${i + 1}: customer "${customer}" does not exist in the database`);
                        }

                        if (!productNames.has(product)) {
                            errors.push(`Row ${i + 1}: product "${product}" does not exist in the database`);
                        }

                        if (isNaN(parseFloat(qty.replace(/,/g, '')))) {
                            errors.push(`Row ${i + 1}: qty must be a number`);
                        }

                        if (isNaN(parseFloat(total.replace(/,/g, '')))) {
                            errors.push(`Row ${i + 1}: total must be a number`);
                        }

                        if (status && !['Pending', 'Paid', 'Cancelled'].includes(status)) {
                            errors.push(`Row ${i + 1}: status must be Pending, Paid, or Cancelled`);
                        }

                        if (posted && !['true', 'false', 'TRUE', 'FALSE', 'True', 'False', '1', '0'].includes(posted)) {
                            errors.push(`Row ${i + 1}: posted must be true or false`);
                        }
                    }

                    if (errors.length > 0) {
                        if (validationDiv) {
                            validationDiv.textContent = errors.join('\n');
                            validationDiv.style.display = 'block';
                            validationDiv.style.background = '#fef2f2';
                            validationDiv.style.color = '#b91c1c';
                            validationDiv.style.border = '1px solid #fca5a5';
                        }
                        alert('Validation failed:\n\n' + errors.join('\n'));
                        return;
                    }

                    if (validationDiv) {
                        validationDiv.textContent = 'Validation passed. Ready to save.';
                        validationDiv.style.display = 'block';
                        validationDiv.style.background = '#f0fdf4';
                        validationDiv.style.color = '#15803d';
                        validationDiv.style.border = '1px solid #86efac';
                    }

                    const formData = new FormData();
                    formData.append('file', selectedFile);

                    const res = await fetch(`${API_BASE_RECEIPTS}/bulk-upload`, {
                        method: 'POST',
                        headers: getReceiptAuthHeaders(),
                        body: formData
                    });

                    const data = await res.json();

                    if (!res.ok) {
                        alert('Upload failed: ' + data.error);
                        return;
                    }

                    alert(`Successfully uploaded ${data.inserted} receipts to database`);
                    document.getElementById('upload-modal').style.display = 'none';

                    const dropZone = document.getElementById('upload-drop-zone');
                    const fileInput = document.getElementById('upload-file-input');

                    if (dropZone) {
                        dropZone.innerHTML = `
                            <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                <polyline points="17 8 12 3 7 8"></polyline>
                                <line x1="12" y1="3" x2="12" y2="15"></line>
                            </svg>
                            <p class="upload-text">Drag & Drop your file here</p>
                            <p class="upload-subtext">or click to browse</p>
                        `;
                        dropZone.classList.remove('file-selected');
                    }

                    if (fileInput) {
                        fileInput.value = '';
                    }

                    selectedFile = null;

                    if (saveToDbBtn) {
                        saveToDbBtn.classList.remove('btn-save-enabled');
                    }

                    loadReceiptTransactions();
                    loadCustomerReceivables();
                    loadTotalReceivables();
                    loadMonthlySales();
                } catch (err) {
                    console.error('Failed to upload file', err);
                    alert('Error uploading file: ' + err.message);
                }
            });
        }
        
        loadReceiptTransactions();
        loadCustomerReceivables();
        loadTotalReceivables();
        loadMonthlySales();
        loadReceiptPayments();
        loadReceiptPaymentAllocations();
        loadWeeklySchedule();
        initializeScheduleCells();

        const receiptSearchInput = document.getElementById('receipt-search-input');
        if (receiptSearchInput) {
            receiptSearchInput.addEventListener('input', (e) => {
                receiptSearchQuery = e.target.value.trim();
                receiptCurrentPage = 1;
                applyReceiptSortingAndSearch();
            });
        }

        document.querySelectorAll('.receipt-transaction-box .sortable').forEach(th => {
            th.addEventListener('click', () => {
                const column = th.dataset.sort;
                if (!column) return;
                if (receiptSortColumn === column) {
                    receiptSortDirection = receiptSortDirection === 'asc' ? 'desc' : 'asc';
                } else {
                    receiptSortColumn = column;
                    receiptSortDirection = 'asc';
                }
                applyReceiptSortingAndSearch();
            });
        });

        const receiptPaymentsSearchInput = document.getElementById('receipt-payments-search');
        if (receiptPaymentsSearchInput) {
            let paymentsSearchDebounce;
            receiptPaymentsSearchInput.addEventListener('input', (e) => {
                clearTimeout(paymentsSearchDebounce);
                paymentsSearchDebounce = setTimeout(() => {
                    receiptPaymentsSearchQuery = e.target.value;
                    renderReceiptPayments();
                }, 200);
            });
        }

        document.querySelectorAll('.receipt-payments-box th.sortable').forEach(th => {
            th.addEventListener('click', () => {
                const col = th.dataset.sort;
                if (!col) return;
                if (receiptPaymentsSortColumn === col) {
                    receiptPaymentsSortDirection *= -1;
                } else {
                    receiptPaymentsSortColumn = col;
                    receiptPaymentsSortDirection = 1;
                }
                renderReceiptPayments();
            });
        });

        const closePreviewBtn = document.getElementById('close-preview-modal');
        if (closePreviewBtn) {
            closePreviewBtn.addEventListener('click', () => {
                const previewModal = document.getElementById('receipt-preview-modal');
                if (previewModal) {
                    previewModal.style.display = 'none';
                }
            });
        }

        const closePreviewBottomBtn = document.getElementById('close-preview-modal-bottom');
        if (closePreviewBottomBtn) {
            closePreviewBottomBtn.addEventListener('click', () => {
                const previewModal = document.getElementById('receipt-preview-modal');
                if (previewModal) {
                    previewModal.style.display = 'none';
                }
            });
        }

        const printReceiptBtn = document.getElementById('print-receipt-btn');
        if (printReceiptBtn) {
            printReceiptBtn.addEventListener('click', () => {
                const title = document.getElementById('receipt-preview-title');
                const siNumber = title ? title.textContent.replace('Receipt - ', '') : null;
                if (siNumber) {
                    printReceipt(siNumber);
                }
            });
        }
    }

    function applyReceiptRoleVisibility() {
        try {
            const user = JSON.parse(localStorage.getItem('goldenfield_user') || '{}');
            const role = user.role || 'USER';
            if (role === 'SUPER_ADMIN' || role === 'ADMIN') return;
            const header = document.getElementById('receipt-void-header');
            if (header) header.style.display = 'none';
            document.querySelectorAll('.receipt-void-cell').forEach(cell => cell.style.display = 'none');
        } catch (e) {
            console.error('Failed to apply receipt role visibility', e);
        }
    }

    async function loadReceiptTransactions() {
        const tbody = document.getElementById('receipt-transactions-body');
        if (!tbody) return;
        try {
            const res = await fetch(`${API_BASE_RECEIPTS}/aggregated`, { headers: getReceiptAuthHeaders() });
            const data = await res.json();
            if (!Array.isArray(data)) {
                console.error('Receipt transactions data is not an array', data);
                receiptTransactionsData = [];
            } else {
                receiptTransactionsData = data;
            }
            receiptCurrentPage = 1;
            applyReceiptSortingAndSearch();
        } catch (err) {
            console.error('Failed to load receipt transactions', err);
            receiptTransactionsData = [];
            renderReceiptPage();
            renderReceiptPagination();
        }
    }

    function getFilteredAndSortedReceipts() {
        let data = [...receiptTransactionsData];
        
        if (receiptSearchQuery) {
            const query = receiptSearchQuery.toLowerCase();
            data = data.filter(row => 
                (row.si_number || '').toLowerCase().includes(query) ||
                (row.customer || '').toLowerCase().includes(query) ||
                (row.status || '').toLowerCase().includes(query) ||
                (row.created_by_name || '').toLowerCase().includes(query)
            );
        }
        
        const col = receiptSortColumn;
        const dir = receiptSortDirection === 'asc' ? 1 : -1;
        
        data.sort((a, b) => {
            let valA = a[col];
            let valB = b[col];
            
            if (col === 'grand_total') {
                valA = parseFloat(valA) || 0;
                valB = parseFloat(valB) || 0;
            } else if (col === 'date') {
                valA = new Date(valA).getTime() || 0;
                valB = new Date(valB).getTime() || 0;
            } else {
                valA = String(valA || '').toLowerCase();
                valB = String(valB || '').toLowerCase();
            }
            
            if (valA < valB) return -1 * dir;
            if (valA > valB) return 1 * dir;
            return 0;
        });
        
        return data;
    }

    function applyReceiptSortingAndSearch() {
        renderReceiptPage();
        renderReceiptPagination();
        updateSortIndicators();
    }

    function updateSortIndicators() {
        document.querySelectorAll('.receipt-transaction-box .sortable').forEach(th => {
            const icon = th.querySelector('.sort-arrow');
            if (!icon) return;
            if (th.dataset.sort === receiptSortColumn) {
                icon.textContent = receiptSortDirection === 'asc' ? '▲' : '▼';
            } else {
                icon.textContent = '⇕';
            }
        });
    }
    
function renderReceiptPage() {
    const tbody = document.getElementById('receipt-transactions-body');
    if (!tbody) return;
        
        const filteredData = getFilteredAndSortedReceipts();
        const start = (receiptCurrentPage - 1) * receiptRowsPerPage;
        const end = start + receiptRowsPerPage;
        const pageData = filteredData.slice(start, end);
        
        if (pageData.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8">No data available</td></tr>';
            return;
        }
        
        tbody.innerHTML = pageData.map(row => {
            const isVoided = row.status === 'Voided';
            const isNotPosted = row.posted === false || row.posted === 'false';
            const isCrossed = isVoided || isNotPosted;
            return `
            <tr class="${isCrossed ? 'voided-row' : ''}">
                <td>${row.si_number}</td>
                <td>${formatDateForDisplay(row.date)}</td>
                <td>${row.customer}</td>
                <td>${parseFloat(row.grand_total).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td>${row.status}</td>
                <td>${row.created_by_name || '-'}</td>
                <td><button class="btn-pdf" onclick="openReceiptPreviewModal('${row.si_number}')" title="View Receipt" style="background: none; border: none; cursor: pointer; padding: 4px;">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#dc3545" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                </button></td>
                <td class="receipt-void-cell">${isCrossed ? '' : '<button class="btn-danger btn-void" onclick="voidReceipt(\'' + row.si_number + '\')">Void</button>'}</td>
            </tr>
            `;
        }).join('');
        applyReceiptRoleVisibility();
    }
    
    function renderReceiptPagination() {
        const filteredData = getFilteredAndSortedReceipts();
        const totalPages = Math.max(1, Math.ceil(filteredData.length / receiptRowsPerPage));
        if (receiptCurrentPage > totalPages) receiptCurrentPage = totalPages;
        
        const pagination = document.getElementById('receipt-pagination');
        if (!pagination) return;
        
        let pages = [];
        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            let start = Math.max(1, receiptCurrentPage - 3);
            let end = Math.min(totalPages, start + 6);
            if (end - start < 6) {
                start = Math.max(1, end - 6);
            }
            for (let i = start; i <= end; i++) {
                pages.push(i);
            }
        }
        
        let buttonsHtml = '';
        if (totalPages > 10) {
            buttonsHtml += `<button class="page-btn" id="receipt-first-btn" ${receiptCurrentPage === 1 ? 'disabled' : ''}>&laquo; 1st</button>`;
        }
        buttonsHtml += `<button class="page-btn" id="receipt-prev-btn" ${receiptCurrentPage === 1 ? 'disabled' : ''}>&laquo; Prev</button>`;

        pages.forEach(i => {
            buttonsHtml += `<button class="page-btn ${i === receiptCurrentPage ? 'active' : ''}" id="receipt-page-${i}">${i}</button>`;
        });

        buttonsHtml += `<button class="page-btn" id="receipt-next-btn" ${receiptCurrentPage === totalPages ? 'disabled' : ''}>Next &raquo;</button>`;
        if (totalPages > 10) {
            buttonsHtml += `<button class="page-btn" id="receipt-last-btn" ${receiptCurrentPage === totalPages ? 'disabled' : ''}>Last &raquo;</button>`;
        }

        pagination.innerHTML = buttonsHtml;

        document.getElementById('receipt-first-btn')?.addEventListener('click', () => {
            if (receiptCurrentPage !== 1) {
                receiptCurrentPage = 1;
                renderReceiptPage();
                renderReceiptPagination();
            }
        });

        document.getElementById('receipt-prev-btn')?.addEventListener('click', () => {
            if (receiptCurrentPage > 1) {
                receiptCurrentPage--;
                renderReceiptPage();
                renderReceiptPagination();
            }
        });

        document.getElementById('receipt-next-btn')?.addEventListener('click', () => {
            if (receiptCurrentPage < totalPages) {
                receiptCurrentPage++;
                renderReceiptPage();
                renderReceiptPagination();
            }
        });

        document.getElementById('receipt-last-btn')?.addEventListener('click', () => {
            if (receiptCurrentPage !== totalPages) {
                receiptCurrentPage = totalPages;
                renderReceiptPage();
                renderReceiptPagination();
            }
        });

        pages.forEach(i => {
            document.getElementById(`receipt-page-${i}`)?.addEventListener('click', () => {
                receiptCurrentPage = i;
                renderReceiptPage();
                renderReceiptPagination();
            });
        });
    }

    async function voidReceipt(siNumber) {
        if (!confirm('Are you sure you want to void receipt ' + siNumber + '?')) return;
        try {
            const res = await fetch(`${API_BASE_RECEIPTS}/${encodeURIComponent(siNumber)}/void`, {
                method: 'PATCH',
                headers: getReceiptAuthHeaders()
            });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || 'Failed to void receipt');
            }
            alert('Receipt ' + siNumber + ' has been voided');
            loadReceiptTransactions();
            loadCustomerReceivables();
            loadTotalReceivables();
            loadMonthlySales();
            loadWeeklySchedule();
        } catch (err) {
            console.error('Failed to void receipt', err);
            alert('Error voiding receipt: ' + err.message);
        }
    }

    async function downloadReceiptPdf(siNumber) {
        try {
            const res = await fetch(`${API_BASE_RECEIPTS}/${encodeURIComponent(siNumber)}/pdf`, { headers: getReceiptAuthHeaders() });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || `Server error: ${res.status}`);
            }
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `receipt_${siNumber}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Failed to download receipt PDF', err);
            alert('Error downloading receipt: ' + err.message);
        }
    }

    function openReceiptPreviewModal(siNumber) {
        const receipt = receiptTransactionsData.find(r => r.si_number === siNumber);
        if (!receipt) {
            alert('Receipt not found');
            return;
        }

        const title = document.getElementById('receipt-preview-title');
        const content = document.getElementById('receipt-preview-content');
        if (title) {
            title.textContent = `Receipt - ${receipt.si_number}`;
        }
        if (content) {
            content.innerHTML = '<div style="padding: 24px; text-align: center; color: #999;">Loading...</div>';
        }

        const previewModal = document.getElementById('receipt-preview-modal');
        if (previewModal) {
            previewModal.style.display = 'block';
        }

        fetch(`${API_BASE_RECEIPTS}/${encodeURIComponent(siNumber)}`, { headers: getReceiptAuthHeaders() })
            .then(res => res.json())
            .then(items => {
                if (!Array.isArray(items)) items = [];
                const html = buildReceiptHtml(receipt, items);
                if (content) {
                    content.innerHTML = `<iframe src="data:text/html;charset=utf-8,${encodeURIComponent(html)}" style="width: 100%; height: 70vh; border: none;"></iframe>`;
                }
            })
            .catch(err => {
                console.error('Failed to load receipt items', err);
                if (content) {
                    content.innerHTML = '<div style="padding: 24px; text-align: center; color: #999;">Failed to load receipt</div>';
                }
            });
    }

    async function printReceipt(siNumber) {
        const receipt = receiptTransactionsData.find(r => r.si_number === siNumber);
        if (!receipt) {
            alert('Receipt not found');
            return;
        }

        let items = [];
        try {
            const res = await fetch(`${API_BASE_RECEIPTS}/${encodeURIComponent(siNumber)}`, { headers: getReceiptAuthHeaders() });
            if (!res.ok) throw new Error('Failed to load receipt items');
            items = await res.json();
        } catch (err) {
            console.error('Failed to load receipt items for print', err);
            alert('Error loading receipt items for print');
            return;
        }

        const html = buildReceiptHtml(receipt, items);
        const htmlWithClose = html.replace('</body>', `<script>window.addEventListener("afterprint", function(){ window.close(); });<\/script></body>`);
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Popup blocked. Please allow popups for this site.');
            return;
        }

        printWindow.document.write(htmlWithClose);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.addEventListener('afterprint', function() {
            printWindow.close();
        });
    }

    async function loadReceiptPayments() {
        const tbody = document.getElementById('receipt-payments-body');
        if (!tbody) return;
        try {
            const res = await fetch(`${API_BASE_RECEIPTS}/payments`, { headers: getReceiptAuthHeaders() });
            const data = await res.json();
            if (!Array.isArray(data)) {
                console.error('Receipt payments data is not an array', data);
                tbody.innerHTML = '<tr><td colspan="7">Failed to load data</td></tr>';
                return;
            }
            receiptPaymentsData = data;
            renderReceiptPayments();
        } catch (err) {
            console.error('Failed to load receipt payments', err);
            tbody.innerHTML = '<tr><td colspan="7">Failed to load data</td></tr>';
        }
    }

    function updateReceiptPaymentsSortArrows() {
        const paymentsTable = document.querySelector('.receipt-payments-box table.data-table');
        if (!paymentsTable) return;
        paymentsTable.querySelectorAll('th.sortable').forEach(th => {
            const arrow = th.querySelector('.sort-arrow');
            if (arrow) arrow.textContent = '⇅';
        });
        if (receiptPaymentsSortColumn) {
            const activeHeader = paymentsTable.querySelector(`th.sortable[data-sort="${receiptPaymentsSortColumn}"]`);
            if (activeHeader) {
                const arrow = activeHeader.querySelector('.sort-arrow');
                if (arrow) arrow.textContent = receiptPaymentsSortDirection === 1 ? '▲' : '▼';
            }
        }
    }

    function renderReceiptPayments() {
        const tbody = document.getElementById('receipt-payments-body');
        if (!tbody) return;

        const searchTerm = String(receiptPaymentsSearchQuery || '').trim().toLowerCase();
        let filteredData = receiptPaymentsData;
        if (searchTerm) {
            filteredData = receiptPaymentsData.filter(row => {
                const amountStr = parseFloat(row.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                return (
                    String(row.id || '').toLowerCase().includes(searchTerm) ||
                    String(row.customer || '').toLowerCase().includes(searchTerm) ||
                    String(row.recipient_account || '').toLowerCase().includes(searchTerm) ||
                    formatDateForDisplay(row.payment_date).toLowerCase().includes(searchTerm) ||
                    amountStr.toLowerCase().includes(searchTerm)
                );
            });
        }

        if (receiptPaymentsSortColumn) {
            filteredData = [...filteredData].sort((a, b) => {
                let va = a[receiptPaymentsSortColumn];
                let vb = b[receiptPaymentsSortColumn];
                if (receiptPaymentsSortColumn === 'id' || receiptPaymentsSortColumn === 'amount') {
                    va = parseFloat(va) || 0;
                    vb = parseFloat(vb) || 0;
                } else if (receiptPaymentsSortColumn === 'payment_date') {
                    va = formatDateForDisplay(va);
                    vb = formatDateForDisplay(vb);
                } else {
                    va = (va || '').toString().toLowerCase();
                    vb = (vb || '').toString().toLowerCase();
                }
                if (va < vb) return -1 * receiptPaymentsSortDirection;
                if (va > vb) return 1 * receiptPaymentsSortDirection;
                return 0;
            });
        }

        updateReceiptPaymentsSortArrows();

        if (filteredData.length === 0) {
            tbody.innerHTML = receiptPaymentsData.length === 0
                ? '<tr><td colspan="8" style="text-align:center;">No receipt payments yet</td></tr>'
                : '<tr><td colspan="8" style="text-align:center;">No receipt payments found</td></tr>';
            return;
        }

        const fmt = (val) => parseFloat(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        tbody.innerHTML = filteredData.map(row => {
            const reconcileStatus = row.reconcile_status || 'Unreconciled';
            const reconcileLower = reconcileStatus.toLowerCase();
            const reconcileClass = reconcileLower === 'reconciled' 
                ? 'reconcile-status reconcile-reconciled' 
                : 'reconcile-status reconcile-unreconciled';
            return `
            <tr>
                <td style="text-align:center;">${row.id}</td>
                <td style="text-align:center;">${formatDateForDisplay(row.payment_date)}</td>
                <td style="text-align:center;">${row.customer || ''}</td>
                <td style="text-align:center;">${fmt(row.amount)}</td>
                <td style="text-align:center;">${row.recipient_account || ''}</td>
                <td style="text-align: center;"><span class="${reconcileClass}">${reconcileStatus}</span></td>
                <td style="text-align:center;">${fmt(row.unapplied_amount)}</td>
                <td style="text-align:center;">${fmt(row.discrepancy_amount)}</td>
            </tr>
            `;
        }).join('');
    }

    async function loadReceiptPaymentAllocations() {
        const tbody = document.getElementById('receipt-payment-allocations-body');
        if (!tbody) return;
        try {
            const res = await fetch(`${API_BASE_RECEIPTS}/payment-allocations`, { headers: getReceiptAuthHeaders() });
            const data = await res.json();
            if (!Array.isArray(data)) {
                console.error('Receipt payment allocations data is not an array', data);
                tbody.innerHTML = '<tr><td colspan="3">Failed to load data</td></tr>';
                return;
            }
            if (data.length === 0) {
                tbody.innerHTML = '<tr><td colspan="3">No receipt payment allocations yet</td></tr>';
                return;
            }
            const fmt = (val) => parseFloat(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            tbody.innerHTML = data.map(row => `
                <tr>
                    <td>${row.payment_id}</td>
                    <td>${row.receipt_si_number || ''}</td>
                    <td>${fmt(row.allocated_amount)}</td>
                </tr>
            `).join('');
        } catch (err) {
            console.error('Failed to load receipt payment allocations', err);
            tbody.innerHTML = '<tr><td colspan="3">Failed to load data</td></tr>';
        }
    }

    async function loadCustomerReceivables() {
        const tbody = document.getElementById('customer-receivables-body');
        if (!tbody) return;
        try {
            const res = await fetch(`${API_BASE_RECEIPTS}/pending-receivables`, { headers: getReceiptAuthHeaders() });
            const data = await res.json();
            if (!Array.isArray(data)) {
                console.error('Customer receivables data is not an array', data);
                tbody.innerHTML = '<tr><td colspan="2">Failed to load data</td></tr>';
                return;
            }
            tbody.innerHTML = data.map(row => `
                <tr>
                    <td>${row.customer}</td>
                    <td>${parseFloat(row.receivables).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                </tr>
            `).join('');
        } catch (err) {
            console.error('Failed to load customer receivables', err);
            tbody.innerHTML = '<tr><td colspan="2">Failed to load data</td></tr>';
        }
    }

    async function loadTotalReceivables() {
        const totalEl = document.getElementById('total-receivables-value');
        if (!totalEl) return;
        try {
            const res = await fetch(`${API_BASE_RECEIPTS}/pending-receivables`, { headers: getReceiptAuthHeaders() });
            const data = await res.json();
            if (!Array.isArray(data)) {
                console.error('Total receivables data is not an array', data);
                totalEl.textContent = 'P 0.00';
                return;
            }
            const total = data.reduce((sum, row) => sum + (parseFloat(row.receivables) || 0), 0);
            totalEl.textContent = 'P ' + total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        } catch (err) {
            console.error('Failed to load total receivables', err);
            totalEl.textContent = 'P 0.00';
        }
    }

    async function loadMonthlySales() {
        const el = document.getElementById('monthly-sales-value');
        if (!el) return;
        try {
            const res = await fetch(`${API_BASE_RECEIPTS}/monthly-sales?t=${Date.now()}`, { headers: getReceiptAuthHeaders() });
            const data = await res.json();
            const total = parseFloat(data.total_sales) || 0;
            el.textContent = 'P ' + total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        } catch (err) {
            console.error('Failed to load monthly sales', err);
            el.textContent = 'P 0.00';
        }
    }

    async function loadWeeklySchedule() {
        const cells = document.querySelectorAll('.schedule-cell');
        if (!cells.length) return;
        try {
            const res = await fetch(`${API_BASE_RECEIPTS}/weekly-schedule`, { headers: getReceiptAuthHeaders() });
            const data = await res.json();
            if (!Array.isArray(data)) {
                console.error('Weekly schedule data is not an array', data);
                return;
            }
            cells.forEach(cell => {
                const day = parseInt(cell.dataset.day);
                const row = data.find(r => r.day_of_week === day);
                if (row) {
                    cell.value = row.content || '';
                }
            });
        } catch (err) {
            console.error('Failed to load weekly schedule', err);
        }
    }

    async function saveWeeklyScheduleCell(dayOfWeek, content) {
        try {
            await fetch(`${API_BASE_RECEIPTS}/weekly-schedule`, {
                method: 'POST',
                headers: { ...getReceiptAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify({ schedule: [{ day_of_week: dayOfWeek, content }] })
            });
        } catch (err) {
            console.error('Failed to save schedule cell', err);
        }
    }

    function initializeScheduleCells() {
        const cells = document.querySelectorAll('.schedule-cell');
        cells.forEach(cell => {
            cell.addEventListener('blur', async () => {
                const day = parseInt(cell.dataset.day);
                await saveWeeklyScheduleCell(day, cell.value);
            });
        });
    }