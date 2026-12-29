if (typeof ModuleComponents === 'undefined') { window.ModuleComponents = {}; }

function getAuthHeaders() {
    const token = localStorage.getItem('goldenfield_auth_token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
}

function formatTotalPopulation(input) {
    if (!input) return;
    let v = input.value.replace(/[^0-9]/g, '');
    if (v) v = Number(v).toLocaleString('en-US');
    input.value = v;
}

function formatAgeArrival(input) {
    if (!input) return;
    let v = input.value.replace(/[^0-9]/g, '');
    if (v.length > 1) v = v.slice(0, 2) + '-' + v.slice(2);
    if (v.length > 7) v = v.slice(0, 7);
    input.value = v;
}

function parseCullingAge(str) {
    if (!str) return null;
    const v = str.toString().trim();
    if (!v.includes('-')) return null;
    const parts = v.split('-');
    if (parts.length !== 2) return null;
    const week = parseInt(parts[0], 10);
    const day = parseInt(parts[1], 10);
    if (isNaN(week) || isNaN(day)) return null;
    return { week, day };
}

function countCullingDays(cullingAge, arrivalAge) {
    const c = parseCullingAge(cullingAge);
    const a = parseCullingAge(arrivalAge);
    if (!c || !a) return 0;
    return (c.week * 7 + c.day) - (a.week * 7 + a.day);
}

function addDaysToDateString(dateStr, days) {
    if (!dateStr) return '';
    // Expect YYYY-MM-DD format
    const parts = dateStr.toString().split('T')[0].split('-');
    if (parts.length !== 3) return '';
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);
    if (isNaN(year) || isNaN(month) || isNaN(day)) return '';
    const date = new Date(Date.UTC(year, month - 1, day));
    date.setUTCDate(date.getUTCDate() + Number(days || 0));
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(date.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function formatCullingAge(input) {
    if (!input) return;
    let v = input.value.replace(/[^0-9-]/g, '');
    const parts = v.split('-');
    if (parts.length > 2) {
        v = parts[0] + '-' + parts.slice(1).join('');
    }
    if (v.length > 6) v = v.slice(0, 6);
    input.value = v;
}

function updateCullingDateForRow(row) {
    if (!row) return;
    const cells = row.querySelectorAll('td');
    if (cells.length < 5) return;
    const dateOfArrivalCell = cells[1];
    const ageOfArrivalCell = cells[2];
    const cullingAgeInput = row.querySelector('.culling-age-input');
    const cullingDateCell = cells[5];
    if (!cullingAgeInput || !cullingDateCell) return;
    const arrivalDate = (dateOfArrivalCell.textContent || '').trim();
    const arrivalAge = (ageOfArrivalCell.textContent || '').trim();
    const cullingAge = cullingAgeInput.value || '';
    const parsedCulling = parseCullingAge(cullingAge);
    if (!parsedCulling) {
        cullingDateCell.textContent = '';
        return;
    }
    const totalDays = countCullingDays(cullingAge, arrivalAge);
    const result = addDaysToDateString(arrivalDate, totalDays);
    cullingDateCell.textContent = result;
}

function setupCullingDateCalculation() {
    const tbody = document.getElementById('culling-buildings-body');
    if (!tbody) return;
    tbody.addEventListener('input', (e) => {
        const target = e.target;
        if (target && target.classList && target.classList.contains('culling-age-input')) {
            formatCullingAge(target);
            const row = target.closest('tr');
            updateCullingDateForRow(row);
        }
    });
    tbody.querySelectorAll('tr').forEach(row => {
        updateCullingDateForRow(row);
    });
}

ModuleComponents['operations-layer-buildings'] = (container) => {
    container.innerHTML = `
                <div class="header-actions">
                    <h2>Layer Buildings</h2>
                </div>
                <div class="action-buttons-row">
                    <button id="open-building-modal" type="button" class="btn-icon-circle" style="background-color: #F7F18B; color: #1a1f2e;">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        <span class="btn-label">Report Daily Layer</span>
                    </button>
                    <button id="print-monthly-report-btn" type="button" class="btn-icon-circle" style="background-color: #F7F18B; color: #1a1f2e;">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        <span class="btn-label">Print Monthly Layer Report</span>
                    </button>
                    <button id="mass-vaccination-btn" type="button" class="btn-icon-circle" style="background-color: #F7F18B; color: #1a1f2e;">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        <span class="btn-label">Mass Vaccination</span>
                    </button>
                    <button id="add-remove-building-btn" type="button" class="btn-icon-circle" style="background-color: #EAD355; color: #1a1f2e;">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        <span class="btn-label">Add/Remove Buidling</span>
                    </button>
                    <button id="upload-bldg-report-admin-btn" type="button" class="btn-icon-circle" style="background-color: #D8A309; color: #fff;">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        <span class="btn-label">Upload Bldg Report Admin</span>
                    </button>
                </div>
                <div class="tracking-cards-row layer-cards-row">
                    <div class="card tracking-card">
                        <h3>Total Flocks</h3>
                        <p class="card-sub-label">total number of heads for the whole farm</p>
                        <div class="card-value-row">
                            <div class="card-value" id="total-flocks-value">- heads</div>
                        </div>
                    </div>
                    <div class="card tracking-card">
                        <div class="card-info-wrap">
                            <span class="card-info-icon" id="mortality-info-icon" title="More info about Mortality Rate">i</span>
                        </div>
                        <h3>Mortality Rate</h3>
                        <p class="card-sub-label">Daily Number of Mortality</p>
                        <div class="card-value-row">
                            <div class="card-value" id="mortality-value">40 heads</div>
                            <span class="trend-down" id="mortality-trend">▼ 1%</span>
                        </div>
                        <p class="vs-last-month">VS yesterday</p>
                    </div>
                    <div class="card tracking-card">
                        <div class="card-info-wrap">
                            <span class="card-info-icon" id="production-info-icon" title="More info about Production Rate">i</span>
                        </div>
                        <h3>Production Rate</h3>
                        <p class="card-sub-label">Daily Egg Production for the whole farm</p>
                        <div class="card-value-row">
                            <div class="card-value" id="production-value">70%</div>
                            <span class="trend-up" id="production-trend">▲ 2%</span>
                        </div>
                    </div>
                    <div class="card tracking-card">
                        <div class="card-info-wrap">
                            <span class="card-info-icon" id="electric-info-icon" title="More info about Electric Consumption">i</span>
                        </div>
                        <h3>Electric Consumption</h3>
                        <p class="card-sub-label">Daily Electric usage for layer Buidlings</p>
                        <div class="card-value-row">
                            <div class="card-value" id="electric-value">5340 KWH</div>
                            <span class="trend-up" id="electric-trend">▼ 5%</span>
                        </div>
                        <p class="vs-last-month">VS yesterday</p>
                    </div>
                    <div class="card tracking-card">
                        <div class="card-info-wrap">
                            <span class="card-info-icon" id="water-info-icon" title="More info about Water Consumption">i</span>
                        </div>
                        <h3>Water Consumption</h3>
                        <p class="card-sub-label">Daily water usage for layer buildings</p>
                        <div class="card-value-row">
                            <div class="card-value" id="water-value">5000 liter</div>
                            <span class="trend-up" id="water-trend">▲ 5%</span>
                        </div>
                        <p class="vs-last-month">VS Yesterday</p>
                    </div>
                </div>
                <div class="card graph-placeholder vet-tracking-card">
                    <h3>Building View</h3>
                    <div id="building-view-tabs" style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px;">
                        <span style="color: #64748b; font-size: 14px;">Loading buildings...</span>
                    </div>
                    <div class="table-wrap">
                        <table class="data-table product-table" id="building-view-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Age</th>
                                    <th>Normal</th>
                                    <th>Sipon</th>
                                    <th>Prolapse</th>
                                    <th>Others</th>
                                    <th>Culls</th>
                                    <th class="highlight-col">Total Mortality</th>
                                    <th>Population</th>
                                    <th>Medication 1</th>
                                    <th>Medication 1 Qty</th>
                                    <th>Medication 1 Unit</th>
                                    <th>Medication 1 Time Start</th>
                                    <th>Medication 1 Time Finish</th>
                                    <th>Medication 2</th>
                                    <th>Medication 2 Qty</th>
                                    <th>Medication 2 Unit</th>
                                    <th>Medication 2 Time Start</th>
                                    <th>Medication 2 Time Finish</th>
                                    <th>Medication 3</th>
                                    <th>Medication 3 Qty</th>
                                    <th>Medication 3 Unit</th>
                                    <th>Medication 3 Time Start</th>
                                    <th>Medication 3 Time Finish</th>
                                    <th>Electricity Meter</th>
                                    <th class="highlight-col">Electricity Usage</th>
                                    <th>Water Meter</th>
                                    <th class="highlight-col">Water Consumption</th>
                                    <th>Production Pcs</th>
                                    <th class="highlight-col">Production Percentage</th>
                                    <th>Created By (Report)</th>
                                    <th>Feeds Type</th>
                                    <th>Feeds Kilos</th>
                                    <th class="highlight-col">Average Feed Consumption</th>
                                    <th>Created By (Feeds)</th>
                                </tr>
                            </thead>
                            <tbody id="building-view-body">
                            </tbody>
                        </table>
                    </div>

                </div>
                <div class="card graph-placeholder vet-tracking-card">
                    <h3>Buildings</h3>
                    <div class="table-wrap">
                        <table class="data-table product-table">
                            <thead>
                                <tr>
                                    <th>Building ID</th>
                                    <th>Building Name</th>
                                    <th>Date of Arrival</th>
                                    <th>Age of Arrival</th>
                                    <th>Created By</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody id="buildings-table-body">
                            </tbody>
                        </table>
                    </div>
                </div>
                <div class="vet-bottom-row-2" style="grid-template-columns: 1fr;">
                    <div class="card graph-placeholder vet-tracking-card">
                        <h3>Culling Date</h3>
                        <div class="table-wrap">
<table class="data-table product-table">
                                <thead>
                                    <tr>
                                        <th>Layer Building</th>
                                        <th>Date of Arrival</th>
                                        <th>Age of Arrival</th>
                                        <th>Total Population</th>
                                        <th>Culling Age</th>
                                        <th class="sortable" data-sort="culling_date">Culling Date <span class="sort-arrow">&#8645;</span></th>
                                        <th>Next Arrival Date</th>
                                        <th>Company</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody id="culling-buildings-body">
                                </tbody>
                            </table>
                        </div>
                        <div class="pagination">
                            <button class="page-btn">&laquo; 1st</button>
                            <button class="page-btn">&laquo; Prev</button>
                            <button class="page-btn active">1</button>
                            <button class="page-btn">Next &raquo;</button>
                            <button class="page-btn">Last &raquo;</button>
                        </div>
                    </div>
                </div>
                <div class="vet-bottom-row-2" style="grid-template-columns: 1fr;">
                    <div class="card graph-placeholder vet-tracking-card">
                        <h3>Mass Vaccination Schedule</h3>
                        <div class="table-wrap">
                            <table class="data-table product-table" id="mass-vacc-schedule-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Building</th>
                                        <th>Vaccine</th>
                                        <th>Qty</th>
                                        <th>Unit</th>
                                        <th>Water (Liters)</th>
                                        <th>Blue (Pcs)</th>
                                        <th>Time (Finish Mixing)</th>
                                        <th>Time (at the End)</th>
                                        <th>Time (Empty)</th>
                                        <th>Total Time Start to Finish</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody id="mass-vacc-schedule-body"></tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div id="building-modal" class="modal hidden">
                    <div class="modal-content daily-layer-modal">
                        <div class="modal-header-row">
                            <h3>Report Daily Layer</h3>
                            <button id="close-building-modal-btn" class="modal-close-btn" title="Close">&times;</button>
                        </div>
                        <div class="daily-layer-body">
                            <div class="broken-fields">
                                <div class="modal-field">
                                    <label for="report-building-select">Building</label>
                                    <select class="modal-select" id="report-building-select">
                                        <option value="">Loading buildings...</option>
                                    </select>
                                </div>
                                <div class="modal-field">
                                    <label for="report-date">Date</label>
                                    <input type="date" id="report-date" />
                                </div>
                            </div>
                            <div class="modal-section">
                                <h4>Mortality</h4>
                                <hr class="modal-divider" />
                                <div class="broken-fields">
                                    <div class="modal-field"><label for="mort-normal">Normal</label><input type="text" id="mort-normal" placeholder="0" /></div>
                                    <div class="modal-field"><label for="mort-sipon">Sipon</label><input type="text" id="mort-sipon" placeholder="0" /></div>
                                    <div class="modal-field"><label for="mort-prolapse">Prolapse</label><input type="text" id="mort-prolapse" placeholder="0" /></div>
                                </div>
                                <div class="broken-fields">
                                    <div class="modal-field"><label for="mort-others">Others</label><input type="text" id="mort-others" placeholder="0" /></div>
                                    <div class="modal-field"><label for="mort-culled">Culled</label><input type="text" id="mort-culled" placeholder="0" /></div>
                                </div>
                            </div>
                            <div class="modal-section">
                                <h4>Medication</h4>
                                <hr class="modal-divider" />
                                <div class="modal-field med-field">
                                    <label for="med-count">Number of Medications</label>
                                    <select class="modal-select" id="med-count">
                                        <option value="0">0</option>
                                        <option value="1">1</option>
                                        <option value="2">2</option>
                                        <option value="3">3</option>
                                    </select>
                            </div>
                            <div id="medication-entries"></div>
                        </div>
                            <div class="modal-section">
                                <h4>Electricity Usage</h4>
                                <hr class="modal-divider" />
                                <div class="modal-field">
                                    <div class="dual-input">
                                        <div class="dual-input-group">
                                            <label class="dual-label">Yesterday</label>
                                            <div class="input-with-unit">
                                                <input type="text" id="prev-electric" class="readonly-field" readonly placeholder="Last reading" />
                                                <span class="unit-label">KWH</span>
                                            </div>
                                        </div>
                                        <div class="dual-input-group">
                                            <label class="dual-label">Today</label>
                                            <div class="input-with-unit">
                                                <input type="text" id="electric-today" placeholder="Today's reading" />
                                                <span class="unit-label">KWH</span>
                                            </div>
                                        </div>
                                        <div class="dual-input-group">
                                            <label class="dual-label">Consumed</label>
                                            <div class="input-with-unit">
                                                <input type="text" id="electric-consumed" class="readonly-field" readonly placeholder="0" />
                                                <span class="unit-label">KWH</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="modal-section">
                                <h4>Water Consumption</h4>
                                <hr class="modal-divider" />
                                <div class="modal-field">
                                    <div class="dual-input">
                                        <div class="dual-input-group">
                                            <label class="dual-label">Yesterday</label>
                                            <div class="input-with-unit">
                                                <input type="text" id="prev-water" class="readonly-field" readonly placeholder="Last reading" />
                                                <span class="unit-label">Liters</span>
                                            </div>
                                        </div>
                                        <div class="dual-input-group">
                                            <label class="dual-label">Today</label>
                                            <div class="input-with-unit">
                                                <input type="text" id="water-today" placeholder="Today's reading" />
                                                <span class="unit-label">Liters</span>
                                            </div>
                                        </div>
                                        <div class="dual-input-group">
                                            <label class="dual-label">Consumed</label>
                                            <div class="input-with-unit">
                                                <input type="text" id="water-consumed" class="readonly-field" readonly placeholder="0" />
                                                <span class="unit-label">Liters</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="modal-section">
                                <h4>Production</h4>
                                <hr class="modal-divider" />
                                <div class="modal-field">
                                    <div class="dual-input">
                                        <div class="dual-input-group">
                                            <label class="dual-label">Yesterday</label>
                                            <div class="input-with-unit">
                                                <input type="text" id="prev-production" class="readonly-field" readonly placeholder="Last reading" />
                                                <span class="unit-label">Pcs</span>
                                            </div>
                                        </div>
                                        <div class="dual-input-group">
                                            <label class="dual-label">Today</label>
                                            <div class="input-with-unit">
                                                <input type="text" id="production-today" placeholder="Today's reading" />
                                                <span class="unit-label">Pcs</span>
                                            </div>
                                        </div>
                                    </div>
                            </div>
                        </div>
                        <div class="modal-tab-actions">
                            <button id="save-building-btn" class="btn-primary">Save</button>
                        </div>
                    </div>
                </div>
                <div id="mortality-info-modal" class="modal hidden">
                    <div class="modal-content mortality-info-modal-content" style="max-width: 96vw; width: 96vw; max-height: 82vh; overflow: hidden; display: flex; flex-direction: column;">
                        <div class="modal-header-row">
                            <h3>Mortality Rate for the Past 15 Days</h3>
                            <button id="close-mortality-info-modal-btn" class="modal-close-btn" title="Close">&times;</button>
                        </div>
                        <div class="table-wrap" style="flex: 1; overflow: auto; padding-top: 10px;">
                            <table class="data-table product-table" id="mortality-info-table">
                                <thead>
                                    <tr><th>Building</th></tr>
                                </thead>
                                <tbody id="mortality-info-body"></tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div id="electric-info-modal" class="modal hidden">
                    <div class="modal-content electric-info-modal-content" style="max-width: 96vw; width: 96vw; max-height: 82vh; overflow: hidden; display: flex; flex-direction: column;">
                        <div class="modal-header-row">
                            <h3>Electric Consumption for the Past 15 Days</h3>
                            <button id="close-electric-info-modal-btn" class="modal-close-btn" title="Close">&times;</button>
                        </div>
                        <div class="table-wrap" style="flex: 1; overflow: auto; padding-top: 10px;">
                            <table class="data-table product-table" id="electric-info-table">
                                <thead>
                                    <tr><th>Building</th></tr>
                                </thead>
                                <tbody id="electric-info-body"></tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div id="water-info-modal" class="modal hidden">
                    <div class="modal-content water-info-modal-content" style="max-width: 96vw; width: 96vw; max-height: 82vh; overflow: hidden; display: flex; flex-direction: column;">
                        <div class="modal-header-row">
                            <h3>Water Consumption for the Past 15 Days</h3>
                            <button id="close-water-info-modal-btn" class="modal-close-btn" title="Close">&times;</button>
                        </div>
                        <div class="table-wrap" style="flex: 1; overflow: auto; padding-top: 10px;">
                            <table class="data-table product-table" id="water-info-table">
                                <thead>
                                    <tr><th>Building</th></tr>
                                </thead>
                                <tbody id="water-info-body"></tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div id="production-info-modal" class="modal hidden">
                    <div class="modal-content production-info-modal-content" style="max-width: 96vw; width: 96vw; max-height: 82vh; overflow: hidden; display: flex; flex-direction: column;">
                        <div class="modal-header-row">
                            <h3>Production Rate for the Past 15 Days</h3>
                            <button id="close-production-info-modal-btn" class="modal-close-btn" title="Close">&times;</button>
                        </div>
                        <div class="table-wrap" style="flex: 1; overflow: auto; padding-top: 10px;">
                            <table class="data-table product-table" id="production-info-table">
                                <thead>
                                    <tr><th>Building</th></tr>
                                </thead>
                                <tbody id="production-info-body"></tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div id="layer-save-confirm-modal" class="modal hidden">
                    <div class="modal-content" style="max-width: 520px;">
                        <div class="modal-header-row">
                            <h3>Confirm Daily Layer Report</h3>
                            <button type="button" id="close-layer-save-confirm-btn" class="modal-close-btn" title="Close">&times;</button>
                        </div>
                        <div class="daily-layer-body">
                            <div id="layer-save-summary" style="display: flex; flex-direction: column; gap: 8px; font-size: 14px; color: #1a1f2e;"></div>
                            <div class="modal-tab-actions" style="justify-content: flex-end; margin-top: 16px;">
                                <button type="button" id="cancel-layer-save-btn" class="btn-secondary">Cancel</button>
                                <button type="button" id="confirm-layer-save-btn" class="btn-primary">Confirm & Save</button>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="layer-next-report-modal" class="modal hidden">
                    <div class="modal-content" style="max-width: 460px;">
                        <div class="modal-header-row">
                            <h3>Save Another Report?</h3>
                            <button type="button" id="close-layer-next-report-btn" class="modal-close-btn" title="Close">&times;</button>
                        </div>
                        <div class="daily-layer-body">
                            <p style="margin: 0 0 8px; font-size: 14px; color: #1a1f2e;">The report was saved successfully. Do you want to create another report?</p>
                            <div class="modal-tab-actions" style="justify-content: flex-end; margin-top: 16px;">
                                <button type="button" id="no-more-report-btn" class="btn-secondary">No more</button>
                                <button type="button" id="yes-another-report-btn" class="btn-primary">Yes, create another</button>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="add-remove-building-modal" class="modal hidden">
                    <div class="modal-content daily-layer-modal">
                        <div class="modal-header-row">
                            <h3>Add / Remove Building</h3>
                            <button id="close-addremove-modal-btn" class="modal-close-btn" title="Close">&times;</button>
                        </div>
                        <div class="modal-tabs">
                            <button class="modal-tab active" data-tab="add">Add New Building</button>
                            <button class="modal-tab" data-tab="remove">Remove Building</button>
                        </div>
                        <div class="daily-layer-body">
                        <div class="modal-tab-panel" id="tab-add">
                            <div class="modal-field">
                                <label for="new-building-id">Building ID</label>
                                <input type="text" id="new-building-id" class="readonly-field" readonly placeholder="Auto-generated" />
                            </div>
                            <div class="modal-field">
                                <label for="new-building-name">Building Name</label>
                                <input type="text" id="new-building-name" placeholder="e.g. Main Layer House A" />
                            </div>
                            <div class="modal-field">
                                <label for="new-building-date-arrival">Date of Arrival</label>
                                <input type="date" id="new-building-date-arrival" />
                            </div>
                            <div class="modal-field">
                                <label for="new-building-age-arrival">Age of Arrival</label>
                                <input type="text" id="new-building-age-arrival" placeholder="XX - XX" maxlength="7" oninput="formatAgeArrival(this)" />
                            </div>
                            <div class="modal-field">
                                <label for="new-building-total-population">Total Population</label>
                                <input type="text" id="new-building-total-population" placeholder="XX,XXX" oninput="formatTotalPopulation(this)" />
                            </div>
                            <div class="modal-field">
                                <label for="new-building-status">Status</label>
                                <select class="modal-select" id="new-building-status">
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                </select>
                            </div>
                            <div class="modal-tab-actions">
                                <button id="save-new-building-btn" class="btn-primary">Save</button>
                            </div>
                        </div>
                        <div class="modal-tab-panel hidden" id="tab-remove">
                            <div class="modal-field">
                                <label for="remove-building-select">Choose one building</label>
                                <select class="modal-select" id="remove-building-select">
                                    <option value="">Select Building</option>
                                </select>
                            </div>
                            <div class="modal-field">
                                <label for="remove-building-status">Status</label>
                                <select class="modal-select" id="remove-building-status">
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                </select>
                            </div>
                            <div class="modal-tab-actions">
                                <button id="save-remove-building-btn" class="btn-primary">Save</button>
                            </div>
                        </div>
                        </div>
                    </div>
                </div>
                <div id="upload-bldg-report-modal" class="modal hidden">
                    <div class="modal-overlay"></div>
                    <div class="modal-content">
                        <div class="modal-header-row">
                            <h3>Insert Past Building Report Datas</h3>
                            <button id="close-upload-bldg-modal-btn" class="modal-close-btn" title="Close">&times;</button>
                        </div>
                        <div class="modal-body">
                            <div class="upload-drop-zone" id="upload-drop-zone" style="border: 2px dashed #cbd5e1; border-radius: 8px; padding: 40px; text-align: center; color: #64748b; background: #f8fafc; cursor: pointer; transition: border-color 0.2s;">
                                <p style="margin: 0 0 8px; font-size: 16px; font-weight: 500;">Drag & drop your file here</p>
                                <span style="display: block; margin-bottom: 12px; font-size: 14px;">or</span>
                                <input type="file" id="upload-file-input" hidden />
                                <button type="button" class="btn-choose-file" id="choose-file-btn" style="padding: 8px 16px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-size: 14px;">Choose File</button>
                            </div>
                            <div class="modal-actions-row" style="margin-top: 16px; display: flex; gap: 12px; justify-content: flex-end;">
                                <button id="download-template-btn" class="btn-secondary">Download Template</button>
                                <button id="save-bldg-report-btn" class="btn-primary">Save</button>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="mass-vaccination-modal" class="modal hidden">
                    <div class="modal-content daily-layer-modal" style="width: 98vw !important; max-width: 1900px !important;">
                        <div class="modal-header-row">
                            <h3>Mass Vaccination</h3>
                            <button id="close-mass-vaccination-modal-btn" class="modal-close-btn" title="Close">&times;</button>
                        </div>
                        <div class="daily-layer-body" style="padding: 16px 0 0 0; overflow-x: visible !important;">
                            <div class="modal-field" style="margin-bottom: 12px;">
                                <label for="mass-vacc-search">Search Active Buildings</label>
                                <div style="display: flex; gap: 8px; align-items: center;">
                                    <input type="text" id="mass-vacc-search" class="modal-select" placeholder="Type building name..." style="flex: 1;" />
                                    <button type="button" id="mass-vacc-add-all" class="btn-primary" style="padding: 6px 14px; font-size: 12px; white-space: nowrap;">Add all Buildings</button>
                                </div>
                            </div>
                            <div id="mass-vacc-search-results" style="max-height: 220px; overflow-y: auto; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; display: none; z-index: 1001; position: relative;"></div>
                            <div style="margin-top: 14px;">
                                <div class="table-wrap" style="overflow-x: auto;">
                                    <table class="data-table product-table" id="mass-vacc-table">
                                        <thead>
                                                <tr>
                                                    <th>Last Vaccination</th>
                                                    <th>Vaccine</th>
                                                    <th>Qty</th>
                                                    <th>Unit</th>
                                                    <th>Last Water (in Liters)</th>
                                                    <th>Blue (Pcs)</th>
                                                    <th>Last Time (Finish Mixing)</th>
                                                    <th>Last Time (at the End)</th>
                                                    <th>Last Time (Empty)</th>
                                                    <th>Gap Weeks</th>
                                                    <th>Building_name</th>
                                                    <th>Date</th>
                                                    <th>Vaccine</th>
                                                    <th>Qty</th>
                                                    <th>Unit</th>
                                                    <th>Water (in Liters)</th>
                                                    <th>Blue (Pcs)</th>
                                                    <th>Time (Finish Mixing)</th>
                                                    <th>Time (at the End)</th>
                                                    <th>Time (Empty)</th>
                                                    <th>Action</th>
                                                </tr>
                                        </thead>
                                        <tbody id="mass-vacc-table-body"></tbody>
                                    </table>
                                </div>
                            </div>
                            <div class="modal-tab-actions" style="justify-content: flex-end; margin-top: 14px;">
                                <button id="save-mass-vaccination-btn" class="btn-primary">Save</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
                <div id="mass-vacc-edit-modal" class="modal hidden">
                    <div class="modal-content daily-layer-modal" style="width: 900px; max-width: 90vw;">
                        <div class="modal-header-row">
                            <h3>Edit Mass Vaccination</h3>
                            <button id="close-mass-vacc-edit-modal-btn" class="modal-close-btn" title="Close">&times;</button>
                        </div>
                        <div class="daily-layer-body" style="padding: 16px;">
                            <div class="modal-field">
                                <label>ID</label>
                                <input type="text" id="edit-mass-vacc-id" class="modal-select" readonly />
                            </div>
                            <div class="modal-field">
                                <label>Building</label>
                                <input type="text" id="edit-mass-vacc-building" class="modal-select" readonly />
                            </div>
                            <div class="modal-field">
                                <label>Date</label>
                                <input type="date" id="edit-mass-vacc-date" class="modal-select" />
                            </div>
                            <div class="modal-field">
                                <label>Vaccine</label>
                                <input type="text" id="edit-mass-vacc-vaccine" class="modal-select" placeholder="Vaccine" />
                            </div>
                            <div class="modal-field">
                                <label>Qty</label>
                                <input type="text" id="edit-mass-vacc-qty" class="modal-select" placeholder="Qty" />
                            </div>
                            <div class="modal-field">
                                <label>Unit</label>
                                <input type="text" id="edit-mass-vacc-unit" class="modal-select" placeholder="Unit" />
                            </div>
                            <div class="modal-field">
                                <label>Water (Liters)</label>
                                <input type="text" id="edit-mass-vacc-water" class="modal-select" placeholder="Water" />
                            </div>
                            <div class="modal-field">
                                <label>Blue (Pcs)</label>
                                <input type="text" id="edit-mass-vacc-blue" class="modal-select" placeholder="Blue" />
                            </div>
                            <div class="modal-field">
                                <label>Time (Finish Mixing)</label>
                                <input type="time" id="edit-mass-vacc-time-finish" class="modal-select" />
                            </div>
                            <div class="modal-field">
                                <label>Time (at the End)</label>
                                <input type="time" id="edit-mass-vacc-time-end" class="modal-select" />
                            </div>
                            <div class="modal-field">
                                <label>Time (Empty)</label>
                                <input type="time" id="edit-mass-vacc-time-empty" class="modal-select" />
                            </div>
                        </div>
                        <div class="modal-tab-actions" style="justify-content: flex-end; margin-top: 14px;">
                            <button id="save-mass-vacc-edit-btn" class="btn-primary">Save Changes</button>
                        </div>
                    </div>
                </div>
        `;

        const addRemoveModal = document.getElementById('add-remove-building-modal');
        const closeAddRemoveModal = () => setModalVisibility(addRemoveModal, false);
        const getNextBuildingId = async () => {
            try {
                const res = await fetch('/api/layer-buildings-reports/buildings/next-id', { headers: getAuthHeaders() });
                if (res.ok) {
                    const data = await res.json();
                    return data.building_id || 'BldgID-001';
                }
            } catch (err) {
                console.error('Failed to get next building ID', err);
            }
            return 'BldgID-001';
        };
        const switchAddRemoveTab = (tab) => {
            if (!addRemoveModal) return;
            addRemoveModal.querySelectorAll('.modal-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
            const tabAdd = document.getElementById('tab-add');
            const tabRemove = document.getElementById('tab-remove');
            if (tabAdd) tabAdd.classList.toggle('hidden', tab !== 'add');
            if (tabRemove) tabRemove.classList.toggle('hidden', tab !== 'remove');
        };
        document.getElementById('add-remove-building-btn').onclick = async (e) => {
            e.preventDefault();
            e.stopPropagation();
            openExclusiveModal('add-remove-building-modal');
            switchAddRemoveTab('add');
            try {
                const nextId = await getNextBuildingId();
                const idEl = document.getElementById('new-building-id');
                const nameEl = document.getElementById('new-building-name');
                const statusEl = document.getElementById('new-building-status');
                if (idEl) idEl.value = nextId;
                if (nameEl) nameEl.value = '';
                if (statusEl) statusEl.value = 'Active';
            } catch (err) {
                console.error('Add/remove building button error:', err);
                alert('Error: ' + err.message);
            }
        };
        document.getElementById('close-addremove-modal-btn').onclick = closeAddRemoveModal;
        if (addRemoveModal) {
            addRemoveModal.querySelectorAll('.modal-tab').forEach(tab => {
            tab.onclick = async () => {
                await switchAddRemoveTab(tab.dataset.tab);
                if (tab.dataset.tab === 'remove') {
                    const select = document.getElementById('remove-building-select');
                    try {
                        const res = await fetch('/api/layer-buildings-reports/buildings/active', { headers: getAuthHeaders() });
                        if (res.ok) {
                            const buildings = await res.json();
                            select.innerHTML = '<option value="">Select Building</option>';
                            buildings.forEach(b => {
                                const option = document.createElement('option');
                                option.value = b.building_id;
                                option.textContent = b.building_name;
                                select.appendChild(option);
                        });
                        }
                    } catch (err) {
                        console.error('Failed to load buildings', err);
                    }
                }
            };
        });
        }
        document.getElementById('save-new-building-btn').onclick = async () => {
            const buildingId = document.getElementById('new-building-id').value;
            const buildingName = document.getElementById('new-building-name').value.trim();
            const dateOfArrival = document.getElementById('new-building-date-arrival').value;
            const ageOfArrival = document.getElementById('new-building-age-arrival').value.trim();
            const totalPopulation = document.getElementById('new-building-total-population').value.replace(/,/g, '').trim();
            const status = document.getElementById('new-building-status').value;
            if (!buildingName) { alert('Please enter a building name.'); return; }
            try {
                const res = await fetch('/api/layer-buildings-reports/buildings', {
                    method: 'POST',
                    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                    body: JSON.stringify({ building_id: buildingId, building_name: buildingName, date_of_arrival: dateOfArrival || null, age_of_arrival: ageOfArrival || null, total_population: totalPopulation || null, status })
                });
                if (!res.ok) {
                    const errData = await res.json().catch(() => ({}));
                    throw new Error(errData.error || 'Failed to save building');
                }
                alert('Building saved successfully');
                document.getElementById('new-building-name').value = '';
                document.getElementById('new-building-date-arrival').value = '';
                document.getElementById('new-building-age-arrival').value = '';
                document.getElementById('new-building-total-population').value = '';
                closeAddRemoveModal();
                loadBuildingsTable();
        (async () => {
            try {
                const res = await fetch('/api/layer-buildings-reports/buildings/active', { headers: getAuthHeaders() });
                if (!res.ok) return;
                const buildings = await res.json();
                const tbody = document.getElementById('culling-buildings-body');
                if (!tbody) return;
                tbody.innerHTML = buildings.map(b => `
                    <tr>
                        <td>${b.building_name || ''}</td>
                        <td>${(b.date_of_arrival || '').toString().slice(0,10)}</td>
                        <td>${b.age_of_arrival || ''}</td>
                        <td>${b.total_population ? Number(b.total_population).toLocaleString('en-US') : ''}</td>
                        <td><input type="text" class="culling-age-input" placeholder="XXX-XX" maxlength="6" oninput="formatCullingAge(this)" style="border-radius: 4px; width: 80px; text-align: center; font-size: 12px;" /></td>
                        <td></td>
                        <td><input type="date" style="border-radius: 4px; width: 120px; color: #000; font-size: 12px;" /></td>
                        <td><select class="rtl-company-select" style="border-radius: 4px; width: 160px; font-size: 12px;"></select></td>
                        <td><button type="button" class="culling-save-btn" style="border:none;background:none;cursor:pointer;" title="Save">&#128190;</button></td>
                    </tr>
                `).join('');
            } catch (e) {}
        })();
            } catch (err) {
                alert('Error: ' + err.message);
            }
        };
        document.getElementById('save-remove-building-btn').onclick = async () => {
            const buildingId = document.getElementById('remove-building-select').value;
            const status = document.getElementById('remove-building-status').value;
            if (!buildingId) { alert('Please select a building.'); return; }
            try {
                const res = await fetch(`/api/layer-buildings-reports/buildings/${encodeURIComponent(buildingId)}`, {
                    method: 'PUT',
                    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status })
                });
                if (!res.ok) {
                    const errData = await res.json().catch(() => ({}));
                    throw new Error(errData.error || 'Failed to update building');
                }
                alert('Building updated successfully');
                closeAddRemoveModal();
                loadBuildingsTable();
        (async () => {
            try {
                const res = await fetch('/api/layer-buildings-reports/buildings/active', { headers: getAuthHeaders() });
                if (!res.ok) return;
                const buildings = await res.json();
                const tbody = document.getElementById('culling-buildings-body');
                if (!tbody) return;
                tbody.innerHTML = buildings.map(b => `
                    <tr>
                        <td>${b.building_name || ''}</td>
                        <td>${(b.date_of_arrival || '').toString().slice(0,10)}</td>
                        <td>${b.age_of_arrival || ''}</td>
                        <td>${b.total_population ? Number(b.total_population).toLocaleString('en-US') : ''}</td>
                        <td><input type="text" class="culling-age-input" placeholder="XXX-XX" maxlength="6" oninput="formatCullingAge(this)" style="border-radius: 4px; width: 80px; text-align: center; font-size: 12px;" /></td>
                        <td></td>
                        <td><input type="date" style="border-radius: 4px; width: 120px; color: #000; font-size: 12px;" /></td>
                        <td><select class="rtl-company-select" style="border-radius: 4px; width: 160px; font-size: 12px;"></select></td>
                        <td><button type="button" class="culling-save-btn" style="border:none;background:none;cursor:pointer;" title="Save">&#128190;</button></td>
                    </tr>
                `).join('');
            } catch (e) {}
        })();
            } catch (err) {
                alert('Error: ' + err.message);
            }
        };
        const layerModal = document.getElementById('building-modal');
        const MODAL_IDS = [
            'building-modal',
            'add-remove-building-modal',
            'upload-bldg-report-modal',
            'mass-vaccination-modal',
            'mortality-info-modal',
            'electric-info-modal',
            'water-info-modal',
            'production-info-modal',
        ];

        function setModalVisibility(modalOrId, isOpen) {
            const modal = typeof modalOrId === 'string'
                ? document.getElementById(modalOrId)
                : modalOrId;
            if (!modal) return;
            if (!isOpen) {
                const active = document.activeElement;
                if (active && modal.contains(active)) active.blur();
            }
            modal.classList.toggle('hidden', !isOpen);
            modal.hidden = !isOpen;
            if (isOpen) {
                modal.removeAttribute('aria-hidden');
                modal.style.setProperty('display', 'flex', 'important');
                modal.style.setProperty('z-index', '9999');
            } else {
                modal.setAttribute('aria-hidden', 'true');
                modal.style.removeProperty('display');
                modal.style.removeProperty('z-index');
            }
        }

        function openExclusiveModal(targetId) {
            MODAL_IDS.forEach((id) => {
                const modal = document.getElementById(id);
                if (modal && id === targetId && modal.parentElement !== document.body) {
                    document.body.appendChild(modal);
                }
                setModalVisibility(id, id === targetId);
            });
        }

        function bindModalButton(btnId, modalId, onBeforeOpen) {
            const btn = document.getElementById(btnId);
            if (!btn) {
                console.warn('[LayerBuildings] Missing button:', btnId);
                return;
            }
            btn.onclick = async (e) => {
                e.preventDefault();
                e.stopPropagation();
                openExclusiveModal(modalId);
                if (typeof onBeforeOpen === 'function') {
                    await onBeforeOpen(e);
                }
            };
        }

        function closeAllModals() {
            MODAL_IDS.forEach((id) => setModalVisibility(id, false));
        };
        const reportBuildingSelect = document.getElementById('report-building-select');
        const reportDateInput = document.getElementById('report-date');

        const toIsoDate = (value) => {
            if (!value) return '';
            const trimmed = value.toString().trim();
            if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
            const match = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
            if (match) return `${match[3]}-${match[1].padStart(2, '0')}-${match[2].padStart(2, '0')}`;
            return '';
        };

        const setPrevReadings = (electric, water, production) => {
            document.getElementById('prev-electric').value = electric || '-';
            document.getElementById('prev-water').value = water || '-';
            document.getElementById('prev-production').value = production || '-';
            updateConsumed();
        };

        const loadPreviousReadings = async (buildingId, date) => {
            if (!buildingId) {
                setPrevReadings('', '', '');
                return;
            }
            setPrevReadings('', '', '');
            const isoDate = toIsoDate(date);
            try {
                const query = isoDate ? `?date=${encodeURIComponent(isoDate)}` : '';
                const res = await fetch(`/api/layer-buildings-reports/previous/${encodeURIComponent(buildingId)}${query}`, { headers: getAuthHeaders() });
                if (!res.ok) {
                    setPrevReadings('-', '-', '-');
                    return;
                }
                const report = await res.json();
                setPrevReadings(report.electricity_reading, report.water_reading, report.production_reading);
            } catch (err) {
                console.error('Failed to load previous readings', err);
                setPrevReadings('-', '-', '-');
            }
        };

        const loadActiveBuildings = async () => {
            reportBuildingSelect.innerHTML = '<option value="">Loading buildings...</option>';
            try {
                const res = await fetch('/api/layer-buildings-reports/buildings/active', { headers: getAuthHeaders() });
                if (!res.ok) throw new Error('Failed to load buildings');
                const buildings = await res.json();
                if (!Array.isArray(buildings) || buildings.length === 0) {
                    reportBuildingSelect.innerHTML = '<option value="">No active buildings</option>';
                    return;
                }
                reportBuildingSelect.innerHTML = buildings.map(b => {
                    const id = b.building_id || b.id || '';
                    const name = b.building_name || id;
                    return `<option value="${id}">${name}</option>`;
                }).join('');
                reportBuildingSelect.selectedIndex = 0;
                await loadPreviousReadings(reportBuildingSelect.value, reportDateInput ? reportDateInput.value : '');
            } catch (err) {
                console.error('Failed to load active buildings', err);
                reportBuildingSelect.innerHTML = '<option value="">Failed to load buildings</option>';
            }
        };

        const closeLayerModal = () => setModalVisibility(layerModal, false);

        const closeMortalityInfoModal = () => setModalVisibility(document.getElementById('mortality-info-modal'), false);
        document.getElementById('close-mortality-info-modal-btn').onclick = closeMortalityInfoModal;

        const closeElectricInfoModal = () => setModalVisibility(document.getElementById('electric-info-modal'), false);
        document.getElementById('close-electric-info-modal-btn').onclick = closeElectricInfoModal;

        const closeWaterInfoModal = () => setModalVisibility(document.getElementById('water-info-modal'), false);
        document.getElementById('close-water-info-modal-btn').onclick = closeWaterInfoModal;

        const closeProductionInfoModal = () => setModalVisibility(document.getElementById('production-info-modal'), false);
        document.getElementById('close-production-info-modal-btn').onclick = closeProductionInfoModal;

        const toMortalityTotal = (r) => ['morta_normal', 'morta_sipon', 'morta_prolapse', 'morta_others', 'morta_culled']
            .reduce((sum, key) => sum + (Number(r[key]) || 0), 0);

        const loadMortalityInfoTable = async () => {
            const tableBody = document.getElementById('mortality-info-body');
            const theadRow = document.querySelector('#mortality-info-table thead tr');
            if (!tableBody || !theadRow) return;
            try {
                const [buildingsRes, reportsRes] = await Promise.all([
                    fetch('/api/layer-buildings-reports/buildings/active', { headers: getAuthHeaders() }),
                    fetch('/api/layer-buildings-reports', { headers: getAuthHeaders() }),
                ]);
                const buildings = buildingsRes.ok ? await buildingsRes.json() : [];
                const reports = reportsRes.ok ? await reportsRes.json() : [];
                if (!Array.isArray(buildings) || buildings.length === 0) {
                    tableBody.innerHTML = '<tr><td colspan="16" style="text-align:center; padding: 20px;">No active buildings</td></tr>';
                    return;
                }
                const today = new Date();
                const dates = [];
                for (let i = 14; i >= 0; i--) {
                    const d = new Date(today);
                    d.setDate(today.getDate() - i);
                    dates.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
                }
                const normalizeDate = (val) => {
                    const dt = new Date(val);
                    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
                };
                const reportsByKey = {};
                (reports || []).forEach(r => {
                    const d = normalizeDate(r.date);
                    const bid = String(r.building_id);
                    if (!reportsByKey[bid]) reportsByKey[bid] = {};
                    reportsByKey[bid][d] = toMortalityTotal(r);
                });
                while (theadRow.children.length > 1) theadRow.removeChild(theadRow.lastChild);
                dates.forEach(d => {
                    const th = document.createElement('th');
                    const dateObj = new Date(d + 'T00:00:00');
                    th.textContent = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                    theadRow.appendChild(th);
                });
                const totals = dates.map(() => 0);
                const rows = buildings.map(b => {
                    const bid = String(b.building_id || b.id);
                    const name = b.building_name || bid;
                    const cells = dates.map((d, i) => {
                        const v = reportsByKey[bid] && reportsByKey[bid][d] ? reportsByKey[bid][d] : 0;
                        totals[i] += v;
                        return `<td>${v}</td>`;
                    }).join('');
                    return `<tr><td style="font-weight: 600;">${name}</td>${cells}</tr>`;
                }).join('');
                tableBody.innerHTML = rows + `<tfoot><tr class="info-totals-row"><td style="font-weight: 700;">Total</td>${totals.map(t => `<td>${t}</td>`).join('')}</tr></tfoot>`;
            } catch (err) {
                console.error('Failed to load mortality info table', err);
                tableBody.innerHTML = '<tr><td colspan="16" style="text-align:center; padding: 20px; color: #e74c3c;">Failed to load data</td></tr>';
            }
        };

        const loadElectricInfoTable = async () => {
            const tableBody = document.getElementById('electric-info-body');
            const theadRow = document.querySelector('#electric-info-table thead tr');
            if (!tableBody || !theadRow) return;
            try {
                const [buildingsRes, reportsRes] = await Promise.all([
                    fetch('/api/layer-buildings-reports/buildings/active', { headers: getAuthHeaders() }),
                    fetch('/api/layer-buildings-reports', { headers: getAuthHeaders() }),
                ]);
                const buildings = buildingsRes.ok ? await buildingsRes.json() : [];
                const reports = reportsRes.ok ? await reportsRes.json() : [];
                if (!Array.isArray(buildings) || buildings.length === 0) {
                    tableBody.innerHTML = '<tr><td colspan="16" style="text-align:center; padding: 20px;">No active buildings</td></tr>';
                    return;
                }
                const today = new Date();
                const dates = [];
                for (let i = 14; i >= 0; i--) {
                    const d = new Date(today);
                    d.setDate(today.getDate() - i);
                    dates.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
                }
                const normalizeDate = (val) => {
                    const dt = new Date(val);
                    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
                };
                const reportsByKey = {};
                (reports || []).forEach(r => {
                    const d = normalizeDate(r.date);
                    const bid = String(r.building_id);
                    if (!reportsByKey[bid]) reportsByKey[bid] = {};
                    reportsByKey[bid][d] = Number(r.actual_electric_consumption) || 0;
                });
                while (theadRow.children.length > 1) theadRow.removeChild(theadRow.lastChild);
                dates.forEach(d => {
                    const th = document.createElement('th');
                    const dateObj = new Date(d + 'T00:00:00');
                    th.textContent = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                    theadRow.appendChild(th);
                });
                const totals = dates.map(() => 0);
                const rows = buildings.map(b => {
                    const bid = String(b.building_id || b.id);
                    const name = b.building_name || bid;
                    const cells = dates.map((d, i) => {
                        const v = reportsByKey[bid] && reportsByKey[bid][d] ? reportsByKey[bid][d] : 0;
                        totals[i] += v;
                        return `<td>${Number(v).toFixed(2)}</td>`;
                    }).join('');
                    return `<tr><td style="font-weight: 600;">${name}</td>${cells}</tr>`;
                }).join('');
                tableBody.innerHTML = rows + `<tfoot><tr class="info-totals-row"><td style="font-weight: 700;">Total</td>${totals.map(t => `<td>${Number(t).toFixed(2)}</td>`).join('')}</tr></tfoot>`;
            } catch (err) {
                console.error('Failed to load electric info table', err);
                tableBody.innerHTML = '<tr><td colspan="16" style="text-align:center; padding: 20px; color: #e74c3c;">Failed to load data</td></tr>';
            }
        };

        const loadWaterInfoTable = async () => {
            const tableBody = document.getElementById('water-info-body');
            const theadRow = document.querySelector('#water-info-table thead tr');
            if (!tableBody || !theadRow) return;
            try {
                const [buildingsRes, reportsRes] = await Promise.all([
                    fetch('/api/layer-buildings-reports/buildings/active', { headers: getAuthHeaders() }),
                    fetch('/api/layer-buildings-reports', { headers: getAuthHeaders() }),
                ]);
                const buildings = buildingsRes.ok ? await buildingsRes.json() : [];
                const reports = reportsRes.ok ? await reportsRes.json() : [];
                if (!Array.isArray(buildings) || buildings.length === 0) {
                    tableBody.innerHTML = '<tr><td colspan="16" style="text-align:center; padding: 20px;">No active buildings</td></tr>';
                    return;
                }
                const today = new Date();
                const dates = [];
                for (let i = 14; i >= 0; i--) {
                    const d = new Date(today);
                    d.setDate(today.getDate() - i);
                    dates.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
                }
                const normalizeDate = (val) => {
                    const dt = new Date(val);
                    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
                };
                const reportsByKey = {};
                (reports || []).forEach(r => {
                    const d = normalizeDate(r.date);
                    const bid = String(r.building_id);
                    if (!reportsByKey[bid]) reportsByKey[bid] = {};
                    reportsByKey[bid][d] = Number(r.actual_water_consumption) || 0;
                });
                while (theadRow.children.length > 1) theadRow.removeChild(theadRow.lastChild);
                dates.forEach(d => {
                    const th = document.createElement('th');
                    const dateObj = new Date(d + 'T00:00:00');
                    th.textContent = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                    theadRow.appendChild(th);
                });
                const totals = dates.map(() => 0);
                const rows = buildings.map(b => {
                    const bid = String(b.building_id || b.id);
                    const name = b.building_name || bid;
                    const cells = dates.map((d, i) => {
                        const v = reportsByKey[bid] && reportsByKey[bid][d] ? reportsByKey[bid][d] : 0;
                        totals[i] += v;
                        return `<td>${Number(v).toFixed(2)}</td>`;
                    }).join('');
                    return `<tr><td style="font-weight: 600;">${name}</td>${cells}</tr>`;
                }).join('');
                tableBody.innerHTML = rows + `<tfoot><tr class="info-totals-row"><td style="font-weight: 700;">Total</td>${totals.map(t => `<td>${Number(t).toFixed(2)}</td>`).join('')}</tr></tfoot>`;
            } catch (err) {
                console.error('Failed to load water info table', err);
                tableBody.innerHTML = '<tr><td colspan="16" style="text-align:center; padding: 20px; color: #e74c3c;">Failed to load data</td></tr>';
            }
        };

        const loadProductionInfoTable = async () => {
            const tableBody = document.getElementById('production-info-body');
            const theadRow = document.querySelector('#production-info-table thead tr');
            if (!tableBody || !theadRow) return;
            try {
                const [buildingsRes, reportsRes] = await Promise.all([
                    fetch('/api/layer-buildings-reports/buildings/active', { headers: getAuthHeaders() }),
                    fetch('/api/layer-buildings-reports', { headers: getAuthHeaders() }),
                ]);
                const buildings = buildingsRes.ok ? await buildingsRes.json() : [];
                const reports = reportsRes.ok ? await reportsRes.json() : [];
                if (!Array.isArray(buildings) || buildings.length === 0) {
                    tableBody.innerHTML = '<tr><td colspan="16" style="text-align:center; padding: 20px;">No active buildings</td></tr>';
                    return;
                }
                const today = new Date();
                const dates = [];
                for (let i = 14; i >= 0; i--) {
                    const d = new Date(today);
                    d.setDate(today.getDate() - i);
                    dates.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
                }
                const normalizeDate = (val) => {
                    const dt = new Date(val);
                    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
                };
                const reportsByKey = {};
                (reports || []).forEach(r => {
                    const d = normalizeDate(r.date);
                    const bid = String(r.building_id);
                    if (!reportsByKey[bid]) reportsByKey[bid] = {};
                    reportsByKey[bid][d] = Number(r.production_reading) || 0;
                });
                while (theadRow.children.length > 1) theadRow.removeChild(theadRow.lastChild);
                dates.forEach(d => {
                    const th = document.createElement('th');
                    const dateObj = new Date(d + 'T00:00:00');
                    th.textContent = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                    theadRow.appendChild(th);
                });
                const totals = dates.map(() => 0);
                const rows = buildings.map(b => {
                    const bid = String(b.building_id || b.id);
                    const name = b.building_name || bid;
                    const cells = dates.map((d, i) => {
                        const v = reportsByKey[bid] && reportsByKey[bid][d] ? reportsByKey[bid][d] : 0;
                        totals[i] += v;
                        return `<td>${v}</td>`;
                    }).join('');
                    return `<tr><td style="font-weight: 600;">${name}</td>${cells}</tr>`;
                }).join('');
                tableBody.innerHTML = rows + `<tfoot><tr class="info-totals-row"><td style="font-weight: 700;">Total</td>${totals.map(t => `<td>${t}</td>`).join('')}</tr></tfoot>`;
            } catch (err) {
                console.error('Failed to load production info table', err);
                tableBody.innerHTML = '<tr><td colspan="16" style="text-align:center; padding: 20px; color: #e74c3c;">Failed to load data</td></tr>';
            }
        };

        document.getElementById('open-building-modal').onclick = async () => {
            openExclusiveModal('building-modal');
            resetLayerModal();
            medCountSelect.value = '1';
            renderMedicationBlocks(1);
            await loadMedicationOptions();
            renderMedicationBlocks(1);
            await loadActiveBuildings();
        };
        document.getElementById('print-monthly-report-btn').onclick = () => {
            switchTab('operations-layer-print-monthly');
        };
        document.getElementById('close-building-modal-btn').onclick = closeLayerModal;
        reportBuildingSelect.onchange = () => loadPreviousReadings(reportBuildingSelect.value, reportDateInput.value);
        if (reportDateInput) reportDateInput.onchange = () => loadPreviousReadings(reportBuildingSelect.value, reportDateInput.value);
        const updateConsumed = () => {
            const prevE = parseFloat(String(document.getElementById('prev-electric').value || '').replace(/,/g, ''));
            const todayE = parseFloat(String(document.getElementById('electric-today').value || '').replace(/,/g, ''));
            const consumedE = (!isNaN(prevE) && !isNaN(todayE)) ? (todayE - prevE) : '';
            document.getElementById('electric-consumed').value = consumedE === '' ? '' : consumedE;
            const prevW = parseFloat(String(document.getElementById('prev-water').value || '').replace(/,/g, ''));
            const todayW = parseFloat(String(document.getElementById('water-today').value || '').replace(/,/g, ''));
            const consumedW = (!isNaN(prevW) && !isNaN(todayW)) ? (todayW - prevW) : '';
            document.getElementById('water-consumed').value = consumedW === '' ? '' : consumedW;
        };
        document.getElementById('electric-today').addEventListener('input', updateConsumed);
        document.getElementById('water-today').addEventListener('input', updateConsumed);
        document.getElementById('prev-electric').addEventListener('change', updateConsumed);
        document.getElementById('prev-water').addEventListener('change', updateConsumed);
        const escapeHtml = (value) => String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');

        let medicationOptions = [];
        let medicationGroups = [];
        let medicationOptionsLoaded = false;

        const loadMedicationOptions = async () => {
            try {
                const res = await fetch('/api/vet-products', { headers: getAuthHeaders() });
                if (!res.ok) throw new Error('Failed to load medications');
                const products = await res.json();
                const grouped = new Map();
                (products || [])
                    .filter(p => (p.status || '').toLowerCase() === 'active')
                    .forEach(p => {
                        const category = p.category || 'Uncategorized';
                        const item = p.item || 'Unnamed item';
                        const generic = p.generic_name || '';
                        const label = generic ? `${item} - ${generic}` : item;
                        if (!grouped.has(category)) grouped.set(category, []);
                        grouped.get(category).push({ value: label, label });
                    });
                medicationGroups = Array.from(grouped.entries())
                    .sort((a, b) => a[0].localeCompare(b[0]))
                    .map(([category, items]) => ({
                        category,
                        items: items.sort((a, b) => a.label.localeCompare(b.label))
                    }));
                medicationOptions = medicationGroups.flatMap(group =>
                    group.items.map(item => ({ ...item, category: group.category }))
                );
                medicationOptionsLoaded = true;
            } catch (err) {
                console.error('Failed to load medication options', err);
                medicationOptions = [];
                medicationOptionsLoaded = false;
            }
        };

        const renderMedicationBlocks = (count) => {
            const container = document.getElementById('medication-entries');
            let html = '';
            for (let i = 0; i < count; i++) {
                let opts = '<option value="">Select medication</option>';
                if (medicationOptionsLoaded) {
                    opts += medicationGroups.map(group =>
                        `<optgroup label="${escapeHtml(group.category)}">${group.items.map(o =>
                            `<option value="${escapeHtml(o.value)}">${escapeHtml(o.label)}</option>`
                        ).join('')}</optgroup>`
                    ).join('');
                } else {
                    opts += '<option value="" disabled>Loading medications...</option>';
                }
                html += `
                    <div class="med-block">
                        <div class="modal-field med-field">
                            <label for="medication-select-${i}">Medication ${i + 1}</label>
                            <select class="modal-select" id="medication-select-${i}">
                                <option value="">Select medication</option>
                                ${opts}
                            </select>
                        </div>
                        <div class="modal-field med-field">
                            <label>Quantity</label>
                            <div class="dual-input">
                                <input type="text" id="med-quantity-${i}" placeholder="0" />
                                <select class="modal-select" id="med-unit-${i}">
                                    <option value="g">grams</option>
                                    <option value="ml">ml</option>
                                </select>
                            </div>
                        </div>
                        <div class="modal-field med-field">
                            <label for="med-water-ratio-${i}">Water ratio</label>
                            <div class="dual-input">
                                <input type="text" id="med-water-ratio-${i}" placeholder="0" />
                                <span class="unit-label">liters</span>
                            </div>
                        </div>
                        <div class="modal-field med-field">
                            <label for="med-time-finish-${i}">Time start / Time finish</label>
                            <div class="dual-input">
                                <input type="time" id="med-time-start-${i}" placeholder="Start" />
                                <input type="time" id="med-time-finish-${i}" placeholder="Finish" />
                            </div>
                        </div>
                    </div>`;
            }
            container.innerHTML = html;
        };
        const medCountSelect = document.getElementById('med-count');
        medCountSelect.onchange = () => renderMedicationBlocks(parseInt(medCountSelect.value, 10));
        const collectReportData = () => {
            const medCount = parseInt(document.getElementById('med-count').value, 10);
            const medications = [];
            for (let i = 0; i < medCount; i++) {
                const type = document.getElementById('medication-select-' + i).value;
                if (!type) continue;
                medications.push({
                    type,
                    quantity: document.getElementById('med-quantity-' + i).value.trim(),
                    unit: document.getElementById('med-unit-' + i).value,
                    water_ratio: document.getElementById('med-water-ratio-' + i).value.trim(),
                    time_start: document.getElementById('med-time-start-' + i).value,
                    time_finish: document.getElementById('med-time-finish-' + i).value
                });
            }
            return {
                building_id: reportBuildingSelect.value,
                date: reportDateInput.value,
                mortalities: {
                    normal: document.getElementById('mort-normal').value.trim(),
                    sipon: document.getElementById('mort-sipon').value.trim(),
                    prolapse: document.getElementById('mort-prolapse').value.trim(),
                    others: document.getElementById('mort-others').value.trim(),
                    culled: document.getElementById('mort-culled').value.trim()
                },
                electricity_reading: document.getElementById('electric-today').value.trim(),
                water_reading: document.getElementById('water-today').value.trim(),
                production_reading: document.getElementById('production-today').value.trim(),
                medications
            };
        };

        const getBuildingName = (buildingId) => {
            const option = Array.from(reportBuildingSelect.options).find(o => o.value === String(buildingId));
            return option ? option.textContent.trim() : buildingId;
        };

        const checkExistingReport = async (buildingId, date) => {
            const res = await fetch(`/api/layer-buildings-reports/by-building-date/${encodeURIComponent(buildingId)}?date=${encodeURIComponent(date)}`, { headers: getAuthHeaders() });
            if (res.status === 404) return null;
            if (!res.ok) throw new Error('Failed to check for existing report');
            const data = await res.json();
            return data.exists ? data.report : null;
        };

        const openSaveConfirm = async () => {
            if (!reportBuildingSelect.value) {
                alert('Please select a building.');
                return;
            }
            if (!reportDateInput.value) {
                alert('Please select a date.');
                return;
            }
            if (parseInt(document.getElementById('med-count').value, 10) > 0 && !medicationOptionsLoaded) {
                alert('Medications are not loaded yet. Please try again.');
                return;
            }
            try {
                const existing = await checkExistingReport(reportBuildingSelect.value, reportDateInput.value);
                if (existing) {
                    alert(`A report for ${getBuildingName(reportBuildingSelect.value)} on ${reportDateInput.value} already exists. You can't save a duplicate.`);
                    return;
                }
            } catch (err) {
                console.error('Failed to check existing report', err);
                alert('Could not verify whether this report already exists. Please try again.');
                return;
            }
            const data = collectReportData();
            const mortalityKeys = ['normal', 'sipon', 'prolapse', 'others', 'culled'];
            if (mortalityKeys.some(key => !/^\d*$/.test(data.mortalities[key]))) {
                alert('Mortality values must be whole numbers (or empty).');
                return;
            }
            const mortalityTotal = ['normal', 'sipon', 'prolapse', 'others', 'culled']
                .reduce((sum, key) => sum + (Number(data.mortalities[key]) || 0), 0);
            const medicationSummary = data.medications.length
                ? data.medications.map(m => `${escapeHtml(m.type)}${m.quantity ? ` (${escapeHtml(m.quantity)} ${escapeHtml(m.unit)})` : ''}`).join(', ')
                : 'None';
            document.getElementById('layer-save-summary').innerHTML = `
                <div><strong>Building:</strong> ${escapeHtml(getBuildingName(data.building_id))} (${escapeHtml(data.building_id)})</div>
                <div><strong>Date:</strong> ${escapeHtml(data.date)}</div>
                <div><strong>Mortality:</strong> Normal ${escapeHtml(data.mortalities.normal)} · Sipon ${escapeHtml(data.mortalities.sipon)} · Prolapse ${escapeHtml(data.mortalities.prolapse)} · Others ${escapeHtml(data.mortalities.others)} · Culled ${escapeHtml(data.mortalities.culled)} (Total ${mortalityTotal})</div>
                <div><strong>Electricity:</strong> ${escapeHtml(data.electricity_reading || '-')} KWH</div>
                <div><strong>Water:</strong> ${escapeHtml(data.water_reading || '-')} Liters</div>
                <div><strong>Production:</strong> ${escapeHtml(data.production_reading || '-')} Pcs</div>
                <div><strong>Medications:</strong> ${medicationSummary}</div>
            `;
            document.getElementById('layer-save-confirm-modal').classList.remove('hidden');
        };

        const submitReport = async () => {
            const data = collectReportData();
            const prevElec = parseFloat(String(document.getElementById('prev-electric').value || '').replace(/,/g, ''));
            const prevWater = parseFloat(String(document.getElementById('prev-water').value || '').replace(/,/g, ''));
            const todayElec = parseFloat(String(data.electricity_reading || '').replace(/,/g, ''));
            const todayWater = parseFloat(String(data.water_reading || '').replace(/,/g, ''));
            if (!isNaN(prevElec) && prevElec !== 0 && !isNaN(todayElec) && todayElec < prevElec) {
                throw new Error('Today electricity reading cannot be less than previous reading');
            }
            if (!isNaN(prevWater) && prevWater !== 0 && !isNaN(todayWater) && todayWater < prevWater) {
                throw new Error('Today water reading cannot be less than previous reading');
            }
            const res = await fetch('/api/layer-buildings-reports', {
                method: 'POST',
                headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    building_id: data.building_id,
                    date: data.date,
                    mortalities: data.mortalities,
                    electricity_reading: data.electricity_reading || null,
                    water_reading: data.water_reading || null,
                    production_reading: data.production_reading || null,
                    created_by: 'admin',
                    medications: data.medications
                })
            });
            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                throw new Error(errorData.error || 'Failed to save report');
            }
            return res.json();
        };

        const resetLayerModal = () => {
            ['mort-normal', 'mort-sipon', 'mort-prolapse', 'mort-others', 'mort-culled'].forEach(id => {
                document.getElementById(id).value = '';
            });
            document.getElementById('med-count').value = '0';
            renderMedicationBlocks(0);
            document.getElementById('electric-today').value = '';
            document.getElementById('water-today').value = '';
            document.getElementById('production-today').value = '';
            document.getElementById('electric-consumed').value = '';
            document.getElementById('water-consumed').value = '';
            setPrevReadings('', '', '');
            const today = new Date();
            reportDateInput.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
            loadActiveBuildings();
        };

        const loadLayerCards = async () => {
            try {
                const [reportsRes, buildingsRes] = await Promise.all([
                    fetch('/api/layer-buildings-reports', { headers: getAuthHeaders() }),
                    fetch('/api/layer-buildings-reports/buildings/active', { headers: getAuthHeaders() })
                ]);
                const reports = reportsRes.ok ? await reportsRes.json() : [];
                const buildings = buildingsRes.ok ? await buildingsRes.json() : [];
                const setCard = (id, value) => {
                    const el = document.getElementById(id);
                    if (el) el.textContent = value;
                };
                const toNumber = (value) => parseFloat(String(value || '0').replace(/,/g, '')) || 0;

                const reportsByBuilding = {};
                (reports || []).forEach(r => {
                    if (!reportsByBuilding[r.building_id]) reportsByBuilding[r.building_id] = [];
                    reportsByBuilding[r.building_id].push(r);
                });
                Object.values(reportsByBuilding).forEach(list => list.sort((a, b) => String(a.date).localeCompare(String(b.date))));
                const totalFlocks = (buildings || []).reduce((sum, b) => {
                    const list = reportsByBuilding[b.building_id] || [];
                    const totalPop = toNumber(b.total_population);
                    let cumulativeLoss = 0;
                    list.forEach(r => {
                        cumulativeLoss += ['morta_normal', 'morta_sipon', 'morta_prolapse', 'morta_others', 'morta_culled']
                            .reduce((inner, key) => inner + (Number(r[key]) || 0), 0);
                    });
                    const population = Math.max(totalPop - cumulativeLoss, 0);
                    return sum + population;
                }, 0);
                setCard('total-flocks-value', totalFlocks > 0 ? `${Math.round(totalFlocks).toLocaleString('en-US')} heads` : '-');

                const datedReports = (reports || []).filter(r => r && r.date);
                const latestDate = datedReports.reduce((latest, r) => {
                    const d = String(r.date).slice(0, 10);
                    return !latest || d > latest ? d : latest;
                }, '');
                const latestReports = datedReports.filter(r => String(r.date).slice(0, 10) === latestDate);

                const totalMortality = latestReports.reduce((sum, r) => sum + ['morta_normal', 'morta_sipon', 'morta_prolapse', 'morta_others', 'morta_culled']
                    .reduce((inner, key) => inner + (Number(r[key]) || 0), 0), 0);
                setCard('mortality-value', totalMortality > 0 ? `${totalMortality.toLocaleString('en-US')} heads` : '-');
                // yesterday mortality
                const sortedDates = [...new Set(datedReports.map(r => String(r.date).slice(0, 10)))].sort();
                const yesterdayDate = sortedDates.length > 1 ? sortedDates[sortedDates.length - 2] : '';
                const yesterdayReports = datedReports.filter(r => String(r.date).slice(0, 10) === yesterdayDate);
                const yesterdayMortality = yesterdayReports.reduce((sum, r) => sum + ['morta_normal', 'morta_sipon', 'morta_prolapse', 'morta_others', 'morta_culled']
                    .reduce((inner, key) => inner + (Number(r[key]) || 0), 0), 0);
                const trendEl = document.getElementById('mortality-trend');
                if (trendEl) {
                    if (yesterdayMortality > 0) {
                        const diff = totalMortality - yesterdayMortality;
                        const pct = Math.abs((diff / yesterdayMortality) * 100).toFixed(1);
                        if (diff > 0) {
                            trendEl.textContent = `▲ ${pct}%`;
                            trendEl.className = 'trend-up';
                            trendEl.style.color = '#e74c3c';
                        } else if (diff < 0) {
                            trendEl.textContent = `▼ ${pct}%`;
                            trendEl.className = 'trend-down';
                            trendEl.style.color = '#27ae60';
                        } else {
                            trendEl.textContent = `0%`;
                            trendEl.className = '';
                            trendEl.style.color = '';
                        }
                    } else {
                        trendEl.textContent = '-';
                    }
                }

                const totalProduction = latestReports.reduce((sum, r) => sum + toNumber(r.production_reading), 0);
                setCard('production-value', totalProduction > 0 ? `${Math.round(totalProduction).toLocaleString('en-US')} pcs` : '-');

                datedReports.forEach(r => {
                    if (!reportsByBuilding[r.building_id]) reportsByBuilding[r.building_id] = [];
                    reportsByBuilding[r.building_id].push(r);
                });
                Object.values(reportsByBuilding).forEach(list => list.sort((a, b) => String(a.date).localeCompare(String(b.date))));

                const activeBuildingIds = new Set((buildings || []).map(b => b.building_id));
                const activeReports = (reports || []).filter(r => activeBuildingIds.has(r.building_id));

                const reportsByDate = {};
                activeReports.forEach(r => {
                    const d = String(r.date).slice(0, 10);
                    if (!reportsByDate[d]) reportsByDate[d] = [];
                    reportsByDate[d].push(r);
                });
                const consumptionSortedDates = Object.keys(reportsByDate).sort();
                const consumptionTodayDate = consumptionSortedDates.length > 0 ? consumptionSortedDates[consumptionSortedDates.length - 1] : null;
                const consumptionYesterdayDate = consumptionSortedDates.length > 1 ? consumptionSortedDates[consumptionSortedDates.length - 2] : null;

                const sumConsumption = (date, field) => {
                    if (!date || !reportsByDate[date]) return 0;
                    return reportsByDate[date].reduce((sum, r) => {
                        const val = parseFloat(String(r[field] || '0').replace(/,/g, ''));
                        return sum + (Number.isNaN(val) ? 0 : val);
                    }, 0);
                };

                const totalElectric = sumConsumption(consumptionTodayDate, 'actual_electric_consumption');
                const totalWater = sumConsumption(consumptionTodayDate, 'actual_water_consumption');
                setCard('electric-value', totalElectric > 0 ? `${Math.round(totalElectric).toLocaleString('en-US')} KWH` : '-');
                setCard('water-value', totalWater > 0 ? `${Math.round(totalWater).toLocaleString('en-US')} liter` : '-');

                // trend helper
                const setTrend = (id, todayVal, yesterdayVal, upColor, downColor) => {
                    const el = document.getElementById(id);
                    if (!el) return;
                    if (yesterdayVal > 0) {
                        const diff = todayVal - yesterdayVal;
                        const pct = Math.abs((diff / yesterdayVal) * 100).toFixed(1);
                        if (diff > 0) {
                            el.textContent = `▲ ${pct}%`;
                            el.className = 'trend-up';
                            el.style.color = upColor;
                        } else if (diff < 0) {
                            el.textContent = `▼ ${pct}%`;
                            el.className = 'trend-down';
                            el.style.color = downColor;
                        } else {
                            el.textContent = `0%`;
                            el.className = '';
                            el.style.color = '#888';
                        }
                    } else {
                        el.textContent = '-';
                        el.style.color = '';
                    }
                };
                const yesterdayElectric = sumConsumption(consumptionYesterdayDate, 'actual_electric_consumption');
                const yesterdayWater = sumConsumption(consumptionYesterdayDate, 'actual_water_consumption');
                setTrend('electric-trend', totalElectric, yesterdayElectric, '#e74c3c', '#27ae60');
                setTrend('water-trend', totalWater, yesterdayWater, '#e74c3c', '#27ae60');

                // production trend: today total production vs yesterday total production
                const productionToday = latestReports.reduce((sum, r) => sum + toNumber(r.production_reading), 0);
                const yesterdayProductionReports = datedReports.filter(r => String(r.date).slice(0, 10) === yesterdayDate);
                const productionYesterday = yesterdayProductionReports.reduce((sum, r) => sum + toNumber(r.production_reading), 0);
                setTrend('production-trend', productionToday, productionYesterday, '#27ae60', '#e74c3c');
            } catch (err) {
                console.error('Failed to refresh layer cards', err);
            }
        };

        const refreshLayerUI = async () => {
            await Promise.all([
                loadBuildingViewTabs(),
                loadBuildingsTable(),
                loadLayerCards()
            ]);
        };

        document.getElementById('save-building-btn').onclick = () => {
            openSaveConfirm();
        };
        document.getElementById('cancel-layer-save-btn').onclick = () => {
            document.getElementById('layer-save-confirm-modal').classList.add('hidden');
        };
        document.getElementById('close-layer-save-confirm-btn').onclick = () => {
            document.getElementById('layer-save-confirm-modal').classList.add('hidden');
        };
        document.getElementById('confirm-layer-save-btn').onclick = async () => {
            const btn = document.getElementById('confirm-layer-save-btn');
            btn.disabled = true;
            btn.textContent = 'Saving...';
            try {
                await submitReport();
                document.getElementById('layer-save-confirm-modal').classList.add('hidden');
                document.getElementById('layer-next-report-modal').classList.remove('hidden');
            } catch (err) {
                console.error('Save report error:', err);
                alert(err.message || 'Failed to save report');
            } finally {
                btn.disabled = false;
                btn.textContent = 'Confirm & Save';
            }
        };
        document.getElementById('yes-another-report-btn').onclick = () => {
            document.getElementById('layer-next-report-modal').classList.add('hidden');
            resetLayerModal();
        };
        document.getElementById('no-more-report-btn').onclick = () => {
            document.getElementById('layer-next-report-modal').classList.add('hidden');
            closeLayerModal();
            refreshLayerUI();
        };
        document.getElementById('close-layer-next-report-btn').onclick = () => {
            document.getElementById('layer-next-report-modal').classList.add('hidden');
            closeLayerModal();
            refreshLayerUI();
        };
        const uploadBldgModal = document.getElementById('upload-bldg-report-modal');
        const closeUploadBldgModal = () => setModalVisibility(uploadBldgModal, false);
        document.getElementById('upload-bldg-report-admin-btn').onclick = async (e) => {
            e.preventDefault();
            e.stopPropagation();
            openExclusiveModal('upload-bldg-report-modal');
        };
        document.getElementById('close-upload-bldg-modal-btn').onclick = closeUploadBldgModal;

        const massVaccModal = document.getElementById('mass-vaccination-modal');
        const closeMassVaccModal = () => setModalVisibility(massVaccModal, false);
        document.getElementById('mass-vaccination-btn').onclick = async (e) => {
            e.preventDefault();
            e.stopPropagation();
            openExclusiveModal('mass-vaccination-modal');
            const searchEl = document.getElementById('mass-vacc-search');
            const resultsEl = document.getElementById('mass-vacc-search-results');
            const tableBodyEl = document.getElementById('mass-vacc-table-body');
            if (searchEl) searchEl.value = '';
            if (resultsEl) resultsEl.style.display = 'none';
            if (tableBodyEl) tableBodyEl.innerHTML = '';

            lastVaccCache = {};
            allActiveBuildings = [];
            try {
                const res = await fetch('/api/layer-buildings-reports/buildings/active', { headers: getAuthHeaders() });
                if (res.ok) {
                    allActiveBuildings = await res.json();
                }
            } catch (e) { console.error('Failed to load active buildings', e); }

            try {
                for (const b of allActiveBuildings) {
                    const res = await fetch(`/api/mass-vaccinations/last/${encodeURIComponent(b.building_id)}`, { headers: getAuthHeaders() });
                    if (res.ok) {
                        const v = await res.json();
                        if (v) lastVaccCache[b.building_id] = v;
                    }
                }
            } catch (e) { console.error('Failed to load last vaccinations', e); }
            loadMassVaccSchedule();
        };
        document.getElementById('close-mass-vaccination-modal-btn').onclick = closeMassVaccModal;
        massVaccModal.onclick = (e) => { if (e.target === massVaccModal) closeMassVaccModal(); };

        let selectedBuildingIds = new Set();
        let lastVaccCache = {};

        const searchInput = document.getElementById('mass-vacc-search');
        const resultsBox = document.getElementById('mass-vacc-search-results');
        const tableBody = document.getElementById('mass-vacc-table-body');
        let allActiveBuildings = [];
        (async () => {
            try {
                const res = await fetch('/api/layer-buildings-reports/buildings/active', { headers: getAuthHeaders() });
                if (!res.ok) return;
                allActiveBuildings = await res.json();
            } catch (e) {}
        })();
        const renderResults = (query) => {
            const q = query.toLowerCase().trim();
            const filtered = q ? allActiveBuildings.filter(b => (b.building_name || '').toLowerCase().includes(q)) : allActiveBuildings.slice(0, 20);
            resultsBox.innerHTML = filtered.length === 0
                ? '<div style="padding: 8px 12px; color: #64748b; font-size: 13px;">No buildings found</div>'
                : filtered.map(b => `<div class="mv-item" data-id="${b.building_id}" style="padding: 8px 12px; border-bottom: 1px solid #f1f5f9; cursor: pointer; font-size: 13px; color: #1a1f2e;">${b.building_name}</div>`).join('');
            resultsBox.style.display = 'block';
            resultsBox.querySelectorAll('.mv-item').forEach(item => {
                item.onclick = () => addBuildingToTable(item.dataset.id, item.textContent.trim());
            });
        };
        searchInput.oninput = (e) => renderResults(e.target.value);
        document.getElementById('mass-vacc-add-all').onclick = () => {
            allActiveBuildings.forEach(b => addBuildingToTable(b.building_id, b.building_name));
            resultsBox.style.display = 'none';
            searchInput.value = '';
        };
        const formatDate = (d) => {
            if (!d) return '';
            if (typeof d === 'string') return d.slice(0, 10);
            return d.toISOString().slice(0, 10);
        };

        const addBuildingToTable = (id, name) => {
            if (selectedBuildingIds.has(id)) return;
            selectedBuildingIds.add(id);
            const last = lastVaccCache[id] || {};
            const lastDate = formatDate(last.date);
            const row = document.createElement('tr');
            row.dataset.id = id;
            row.innerHTML = `
                <td>${lastDate || '-'}</td>
                <td>${last.vaccine || '-'}</td>
                <td>${last.vaccine_qty || '-'}</td>
                <td>${last.vaccine_unit || '-'}</td>
                <td>${last.water || '-'}</td>
                <td>${last.blue_pcs || '-'}</td>
                <td>${last.time_finish_mixing || '-'}</td>
                <td>${last.time_at_the_end || '-'}</td>
                <td>${last.time_empty || '-'}</td>
                <td></td>
                <td style="font-weight: 600; color: #1a1f2e;">${name}</td>
                <td><input type="date" class="mv-input" /></td>
                <td><input type="text" class="mv-input" placeholder="Vaccine" /></td>
                <td><input type="text" class="mv-input" placeholder="Qty" /></td>
                <td><input type="text" class="mv-input" placeholder="Unit" /></td>
                <td><input type="text" class="mv-input" placeholder="Water" /></td>
                <td><input type="text" class="mv-input" placeholder="Blue" /></td>
                <td><input type="time" class="mv-input" /></td>
                <td><input type="time" class="mv-input" /></td>
                <td><input type="time" class="mv-input" /></td>
                <td><button type="button" class="mv-remove" style="border:none;background:#e74c3c;color:#fff;padding:4px 8px;border-radius:4px;cursor:pointer;font-size:12px;">Remove</button></td>
            `;
            const dateInput = row.querySelector('input[type="date"]');
            const gapCell = row.cells[9];
            dateInput.oninput = () => {
                const newDate = dateInput.value;
                if (!newDate || !lastDate) {
                    gapCell.textContent = '';
                    return;
                }
                const d1 = new Date(lastDate + 'T00:00:00');
                const d2 = new Date(newDate + 'T00:00:00');
                const totalDays = Math.floor(Math.abs(d2 - d1) / (1000 * 60 * 60 * 24));
                const weeks = Math.floor(totalDays / 7);
                const days = totalDays % 7;
                gapCell.textContent = `${weeks} Weeks - ${days} Days`;
            };
            row.querySelector('.mv-remove').onclick = () => { selectedBuildingIds.delete(id); row.remove(); };
            tableBody.appendChild(row);
            resultsBox.style.display = 'none';
            searchInput.value = '';
        };
        document.getElementById('save-mass-vaccination-btn').onclick = async () => {
            const rows = Array.from(tableBody.querySelectorAll('tr'));
            if (rows.length === 0) { alert('Please add at least one building.'); return; }
            const data = rows.map(r => {
                const c = r.querySelectorAll('td');
                return {
                    building_id: r.dataset.id,
                    building_name: c[10].textContent.trim(),
                    date: c[11].querySelector('input').value,
                    vaccine: c[12].querySelector('input').value || null,
                    vaccine_qty: c[13].querySelector('input').value || null,
                    vaccine_unit: c[14].querySelector('input').value || null,
                    water: c[15].querySelector('input').value || null,
                    blue_pcs: c[16].querySelector('input').value || null,
                    time_finish_mixing: c[17].querySelector('input').value || null,
                    time_at_the_end: c[18].querySelector('input').value || null,
                    time_empty: c[19].querySelector('input').value || null
                };
            });
            try {
                const res = await fetch('/api/mass-vaccinations', {
                    method: 'POST',
                    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                if (!res.ok) {
                    const errData = await res.json().catch(() => ({}));
                    throw new Error(errData.error || 'Failed to save vaccination');
                }
                const saved = await res.json();
                alert('Mass Vaccination saved successfully');
                for (const s of saved) {
                    lastVaccCache[s.building_id] = s;
                }
                document.getElementById('mass-vacc-table-body').innerHTML = '';
                selectedBuildingIds.clear();
                allActiveBuildings.forEach(b => addBuildingToTable(b.building_id, b.building_name));
                loadMassVaccSchedule();
            } catch (err) {
                console.error('Save vaccination error:', err);
                alert(err.message || 'Failed to save vaccination');
            }
        };

        const editMassVaccModal = document.getElementById('mass-vacc-edit-modal');
        const closeEditMassVaccModal = () => setModalVisibility(editMassVaccModal, false);
        document.getElementById('close-mass-vacc-edit-modal-btn').onclick = closeEditMassVaccModal;
        editMassVaccModal.onclick = (e) => { if (e.target === editMassVaccModal) closeEditMassVaccModal(); };

        const computeTotalTime = (timeFinish, timeEmpty) => {
            if (!timeFinish || !timeEmpty) return '';
            const [fh, fm] = timeFinish.split(':').map(Number);
            const [eh, em] = timeEmpty.split(':').map(Number);
            const finishMin = fh * 60 + fm;
            const emptyMin = eh * 60 + em;
            const diff = emptyMin - finishMin;
            if (diff < 0) return '';
            const h = Math.floor(diff / 60);
            const m = diff % 60;
            return `${h}h ${m}m`;
        };

        const loadMassVaccSchedule = async () => {
            try {
                const res = await fetch('/api/mass-vaccinations', { headers: getAuthHeaders() });
                if (!res.ok) return;
                const records = await res.json();
                const tbody = document.getElementById('mass-vacc-schedule-body');
                tbody.innerHTML = records.map(rec => {
                    const totalTime = computeTotalTime(rec.time_finish_mixing, rec.time_empty);
                    return `
                        <tr data-id="${rec.id}">
                            <td>${formatDate(rec.date)}</td>
                            <td>${rec.building_name || ''}</td>
                            <td>${rec.vaccine || ''}</td>
                            <td>${rec.vaccine_qty || ''}</td>
                            <td>${rec.vaccine_unit || ''}</td>
                            <td>${rec.water || ''}</td>
                            <td>${rec.blue_pcs || ''}</td>
                            <td>${rec.time_finish_mixing || ''}</td>
                            <td>${rec.time_at_the_end || ''}</td>
                            <td>${rec.time_empty || ''}</td>
                            <td>${totalTime}</td>
                            <td><button type="button" class="btn-edit" style="border:none;background:#3498db;color:#fff;padding:4px 8px;border-radius:4px;cursor:pointer;font-size:12px;">Edit</button></td>
                        </tr>
                    `;
                }).join('');
                tbody.querySelectorAll('.btn-edit').forEach(btn => {
                    btn.onclick = () => {
                        const row = btn.closest('tr');
                        const id = row.dataset.id;
                        document.getElementById('edit-mass-vacc-id').value = id;
                        document.getElementById('edit-mass-vacc-building').value = row.cells[1].textContent.trim();
                        document.getElementById('edit-mass-vacc-date').value = row.cells[0].textContent.trim();
                        document.getElementById('edit-mass-vacc-vaccine').value = row.cells[2].textContent.trim();
                        document.getElementById('edit-mass-vacc-qty').value = row.cells[3].textContent.trim();
                        document.getElementById('edit-mass-vacc-unit').value = row.cells[4].textContent.trim();
                        document.getElementById('edit-mass-vacc-water').value = row.cells[5].textContent.trim();
                        document.getElementById('edit-mass-vacc-blue').value = row.cells[6].textContent.trim();
                        document.getElementById('edit-mass-vacc-time-finish').value = row.cells[7].textContent.trim();
                        document.getElementById('edit-mass-vacc-time-end').value = row.cells[8].textContent.trim();
                        document.getElementById('edit-mass-vacc-time-empty').value = row.cells[9].textContent.trim();
                        editMassVaccModal.classList.remove('hidden');
                    };
                });
            } catch (e) { console.error('Failed to load mass vacc schedule', e); }
        };

        document.getElementById('save-mass-vacc-edit-btn').onclick = async () => {
            const id = document.getElementById('edit-mass-vacc-id').value;
            const payload = {
                date: document.getElementById('edit-mass-vacc-date').value || null,
                vaccine: document.getElementById('edit-mass-vacc-vaccine').value || null,
                vaccine_qty: document.getElementById('edit-mass-vacc-qty').value || null,
                vaccine_unit: document.getElementById('edit-mass-vacc-unit').value || null,
                water: document.getElementById('edit-mass-vacc-water').value || null,
                blue_pcs: document.getElementById('edit-mass-vacc-blue').value || null,
                time_finish_mixing: document.getElementById('edit-mass-vacc-time-finish').value || null,
                time_at_the_end: document.getElementById('edit-mass-vacc-time-end').value || null,
                time_empty: document.getElementById('edit-mass-vacc-time-empty').value || null
            };
            try {
                const res = await fetch(`/api/mass-vaccinations/${id}`, {
                    method: 'PUT',
                    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (!res.ok) throw new Error('Failed to update');
                closeEditMassVaccModal();
                loadMassVaccSchedule();
                alert('Updated successfully');
            } catch (err) {
                alert(err.message || 'Failed to update vaccination');
            }
        };

        document.getElementById('download-template-btn').onclick = () => {
            try {
                const headers = [
                    'Building',
                    'Date',
                    'Electric (Previous Day)',
                    'Electric (Today)',
                    'Water (Previous Day)',
                    'Water (Today)',
                    'Production (Previous Day)',
                    'Production (Today)',
                    'Mortality Normal',
                    'Mortality Sipon',
                    'Mortality Prolapse',
                    'Mortality Others',
                    'Mortality Culled',
                    'Medication 1 Type',
                    'Medication 1 Quantity',
                    'Medication 1 Unit',
                    'Medication 1 Water Ratio',
                    'Medication 1 Time Start',
                    'Medication 1 Time Finish',
                    'Medication 2 Type',
                    'Medication 2 Quantity',
                    'Medication 2 Unit',
                    'Medication 2 Water Ratio',
                    'Medication 2 Time Start',
                    'Medication 2 Time Finish',
                    'Medication 3 Type',
                    'Medication 3 Quantity',
                    'Medication 3 Unit',
                    'Medication 3 Water Ratio',
                    'Medication 3 Time Start',
                    'Medication 3 Time Finish'
                ];
                const data = [headers];
                const sampleRow = [
                    '701',
                    'MM/DD/YYYY',
                    920,
                    930,
                    4600,
                    4650,
                    68,
                    69,
                    2,
                    0,
                    0,
                    0,
                    1,
                    'antibiotics',
                    50,
                    'g',
                    10,
                    '08:00',
                    '10:00',
                    'vitamins',
                    30,
                    'ml',
                    5,
                    '06:00',
                    '07:00',
                    '',
                    '',
                    '',
                    '',
                    '',
                    ''
                ];
                data.push(sampleRow);
                const worksheet = XLSX.utils.aoa_to_sheet(data);
                const workbook = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(workbook, worksheet, 'Building Reports');
                XLSX.writeFile(workbook, 'building_report_template.xlsx');
            } catch (err) {
                console.error('Failed to download template:', err);
                alert('Failed to download template');
            }
        };

        document.getElementById('choose-file-btn').onclick = () => {
            const fileInput = document.getElementById('upload-file-input');
            if (fileInput) fileInput.click();
        };

        document.getElementById('save-bldg-report-btn').onclick = async () => {
            try {
                const fileInput = document.getElementById('upload-file-input');
                if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
                    alert('Please choose a file first.');
                    return;
                }
                const file = fileInput.files[0];
                const reader = new FileReader();
                reader.onload = async (e) => {
                    try {
                        const data = new Uint8Array(e.target.result);
                        const workbook = XLSX.read(data, { type: 'array' });
                        const sheetName = workbook.SheetNames[0];
                        const worksheet = workbook.Sheets[sheetName];
                        const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                        if (rows.length < 2) {
                            alert('No data rows found in file.');
                            return;
                        }
                        let saved = 0;
                        let errors = 0;
                        for (let i = 1; i < rows.length; i++) {
                            const row = rows[i];
                            if (!row || row.every(cell => cell == null || String(cell).trim() === '')) continue;
                            try {
                                const mortalities =
                                    (Number(row[8] || 0) || 0) +
                                    (Number(row[9] || 0) || 0) +
                                    (Number(row[10] || 0) || 0) +
                                    (Number(row[11] || 0) || 0) +
                                    (Number(row[12] || 0) || 0);
                                const res = await fetch('/api/layer-buildings-reports', {
                                    method: 'POST',
                                    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                        building_id: String(row[0] || ''),
                                        date: String(row[1] || ''),
                                        mortalities: mortalities,
                                        electricity_reading: row[3] != null ? Number(row[3]) : null,
                                        water_reading: row[5] != null ? Number(row[5]) : null,
                                        production_reading: row[7] != null ? Number(row[7]) : null,
                                        created_by: 'admin',
                                        medications: []
                                    })
                                });
                                if (res.ok) saved++;
                                else errors++;
                            } catch (err) {
                                errors++;
                            }
                        }
                        alert(`Upload complete. Saved: ${saved}, Errors: ${errors}`);
                        if (uploadBldgModal) {
                            uploadBldgModal.classList.add('hidden');
                            uploadBldgModal.style.removeProperty('display');
                        }
                        fileInput.value = '';
                        loadBuildingsTable();
                    } catch (err) {
                        console.error('Failed to parse file:', err);
                        alert('Failed to parse file: ' + err.message);
                    }
                };
                reader.readAsArrayBuffer(file);
            } catch (e) {
                console.error('Save building report error:', e);
                alert('Error: ' + e.message);
            }
        };

let buildingViewBuildings = [];
        let selectedBuildingViewId = null;

        async function loadBuildingViewTabs() {
            const container = document.getElementById('building-view-tabs');
            if (!container) return;
            try {
                const res = await fetch('/api/layer-buildings-reports/buildings/active', { headers: getAuthHeaders() });
                if (!res.ok) throw new Error('Failed to fetch buildings');
                const buildings = await res.json();
                buildingViewBuildings = buildings;
                if (!buildings.length) {
                    container.innerHTML = '<span style="color: #64748b; font-size: 14px;">No active buildings</span>';
                    return;
                }
                container.innerHTML = buildings.map(b => `
                    <button class="modal-tab ${b === buildings[0] ? 'active' : ''}" data-building="${b.building_id}">${b.building_name}</button>
                `).join('');
                container.querySelectorAll('.modal-tab').forEach(tab => {
                    tab.addEventListener('click', () => {
                        container.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
                        tab.classList.add('active');
                        selectedBuildingViewId = tab.dataset.building;
                        loadBuildingViewTable(selectedBuildingViewId);
                    });
                });
                selectedBuildingViewId = buildings[0].building_id;
                loadBuildingViewTable(selectedBuildingViewId);
            } catch (err) {
                console.error('Failed to load building view tabs', err);
                container.innerHTML = '<span style="color: #e74c3c; font-size: 14px;">Failed to load buildings</span>';
            }
        }

        async function loadBuildingViewTable(buildingId) {
            const tbody = document.getElementById('building-view-body');
            if (!tbody || !buildingId) return;
            tbody.innerHTML = '<tr><td colspan="35" style="text-align:center; color:#64748b;">Loading...</td></tr>';
            try {
                const building = buildingViewBuildings.find(b => String(b.building_id) === String(buildingId)) || {};
                const totalPopulation = parseFloat(String(building.total_population || '0').replace(/,/g, '')) || 0;
                const dateOfArrival = building.date_of_arrival ? new Date(String(building.date_of_arrival).slice(0,10) + 'T00:00:00') : null;
                const arrivalAgeDays = (() => {
                    const s = String(building.age_of_arrival || '').trim();
                    const m = s.match(/^(\d+)\s*-\s*(\d+)$/);
                    if (m) return parseInt(m[1], 10) * 7 + parseInt(m[2], 10);
                    const n = parseInt(s, 10);
                    return isNaN(n) ? 0 : n;
                })();

                const [reportsRes, feedsRes] = await Promise.all([
                    fetch('/api/layer-buildings-reports', { headers: getAuthHeaders() }),
                    fetch(`/api/layer-buildings-reports/feeds-consumed/${encodeURIComponent(buildingId)}`, { headers: getAuthHeaders() })
                ]);
                const allReports = reportsRes.ok ? await reportsRes.json() : [];
                const feedsRecords = feedsRes.ok ? await feedsRes.json() : [];
                const reports = (allReports || [])
                    .filter(r => String(r.building_id) === String(buildingId))
                    .sort((a, b) => String(a.date).localeCompare(String(b.date)));

                const feedsByDate = {};
                (feedsRecords || []).forEach(rec => {
                    const d = new Date(rec.date);
                    const key = isNaN(d.getTime()) ? String(rec.date || rec.last_updated).slice(0, 10) : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                    if (!key) return;
                    if (!feedsByDate[key]) feedsByDate[key] = [];
                    feedsByDate[key].push(rec);
                });

                const reportRows = [];
                let cumulativeLoss = 0;
                let prevElectric = null;
                let prevWater = null;
                reports.forEach(r => {
                    const mortality = (Number(r.morta_normal) || 0) + (Number(r.morta_sipon) || 0) + (Number(r.morta_prolapse) || 0) + (Number(r.morta_others) || 0) + (Number(r.morta_culled) || 0);
                    const popLeftAfter = Math.max(totalPopulation - (cumulativeLoss + mortality), 0);
                    cumulativeLoss += mortality;

                    const electric = parseFloat(String(r.electricity_reading || '0').replace(/,/g, '')) || 0;
                    const water = parseFloat(String(r.water_reading || '0').replace(/,/g, '')) || 0;
                    const electricUsage = (prevElectric !== null) ? (electric - prevElectric) : null;
                    const waterUsage = (prevWater !== null) ? (water - prevWater) : null;
                    prevElectric = electric;
                    prevWater = water;

                    const production = parseFloat(String(r.production_reading || '0').replace(/,/g, '')) || 0;
                    const prodPct = popLeftAfter > 0 ? (production / popLeftAfter * 100) : null;

                    const reportDate = (() => {
                        const d = new Date(r.date);
                        if (isNaN(d.getTime())) return String(r.date).slice(0, 10);
                        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                    })();
                    const feeds = feedsByDate[reportDate] || [];
const feedTypes = [...new Set(feeds.map(f => f.category).filter(Boolean))].join(', ');
            const feedKilos = feeds.reduce((s, f) => s + Math.abs(parseFloat(f.quantity) || 0), 0);
            const avgFeed = (popLeftAfter > 0 && feedKilos > 0) ? (feedKilos / popLeftAfter) : null;
            const feedCreatedBy = [...new Set(feeds.map(f => f.created_by).filter(Boolean))].join(', ') || '-';

                    const ageDays = dateOfArrival ? (arrivalAgeDays + Math.floor((new Date(reportDate + 'T00:00:00') - dateOfArrival) / 86400000) - 1) : null;

                    const meds = (r.medications || []).slice(0, 3);
                    const med = (i) => meds[i] || null;

                    reportRows.push({
                        date: reportDate,
                        age: ageDays !== null ? `${Math.floor(ageDays / 7)}-${String(ageDays % 7).padStart(2, '0')}` : '-',
                        normal: r.morta_normal ?? '-',
                        sipon: r.morta_sipon ?? '-',
                        prolapse: r.morta_prolapse ?? '-',
                        others: r.morta_others ?? '-',
                        culled: r.morta_culled ?? '-',
                        totalMortality: mortality,
                        population: popLeftAfter,
                        meds: [med(0), med(1), med(2)],
                        electricMeter: r.electricity_reading ?? '-',
                        electricUsage: electricUsage !== null ? Math.round(electricUsage * 100) / 100 : '-',
                        waterMeter: r.water_reading ?? '-',
                        waterConsumption: waterUsage !== null ? Math.round(waterUsage * 100) / 100 : '-',
                        productionPcs: r.production_reading ?? '-',
                        productionPct: prodPct !== null ? prodPct.toFixed(2) + '%' : '-',
                        feedType: feedTypes || '-',
                        feedKilos: feedKilos > 0 ? Math.round(feedKilos * 100) / 100 : '-',
                        avgFeed: avgFeed !== null ? Math.round(avgFeed * 10000) / 10000 : '-',
                        reportCreatedBy: r.created_by || '-',
                        feedCreatedBy: feedCreatedBy
                    });
                });

                reportRows.reverse();
                tbody.innerHTML = reportRows.map(row => `
                    <tr>
                        <td>${row.date}</td>
                        <td>${row.age}</td>
                        <td>${row.normal}</td>
                        <td>${row.sipon}</td>
                        <td>${row.prolapse}</td>
                        <td>${row.others}</td>
                        <td>${row.culled}</td>
                        <td class="highlight-col" style="font-weight:bold">${row.totalMortality}</td>
                        <td>${row.population}</td>
                        ${[0,1,2].map(i => {
                            const m = row.meds[i];
                            return `<td>${escapeHtml(m?.medication_type || '-')}</td>
                                    <td>${escapeHtml(m?.quantity ?? '-')}</td>
                                    <td>${escapeHtml(m?.unit ?? '-')}</td>
                                    <td>${escapeHtml(m?.time_start ?? '-')}</td>
                                    <td>${escapeHtml(m?.time_finish ?? '-')}</td>`;
                        }).join('')}
                        <td>${row.electricMeter}</td>
                        <td class="highlight-col">${row.electricUsage}</td>
                        <td>${row.waterMeter}</td>
                        <td class="highlight-col">${row.waterConsumption}</td>
                        <td>${row.productionPcs}</td>
                        <td class="highlight-col">${row.productionPct}</td>
                        <td>${escapeHtml(row.reportCreatedBy)}</td>
                        <td>${escapeHtml(row.feedType)}</td>
                        <td>${row.feedKilos}</td>
                        <td class="highlight-col">${row.avgFeed}</td>
                        <td>${escapeHtml(row.feedCreatedBy)}</td>
                    </tr>
                `).join('') || '<tr><td colspan="35" style="text-align:center; color:#64748b;">No reports found</td></tr>';
            } catch (err) {
                console.error('Failed to load building view table', err);
                tbody.innerHTML = '<tr><td colspan="35" style="text-align:center; color:#e74c3c;">Failed to load data</td></tr>';
            }
        }

        async function loadBuildingsTable() {
            const tbody = document.getElementById('buildings-table-body');
            if (!tbody) return;
            try {
                const res = await fetch('/api/layer-buildings-reports/buildings', { headers: getAuthHeaders() });
                if (!res.ok) throw new Error('Failed to fetch buildings');
                const buildings = await res.json();
                tbody.innerHTML = buildings.map(b => `
                    <tr>
                        <td>${b.building_id || ''}</td>
                        <td>${b.building_name || ''}</td>
                        <td>${(b.date_of_arrival || '').toString().slice(0,10)}</td>
                        <td>${b.age_of_arrival || ''}</td>
                        <td>${b.created_by || ''}</td>
                        <td>${b.status || ''}</td>
                    </tr>
                `).join('');
            } catch (err) {
                console.error('Failed to load buildings', err);
                tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color: #e74c3c;">Failed to load data</td></tr>';
            }
        }

        loadBuildingsTable();
        (async () => {
            try {
                const res = await fetch('/api/layer-buildings-reports/buildings/active', { headers: getAuthHeaders() });
                if (!res.ok) return;
                const buildings = await res.json();
                const tbody = document.getElementById('culling-buildings-body');
                if (!tbody) return;
                tbody.innerHTML = buildings.map(b => `
                    <tr>
                        <td>${b.building_name || ''}</td>
                        <td>${(b.date_of_arrival || '').toString().slice(0,10)}</td>
                        <td>${b.age_of_arrival || ''}</td>
                        <td>${b.total_population ? Number(b.total_population).toLocaleString('en-US') : ''}</td>
                        <td><input type="text" class="culling-age-input" placeholder="XXX-XX" maxlength="6" oninput="formatCullingAge(this)" style="border-radius: 4px; width: 80px; text-align: center; font-size: 12px;" /></td>
                        <td></td>
                        <td><input type="date" style="border-radius: 4px; width: 120px; color: #000; font-size: 12px;" /></td>
                        <td><select class="rtl-company-select" style="border-radius: 4px; width: 160px; font-size: 12px;"></select></td>
                        <td><button type="button" class="culling-save-btn" style="border:none;background:none;cursor:pointer;" title="Save">&#128190;</button></td>
                    </tr>
                `).join('');
            } catch (e) {}
            // populate company dropdowns
            try {
                const r = await fetch('/api/rtl-suppliers', { headers: getAuthHeaders() });
                if (r.ok) {
                    const suppliers = await r.json();
                    const active = suppliers.filter(s => (s.status || '').toLowerCase() === 'active');
                    document.querySelectorAll('.rtl-company-select').forEach(sel => {
                        sel.innerHTML = '<option value="">Select</option>' + active.map(s => `<option value="${s.company_name}">${s.company_name}</option>`).join('');
                    });
                }
            } catch (e) {}
            // load saved culling data
            try {
                const r2 = await fetch('/api/layer-buildings-culling', { headers: getAuthHeaders() });
                if (r2.ok) {
                    const saved = await r2.json();
                    const map = {};
                    (saved || []).forEach(s => { map[s.building_name] = s; });
                    document.querySelectorAll('#culling-buildings-body tr').forEach(row => {
                        const name = row.cells[0].textContent.trim();
                        const rec = map[name];
                        if (!rec) return;
                        const input = row.querySelector('.culling-age-input');
                        if (input) input.value = rec.culling_age || '';
                        if (row.cells[5]) row.cells[5].textContent = rec.culling_date || '';
                        const dateInput = row.cells[6].querySelector('input[type="date"]');
                        if (dateInput) dateInput.value = (rec.next_arrival_date || '').toString().slice(0,10);
                        const sel = row.querySelector('.rtl-company-select');
                        if (sel) sel.value = rec.company || '';
                    });
                }
            } catch (e) {}
            // save handler
            document.getElementById('culling-buildings-body').addEventListener('click', async (e) => {
                const btn = e.target.closest('.culling-save-btn');
                if (!btn) return;
                const row = btn.closest('tr');
                const buildingName = row.cells[0].textContent.trim();
                const cullingAge = row.querySelector('.culling-age-input')?.value || '';
                const nextArrival = row.cells[6].querySelector('input[type="date"]')?.value || '';
                const company = row.querySelector('.rtl-company-select')?.value || '';
                const cullingDate = row.cells[5].textContent.trim();
                const res = await fetch('/api/layer-buildings-culling', {
                    method: 'POST',
                    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                    body: JSON.stringify({ building_name: buildingName, culling_age: cullingAge, culling_date: cullingDate, next_arrival_date: nextArrival, company })
                });
                if (res.ok) alert('Saved successfully');
            });
            setupCullingDateCalculation();
            // sortable culling date header
            const table = document.querySelector('#culling-buildings-body')?.closest('table');
            const th = table?.querySelector('th[data-sort="culling_date"]');
            if (th) {
                th.style.cursor = 'pointer';
                th.addEventListener('click', () => {
                    const tbody = document.getElementById('culling-buildings-body');
                    const rows = Array.from(tbody.querySelectorAll('tr'));
                    const asc = th.dataset.dir !== 'asc';
                    th.dataset.dir = asc ? 'asc' : 'desc';
                    rows.sort((a,b) => {
                        const va = (a.cells[5].textContent || '').trim();
                        const vb = (b.cells[5].textContent || '').trim();
                        return asc ? va.localeCompare(vb) : vb.localeCompare(va);
                    });
                    rows.forEach(r => tbody.appendChild(r));
                });
            }
        })();
        loadBuildingViewTabs();
        loadLayerCards();
        loadMassVaccSchedule();

        const mortalityIcon = document.getElementById('mortality-info-icon');
        const mortalityModal = document.getElementById('mortality-info-modal');
        const electricIcon = document.getElementById('electric-info-icon');
        const electricModal = document.getElementById('electric-info-modal');
        const waterIcon = document.getElementById('water-info-icon');
        const waterModal = document.getElementById('water-info-modal');
        const productionIcon = document.getElementById('production-info-icon');
        const productionModal = document.getElementById('production-info-modal');

        const attachOutsideClose = (modal, closeFn) => {
            if (!modal) return;
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeFn();
            });
        };
        attachOutsideClose(mortalityModal, closeMortalityInfoModal);
        attachOutsideClose(electricModal, closeElectricInfoModal);
        attachOutsideClose(waterModal, closeWaterInfoModal);
        attachOutsideClose(productionModal, closeProductionInfoModal);

        let mortalityHideTimer = null;
        const clearMortalityHide = () => { if (mortalityHideTimer) { clearTimeout(mortalityHideTimer); mortalityHideTimer = null; } };
        const openMortalityInfoModal = () => {
            clearMortalityHide();
            loadMortalityInfoTable().catch(() => {});
            document.body.appendChild(mortalityModal);
            setModalVisibility(mortalityModal, true);
        };
        if (mortalityIcon && mortalityModal) {
            mortalityIcon.addEventListener('click', (e) => { e.stopPropagation(); openMortalityInfoModal(); });
            mortalityIcon.addEventListener('mouseenter', openMortalityInfoModal);
            mortalityIcon.addEventListener('mouseleave', () => {
                clearMortalityHide();
                mortalityHideTimer = setTimeout(() => closeMortalityInfoModal(), 150);
            });
            mortalityModal.addEventListener('mouseenter', clearMortalityHide);
            mortalityModal.addEventListener('mouseleave', () => closeMortalityInfoModal());
        }

        let electricHideTimer = null;
        const clearElectricHide = () => { if (electricHideTimer) { clearTimeout(electricHideTimer); electricHideTimer = null; } };
        const openElectricInfoModal = () => {
            clearElectricHide();
            loadElectricInfoTable().catch(() => {});
            document.body.appendChild(electricModal);
            setModalVisibility(electricModal, true);
        };
        if (electricIcon && electricModal) {
            electricIcon.addEventListener('click', (e) => { e.stopPropagation(); openElectricInfoModal(); });
            electricIcon.addEventListener('mouseenter', openElectricInfoModal);
            electricIcon.addEventListener('mouseleave', () => {
                clearElectricHide();
                electricHideTimer = setTimeout(() => closeElectricInfoModal(), 150);
            });
            electricModal.addEventListener('mouseenter', clearElectricHide);
            electricModal.addEventListener('mouseleave', () => closeElectricInfoModal());
        }

        let waterHideTimer = null;
        const clearWaterHide = () => { if (waterHideTimer) { clearTimeout(waterHideTimer); waterHideTimer = null; } };
        const openWaterInfoModal = () => {
            clearWaterHide();
            loadWaterInfoTable().catch(() => {});
            document.body.appendChild(waterModal);
            setModalVisibility(waterModal, true);
        };
        if (waterIcon && waterModal) {
            waterIcon.addEventListener('click', (e) => { e.stopPropagation(); openWaterInfoModal(); });
            waterIcon.addEventListener('mouseenter', openWaterInfoModal);
            waterIcon.addEventListener('mouseleave', () => {
                clearWaterHide();
                waterHideTimer = setTimeout(() => closeWaterInfoModal(), 150);
            });
            waterModal.addEventListener('mouseenter', clearWaterHide);
            waterModal.addEventListener('mouseleave', () => closeWaterInfoModal());
        }

        let productionHideTimer = null;
        const clearProductionHide = () => { if (productionHideTimer) { clearTimeout(productionHideTimer); productionHideTimer = null; } };
        const openProductionInfoModal = () => {
            clearProductionHide();
            loadProductionInfoTable().catch(() => {});
            document.body.appendChild(productionModal);
            setModalVisibility(productionModal, true);
        };
        if (productionIcon && productionModal) {
            productionIcon.addEventListener('click', (e) => { e.stopPropagation(); openProductionInfoModal(); });
            productionIcon.addEventListener('mouseenter', openProductionInfoModal);
            productionIcon.addEventListener('mouseleave', () => {
                clearProductionHide();
                productionHideTimer = setTimeout(() => closeProductionInfoModal(), 150);
            });
            productionModal.addEventListener('mouseenter', clearProductionHide);
            productionModal.addEventListener('mouseleave', () => closeProductionInfoModal());
        }
    }

    function initializeModule(contentArea) {
    const currentTab = window.__currentTabId || 'operations';
    const render = ModuleComponents[currentTab] || ModuleComponents['operations'];
    render(contentArea);
}
