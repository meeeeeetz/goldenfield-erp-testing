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
                    <button id="open-building-modal" class="btn-icon-circle" style="background-color: #F7F18B; color: #1a1f2e;">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        <span class="btn-label">Report Daily Layer</span>
                    </button>
                    <button id="print-monthly-report-btn" class="btn-icon-circle" style="background-color: #F7F18B; color: #1a1f2e;">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        <span class="btn-label">Print Monthly Layer Report</span>
                    </button>
                    <button id="mass-vaccination-btn" class="btn-icon-circle" style="background-color: #F7F18B; color: #1a1f2e;">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        <span class="btn-label">Mass Vaccination</span>
                    </button>
                    <button id="add-remove-building-btn" class="btn-icon-circle" style="background-color: #EAD355; color: #1a1f2e;">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        <span class="btn-label">Add/Remove Buidling</span>
                    </button>
                    <button id="upload-bldg-report-admin-btn" class="btn-icon-circle" style="background-color: #D8A309; color: #fff;">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        <span class="btn-label">Upload Bldg Report Admin</span>
                    </button>
                </div>
                <div class="tracking-cards-row layer-cards-row">
                    <div class="card tracking-card">
                        <h3>Total Flocks</h3>
                        <p class="card-sub-label">total number of heads for the whole farm</p>
                        <div class="card-value-row">
                            <div class="card-value">115,000 heads</div>
                        </div>
                    </div>
                    <div class="card tracking-card">
                        <h3>Mortality Rate</h3>
                        <p class="card-sub-label">Daily Number of Mortality</p>
                        <div class="card-value-row">
                            <div class="card-value">40 heads</div>
                            <span class="trend-down">▼ 1%</span>
                        </div>
                        <p class="vs-last-month">VS yesterday</p>
                    </div>
                    <div class="card tracking-card">
                        <h3>Production Rate</h3>
                        <p class="card-sub-label">Daily Egg Production for the whole farm</p>
                        <div class="card-value-row">
                            <div class="card-value">70%</div>
                            <span class="trend-up">▲ 2%</span>
                        </div>
                    </div>
                    <div class="card tracking-card">
                        <h3>Electric Consumption</h3>
                        <p class="card-sub-label">Daily Electric usage for layer Buidlings</p>
                        <div class="card-value-row">
                            <div class="card-value">5340 KWH</div>
                            <span class="trend-up">▼ 5%</span>
                        </div>
                        <p class="vs-last-month">VS yesterday</p>
                    </div>
                    <div class="card tracking-card">
                        <h3>Water Consumption</h3>
                        <p class="card-sub-label">Daily water usage for layer buildings</p>
                        <div class="card-value-row">
                            <div class="card-value">5000 liter</div>
                            <span class="trend-up">▲ 5%</span>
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
                        <table class="data-table product-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Age</th>
                                    <th>Normal</th>
                                    <th>Sipon</th>
                                    <th>Prolapse</th>
                                    <th>Others</th>
                                    <th>Culls</th>
                                    <th>Medication 1</th>
                                    <th>Medication 1 Qty</th>
                                    <th>Medication 1 Unit</th>
                                    <th>Medication 2</th>
                                    <th>Medication 2 Qty</th>
                                    <th>Medication 2 Unit</th>
                                    <th>Medication 3</th>
                                    <th>Medication 3 Qty</th>
                                    <th>Medication 3 Unit</th>
                                    <th>Time Start</th>
                                    <th>Time Finish</th>
                                    <th>Electricity Usage</th>
                                    <th>Water Consumption</th>
                                    <th>Production Pcs</th>
                                    <th>Production Percentage</th>
                                    <th>Feeds Type</th>
                                    <th>Feeds Kilos</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
                                <tr><td colspan="24">&nbsp;</td></tr>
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
                                        <option value="701">Building 701</option>
                                        <option value="702">Building 702</option>
                                        <option value="703">Building 703</option>
                                        <option value="704">Building 704</option>
                                        <option value="705">Building 705</option>
                                        <option value="706">Building 706</option>
                                    </select>
                                </div>
                                <div class="modal-field">
                                    <label for="report-date">Date</label>
                                     <input type="text" id="report-date" placeholder="Date will be set automatically" />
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

        document.getElementById('print-monthly-report-btn').onclick = () => {
            switchTab('operations-layer-print-monthly');
        };
        const addRemoveModal = document.getElementById('add-remove-building-modal');
        const closeAddRemoveModal = () => addRemoveModal.classList.add('hidden');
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
            addRemoveModal.querySelectorAll('.modal-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
            document.getElementById('tab-add').classList.toggle('hidden', tab !== 'add');
            document.getElementById('tab-remove').classList.toggle('hidden', tab !== 'remove');
        };
        document.getElementById('add-remove-building-btn').onclick = async () => {
            switchAddRemoveTab('add');
            const nextId = await getNextBuildingId();
            document.getElementById('new-building-id').value = nextId;
            document.getElementById('new-building-name').value = '';
            document.getElementById('new-building-status').value = 'Active';
            addRemoveModal.classList.remove('hidden');
        };
        document.getElementById('close-addremove-modal-btn').onclick = closeAddRemoveModal;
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
        const prevDayData = {
            '701': { electric: '920', water: '4,600', production: '68' },
            '702': { electric: '880', water: '4,400', production: '65' },
            '703': { electric: '940', water: '4,700', production: '70' },
            '704': { electric: '850', water: '4,200', production: '62' },
            '705': { electric: '970', water: '4,900', production: '72' },
            '706': { electric: '900', water: '4,500', production: '66' }
        };
        const populatePrevDay = () => {
            const key = document.getElementById('report-building-select').value;
            const d = prevDayData[key] || { electric: '-', water: '-', production: '-' };
            document.getElementById('prev-electric').value = d.electric;
            document.getElementById('prev-water').value = d.water;
            document.getElementById('prev-production').value = d.production;
        };
        const closeLayerModal = () => layerModal.classList.add('hidden');

        document.getElementById('open-building-modal').onclick = () => {
            populatePrevDay();
            medCountSelect.value = '1';
            renderMedicationBlocks(1);
            const dateInput = document.getElementById('report-date');
            if (dateInput) {
                const today = new Date();
                const formatted = (today.getMonth() + 1).toString().padStart(2, '0') + '/' + today.getDate().toString().padStart(2, '0') + '/' + today.getFullYear();
                dateInput.value = formatted;
            }
            layerModal.classList.remove('hidden');
        };
        document.getElementById('close-building-modal-btn').onclick = closeLayerModal;
        document.getElementById('report-building-select').onchange = populatePrevDay;
        const medOptionsList = ['Vitamins', 'Antibiotics', 'Probiotics', 'Electrolytes', 'Coccidiostat', 'Vaccine'];
        const renderMedicationBlocks = (count) => {
            const container = document.getElementById('medication-entries');
            let html = '';
            for (let i = 0; i < count; i++) {
                const opts = medOptionsList.map(o => `<option value="${o.toLowerCase()}">${o}</option>`).join('');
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
        document.getElementById('save-building-btn').onclick = async () => {
            const building_id = document.getElementById('report-building-select').value;
            const date = document.getElementById('report-date').value;
            const electricReading = document.getElementById('electric-today').value;
            const waterReading = document.getElementById('water-today').value;
            const productionReading = document.getElementById('production-today').value;
            const medCount = parseInt(document.getElementById('med-count').value, 10);
            const medications = [];
            for (let i = 0; i < medCount; i++) {
                const m = document.getElementById('medication-select-' + i).value;
                const q = document.getElementById('med-quantity-' + i).value;
                const u = document.getElementById('med-unit-' + i).value;
                const r = document.getElementById('med-water-ratio-' + i).value;
                const ts = document.getElementById('med-time-start-' + i).value;
                const t = document.getElementById('med-time-finish-' + i).value;
                if (m) {
                    medications.push({ type: m, quantity: q, unit: u, water_ratio: r, time_start: ts, time_finish: t });
                }
            }

            const [normal, sipon, prolapse, others, culled] = [
                document.getElementById('mort-normal').value,
                document.getElementById('mort-sipon').value,
                document.getElementById('mort-prolapse').value,
                document.getElementById('mort-others').value,
                document.getElementById('mort-culled').value
            ];

            const payload = {
                building_id,
                date,
                mortalities: { normal, sipon, prolapse, others, culled },
                electricity_reading: electricReading,
                water_reading: waterReading,
                production_reading: productionReading,
                created_by: 'admin',
                medications
            };

            try {
                const res = await fetch('/api/layer-buildings-reports', {
                    method: 'POST',
                    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (!res.ok) {
                    const errorData = await res.json().catch(() => ({}));
                    throw new Error(errorData.error || 'Failed to save report');
                }

                alert('Daily Layer Report saved successfully');
                closeLayerModal();
            } catch (err) {
                console.error('Save report error:', err);
                alert(err.message || 'Failed to save report');
            }
        };
        const uploadBldgModal = document.getElementById('upload-bldg-report-modal');
        const closeUploadBldgModal = () => uploadBldgModal.classList.add('hidden');
        document.getElementById('upload-bldg-report-admin-btn').onclick = () => {
            uploadBldgModal.classList.remove('hidden');
        };
        document.getElementById('close-upload-bldg-modal-btn').onclick = closeUploadBldgModal;

        const massVaccModal = document.getElementById('mass-vaccination-modal');
        const closeMassVaccModal = () => massVaccModal.classList.add('hidden');
        document.getElementById('mass-vaccination-btn').onclick = async () => {
            document.getElementById('mass-vacc-search').value = '';
            document.getElementById('mass-vacc-search-results').style.display = 'none';
            document.getElementById('mass-vacc-table-body').innerHTML = '';
            massVaccModal.classList.remove('hidden');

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
        const closeEditMassVaccModal = () => editMassVaccModal.classList.add('hidden');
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

        async function loadBuildingViewTabs() {
            const container = document.getElementById('building-view-tabs');
            if (!container) return;
            try {
                const res = await fetch('/api/layer-buildings-reports/buildings/active', { headers: getAuthHeaders() });
                if (!res.ok) throw new Error('Failed to fetch buildings');
                const buildings = await res.json();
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
                    });
                });
            } catch (err) {
                console.error('Failed to load building view tabs', err);
                container.innerHTML = '<span style="color: #e74c3c; font-size: 14px;">Failed to load buildings</span>';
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
        loadMassVaccSchedule();
    }

    function initializeModule(contentArea) {
    const currentTab = window.__currentTabId || 'operations';
    const render = ModuleComponents[currentTab] || ModuleComponents['operations'];
    render(contentArea);
}
