if (typeof ModuleComponents === 'undefined') { window.ModuleComponents = {}; }

ModuleComponents['metz-schedule-maker'] = (container) => {
    container.innerHTML = `
        <div class="module-dashboard">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; width: 100%;">
                <h2>Schedule Maker ( Turks )</h2>
            </div>
            <div style="margin-top: 12px; display: flex; gap: 8px;">
                <button id="add-turks-employee-btn" class="btn-icon-circle">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>
                    <span class="btn-label">Add TURKS Employee</span>
                </button>
                <button id="add-turks-branch-btn" class="btn-icon-circle">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 2C8 2 5 5 5 9c0 3 3 5 7 11 4-6 7-8 7-11 0-4-3-7-7-7z"></path>
                        <circle cx="12" cy="9" r="2.5"></circle>
                        <line x1="12" y1="16" x2="12" y2="19"></line>
                    </svg>
                    <span class="btn-label">Add Turks Branch</span>
                </button>
                <button id="branch-staff-day-btn" class="btn-icon-circle">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                        <path d="M12 14v6"></path>
                        <path d="M9 17h6"></path>
                    </svg>
                    <span class="btn-label">Branch Staff/Day</span>
                </button>
                <button id="branch-shifts-btn" class="btn-icon-circle">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    <span class="btn-label">Branch Shifts</span>
                </button>
                <button id="create-schedule-btn" class="btn-icon-circle">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                        <line x1="12" y1="14" x2="12" y2="18"></line>
                        <line x1="9" y1="17" x2="15" y2="17"></line>
                    </svg>
                    <span class="btn-label">Create Schedule</span>
                </button>
</div>

        <!-- Scheduler Section -->
        <div id="scheduler-section" class="card" style="margin-top: 24px;">
            <div style="padding: 16px 20px; border-bottom: 1px solid #e2e8f0;">
                <h3 style="margin: 0 0 16px 0; font-size: 16px; font-weight: 600; color: #1a1f2e;">Drag & Drop Scheduler</h3>
                <div id="scheduler-date-bar" style="display: flex; gap: 12px; flex-wrap: wrap; align-items: flex-end;">
                    <div class="modal-field" style="flex: 1; min-width: 180px;">
                        <label>Date Start</label>
                        <input type="date" id="scheduler-date-start" style="width: 100%; padding: 8px; border: 1px solid #D6D6D6; border-radius: 6px; box-sizing: border-box;" />
                    </div>
                    <div class="modal-field" style="flex: 1; min-width: 180px;">
                        <label>Date End</label>
                        <input type="date" id="scheduler-date-end" style="width: 100%; padding: 8px; border: 1px solid #D6D6D6; border-radius: 6px; box-sizing: border-box;" />
                    </div>
                    <button id="scheduler-load-btn" class="btn-primary" style="height: 40px; padding: 0 20px;">Load Schedule</button>
                    <button id="scheduler-save-btn" class="btn-primary" style="height: 40px; padding: 0 20px; background: #16a34a;">Save Schedule</button>
                    <button id="scheduler-clear-btn" class="btn-secondary" style="height: 40px; padding: 0 20px;">Clear</button>
                    <span id="scheduler-status" style="margin-left: auto; font-size: 13px; color: #666;"></span>
                </div>
            </div>
            <div id="scheduler-grid-container" style="padding: 16px; width: 100%; max-width: 100%; box-sizing: border-box; overflow-x: hidden;">
                <div id="scheduler-grid-wrapper" style="display: flex; gap: 12px; width: 100%; min-width: 0;">
                    <!-- Left Sidebar: Employee Roster -->
                    <div id="scheduler-roster" style="width: 200px; flex-shrink: 0; min-width: 200px;">
                        <div style="margin-bottom: 8px;">
                            <label style="display: block; margin-bottom: 4px; font-weight: 600; font-size: 12px; color: #374151;">Employee Roster</label>
                            <input type="text" id="scheduler-roster-search" placeholder="Search..." style="width: 100%; padding: 6px 8px; border: 1px solid #D6D6D6; border-radius: 4px; box-sizing: border-box; font-size: 12px;" />
                        </div>
                        <div class="table-wrap" style="max-height: calc(100vh - 300px); overflow-y: auto;">
                            <table class="data-table" style="width: 100%; min-width: 0;">
                                <thead>
                                    <tr style="position: sticky; top: 0; background: #fff; z-index: 1;">
                                        <th style="width: 110px; text-align: left; padding: 6px 4px; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Employee</th>
                                        <th style="width: 50px; text-align: center; padding: 6px 4px; font-size: 11px;">Duties</th>
                                    </tr>
                                </thead>
                                <tbody id="scheduler-roster-body">
                                </tbody>
                            </table>
                        </div>
                    </div>
                    
                    <!-- Right Grid: Schedule Matrix -->
                    <div id="scheduler-main-grid" style="flex: 1; min-width: 0; width: 100%;">
                        <div id="scheduler-grid" style="width: 100%;"></div>
                    </div>
                </div>
            </div>
        </div>

        <div style="display: flex; gap: 16px; margin-top: 16px;">
                <div class="card" style="width: 25%; min-width: 300px;">
                    <h3 style="margin: 0 0 16px 0; font-size: 16px; font-weight: 600; color: #1a1f2e;">Turks Employee list</h3>
                    <div class="table-wrap">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Employee</th>
                                    <th>Department</th>
                                </tr>
                            </thead>
                            <tbody id="turks-employee-table-body">
                                <tr class="empty-row"><td colspan="2" style="height: 48px; background: rgba(0,0,0,0.03);">&nbsp;</td></tr>
                                <tr class="empty-row"><td colspan="2" style="height: 48px; background: rgba(0,0,0,0.03);">&nbsp;</td></tr>
                                <tr class="empty-row"><td colspan="2" style="height: 48px; background: rgba(0,0,0,0.03);">&nbsp;</td></tr>
                                <tr class="empty-row"><td colspan="2" style="height: 48px; background: rgba(0,0,0,0.03);">&nbsp;</td></tr>
                                <tr class="empty-row"><td colspan="2" style="height: 48px; background: rgba(0,0,0,0.03);">&nbsp;</td></tr>
                                <tr class="empty-row"><td colspan="2" style="height: 48px; background: rgba(0,0,0,0.03);">&nbsp;</td></tr>
                                <tr class="empty-row"><td colspan="2" style="height: 48px; background: rgba(0,0,0,0.03);">&nbsp;</td></tr>
                                <tr class="empty-row"><td colspan="2" style="height: 48px; background: rgba(0,0,0,0.03);">&nbsp;</td></tr>
                                <tr class="empty-row"><td colspan="2" style="height: 48px; background: rgba(0,0,0,0.03);">&nbsp;</td></tr>
                                <tr class="empty-row"><td colspan="2" style="height: 48px; background: rgba(0,0,0,0.03);">&nbsp;</td></tr>
                            </tbody>
                        </table>
                    </div>
                    <div class="pagination" id="turks-employee-pagination" style="display: flex; justify-content: center; gap: 6px; margin-top: 16px; flex-wrap: wrap;">
                        <button class="page-btn" id="turks-employee-first-btn" disabled>&laquo; 1st</button>
                        <button class="page-btn" id="turks-employee-prev-btn" disabled>&laquo; Prev</button>
                        <button class="page-btn active" id="turks-employee-page-1">1</button>
                        <button class="page-btn" id="turks-employee-next-btn" disabled>Next &raquo;</button>
                        <button class="page-btn" id="turks-employee-last-btn" disabled>Last &raquo;</button>
                    </div>
</div>
            </div>

        <!-- TURKS Employee Modal -->
        <div id="turks-employee-modal" class="modal hidden">
            <div class="modal-content" style="max-width: 700px; width: 95%;">
                <div class="modal-header-row">
                    <h3>TURKS Employee Management</h3>
                    <button class="modal-close-btn" id="close-turks-employee-modal">&times;</button>
                </div>
                <div class="modal-tabs">
                    <button class="modal-tab active" id="tab-create-turks-employee" onclick="switchTurksEmployeeTab('create')">Create Employee</button>
                    <button class="modal-tab" id="tab-manage-turks-employee" onclick="switchTurksEmployeeTab('manage')">Manage Employee</button>
                </div>
                
                <!-- Create Employee Tab -->
                <div id="panel-create-turks-employee" class="modal-tab-panel" style="display: block;">
                    <div class="modal-field">
                        <label>Employee CODE</label>
                        <input type="text" id="create-turks-emp-code" readonly placeholder="TuEmpID-1" />
                    </div>
                    <div class="modal-field">
                        <label>Employee Name</label>
                        <input type="text" id="create-turks-emp-name" placeholder="Enter employee name" />
                    </div>
                    <div class="modal-field">
                        <label>Employee Department</label>
                        <select id="create-turks-emp-department" class="modal-select">
                            <option value="">Select Department</option>
                        </select>
                    </div>
                    <div class="modal-field">
                        <label>Status</label>
                        <input type="text" id="create-turks-emp-status" readonly value="Active" style="background: #f5f5f5;" />
                    </div>
                    <div class="modal-tab-actions">
                        <button id="save-create-turks-employee-btn" class="btn-primary">Save</button>
                    </div>
                </div>
                
                <!-- Manage Employee Tab -->
                <div id="panel-manage-turks-employee" class="modal-tab-panel" style="display: none;">
                    <div class="modal-field">
                        <label>Search Employee</label>
                        <div style="position: relative;">
                            <input type="text" id="manage-turks-emp-search" placeholder="Search by employee name or code..." style="width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #D6D6D6; border-radius: 6px; font-size: 14px;" />
                            <div id="manage-turks-emp-search-results" style="position: absolute; top: 100%; left: 0; right: 0; background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; max-height: 200px; overflow-y: auto; z-index: 10; display: none; box-shadow: 0 4px 6px rgba(0,0,0,0.1);"></div>
                        </div>
                    </div>
                    <div class="modal-field">
                        <label>Employee CODE</label>
                        <input type="text" id="manage-turks-emp-code" readonly />
                    </div>
                    <div class="modal-field">
                        <label>Employee Name</label>
                        <input type="text" id="manage-turks-emp-name" placeholder="Enter employee name" />
                    </div>
                    <div class="modal-field">
                        <label>Employee Department</label>
                        <select id="manage-turks-emp-department" class="modal-select">
                            <option value="">Select Department</option>
                        </select>
                    </div>
                    <div class="modal-field">
                        <label>Status</label>
                        <select id="manage-turks-emp-status" class="modal-select">
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                    <div class="modal-tab-actions">
                        <button id="save-manage-turks-employee-btn" class="btn-primary">Save</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- TURKS Branch Modal -->
        <div id="turks-branch-modal" class="modal hidden">
            <div class="modal-content" style="max-width: 700px; width: 95%;">
                <div class="modal-header-row">
                    <h3>TURKS Branch Management</h3>
                    <button class="modal-close-btn" id="close-turks-branch-modal">&times;</button>
                </div>
                <div class="modal-tabs">
                    <button class="modal-tab active" id="tab-create-turks-branch" onclick="switchTurksBranchTab('create')">Create Branch</button>
                    <button class="modal-tab" id="tab-manage-turks-branch" onclick="switchTurksBranchTab('manage')">Manage Branch</button>
                </div>
                
                <!-- Create Branch Tab -->
                <div id="panel-create-turks-branch" class="modal-tab-panel" style="display: block;">
                    <div class="modal-field">
                        <label>Branch CODE</label>
                        <input type="text" id="create-turks-branch-code" readonly placeholder="TuBrID-1" />
                    </div>
                    <div class="modal-field">
                        <label>Branch Name</label>
                        <input type="text" id="create-turks-branch-name" placeholder="Enter branch name" />
                    </div>
                    <div class="modal-field">
                        <label>Branch Location</label>
                        <input type="text" id="create-turks-branch-location" placeholder="Enter branch location" />
                    </div>
                    <div class="modal-field">
                        <label>Status</label>
                        <input type="text" id="create-turks-branch-status" readonly value="Active" style="background: #f5f5f5;" />
                    </div>
                    <div class="modal-tab-actions">
                        <button id="save-create-turks-branch-btn" class="btn-primary">Save</button>
                    </div>
                </div>
                
                <!-- Manage Branch Tab -->
                <div id="panel-manage-turks-branch" class="modal-tab-panel" style="display: none;">
                    <div class="modal-field">
                        <label>Search Branch</label>
                        <div style="position: relative;">
                            <input type="text" id="manage-turks-branch-search" placeholder="Search by branch name or code..." style="width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #D6D6D6; border-radius: 6px; font-size: 14px;" />
                            <div id="manage-turks-branch-search-results" style="position: absolute; top: 100%; left: 0; right: 0; background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; max-height: 200px; overflow-y: auto; z-index: 10; display: none; box-shadow: 0 4px 6px rgba(0,0,0,0.1);"></div>
                        </div>
                    </div>
                    <div class="modal-field">
                        <label>Branch CODE</label>
                        <input type="text" id="manage-turks-branch-code" readonly />
                    </div>
                    <div class="modal-field">
                        <label>Branch Name</label>
                        <input type="text" id="manage-turks-branch-name" placeholder="Enter branch name" />
                    </div>
                    <div class="modal-field">
                        <label>Branch Location</label>
                        <input type="text" id="manage-turks-branch-location" placeholder="Enter branch location" />
                    </div>
                    <div class="modal-field">
                        <label>Status</label>
                        <select id="manage-turks-branch-status" class="modal-select">
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                    <div class="modal-tab-actions">
                        <button id="save-manage-turks-branch-btn" class="btn-primary">Save</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Schedule Creator Modal -->
        <div id="schedule-creator-modal" class="modal hidden">
            <div class="modal-content" style="max-width: 500px; width: 95%;">
                <div class="modal-header-row">
                    <h3>Schedule Creator</h3>
                    <button class="modal-close-btn" id="close-schedule-creator-modal">&times;</button>
                </div>
                <div style="padding: 20px;">
                    <div class="modal-field">
                        <label>Date Start</label>
                        <input type="date" id="schedule-date-start" />
                    </div>
                    <div class="modal-field">
                        <label>Date End</label>
                        <input type="date" id="schedule-date-end" />
                    </div>
                    <div class="modal-tab-actions" style="justify-content: flex-end; margin-top: 24px;">
                        <button id="schedule-creator-cancel-btn" class="btn-secondary" style="margin-right: 8px;">Cancel</button>
                        <button id="schedule-creator-ok-btn" class="btn-primary">OK</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Schedule Detail Modal -->
        <div id="schedule-detail-modal" class="modal hidden">
            <div class="modal-content" style="max-width: 1200px; width: 95%; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header-row">
                    <h3>Schedule Details</h3>
                    <button class="modal-close-btn" id="close-schedule-detail-modal">&times;</button>
                </div>
                <div style="padding: 20px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                        <div>
                            <span id="schedule-detail-date-range" style="font-weight: 600; color: #1a1f2e;"></span>
                        </div>
                        <div style="display: flex; gap: 8px;">
                            <button id="schedule-detail-save-btn" class="btn-primary">Continue</button>
                        </div>
                    </div>
                    <div class="table-wrap" style="overflow-x: auto; overflow-y: visible;">
                        <table class="data-table" style="min-width: 100%; width: max-content;">
                            <thead>
                                <tr>
                                    <th style="width: 70px; text-align: center; padding: 8px 4px; font-size: 13px; font-weight: 600;">Day</th>
                                    <th style="width: 100px; text-align: center; padding: 8px 4px; font-size: 13px; font-weight: 600;">Day of the Week</th>
                                </tr>
                            </thead>
                            <tbody id="schedule-detail-table-body">
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

        <!-- Branch Staff/Day Modal -->
        <div id="branch-staff-day-modal" class="modal hidden">
            <div class="modal-content" style="max-width: 600px; width: 95%;">
                <div class="modal-header-row">
                    <h3>Branch Staff / Day</h3>
                    <button class="modal-close-btn" id="close-branch-staff-day-modal">&times;</button>
                </div>
                <div style="padding: 20px;">
                    <div class="modal-field">
                        <label>Branch</label>
                        <select id="branch-staff-day-branch" class="modal-select">
                            <option value="">Select Branch</option>
                        </select>
                    </div>
                    <div id="branch-staff-day-table-container" style="display: none; margin-top: 16px;">
                        <div class="table-wrap">
                            <table class="data-table" style="min-width: 500px;">
                                <thead>
                                    <tr>
                                        <th style="width: 150px;">Day of the Week</th>
                                        <th>Number of Pax</th>
                                    </tr>
                                </thead>
                                <tbody id="branch-staff-day-table-body">
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="modal-tab-actions" style="justify-content: flex-end; margin-top: 24px;">
                        <button id="branch-staff-day-cancel-btn" class="btn-secondary" style="margin-right: 8px;">Cancel</button>
                        <button id="branch-staff-day-save-btn" class="btn-primary">Save</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Branch Shifts Modal -->
        <div id="branch-shifts-modal" class="modal hidden">
            <div class="modal-content" style="max-width: 800px; width: 95%;">
                <div class="modal-header-row">
                    <h3>Branch Shifts</h3>
                    <button class="modal-close-btn" id="close-branch-shifts-modal">&times;</button>
                </div>
                <div style="padding: 20px;">
                    <div class="modal-field">
                        <label>Branch</label>
                        <div style="position: relative;">
                            <input type="text" id="branch-shifts-search" placeholder="Type to search branch..." style="width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #D6D6D6; border-radius: 6px; font-size: 14px;" />
                            <div id="branch-shifts-search-results" style="position: absolute; top: 100%; left: 0; right: 0; background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; max-height: 200px; overflow-y: auto; z-index: 10; display: none; box-shadow: 0 4px 6px rgba(0,0,0,0.1);"></div>
                        </div>
                        <input type="hidden" id="branch-shifts-selected-branch" />
                    </div>
                    <div id="branch-shifts-table-container" style="margin-top: 16px; display: none;">
                        <div class="table-wrap">
                            <table class="data-table" style="min-width: 600px;">
                                <thead>
                                    <tr>
                                        <th style="width: 150px;">Branch</th>
                                        <th style="width: 150px;">Shift Name</th>
                                        <th style="width: 120px;">Time Start</th>
                                        <th style="width: 120px;">Time End</th>
                                        <th style="width: 80px;">Action</th>
                                    </tr>
                                </thead>
                                <tbody id="branch-shifts-table-body">
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="modal-tab-actions" style="justify-content: flex-end; margin-top: 24px;">
                        <button id="branch-shifts-cancel-btn" class="btn-secondary" style="margin-right: 8px;">Cancel</button>
                        <button id="branch-shifts-save-btn" class="btn-primary">Save All</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Employee Request Modal -->
        <div id="employee-request-modal" class="modal hidden">
            <div class="modal-content" style="max-width: 900px; width: 95%;">
                <div class="modal-header-row">
                    <h3>Employee Request</h3>
                    <button class="modal-close-btn" id="close-employee-request-modal">&times;</button>
                </div>
                <div style="padding: 20px;">
                    <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px;">
                        <div class="modal-field" style="flex: 1; min-width: 200px;">
                            <label>Employee</label>
                            <div style="position: relative;">
                                <input type="text" id="employee-request-employee" placeholder="Type to search employee..." style="width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #D6D6D6; border-radius: 6px; font-size: 14px;" />
                                <div id="employee-request-search-results" style="position: absolute; top: 100%; left: 0; right: 0; background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; max-height: 200px; overflow-y: auto; z-index: 10; display: none; box-shadow: 0 4px 6px rgba(0,0,0,0.1);"></div>
                            </div>
                        </div>
                        <div class="modal-field" style="flex: 1; min-width: 180px;">
                            <label>Department</label>
                            <input type="text" id="employee-request-department" readonly placeholder="Auto-filled from employee" style="background: #f5f5f5; width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #D6D6D6; border-radius: 6px; font-size: 14px;" />
                        </div>
                        <div class="modal-field" style="flex: 1; min-width: 150px;">
                            <label>Date Request</label>
                            <input type="date" id="employee-request-date" style="width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #D6D6D6; border-radius: 6px; font-size: 14px;" />
                        </div>
                        <div style="display: flex; align-items: flex-end;">
                            <button id="employee-request-add-btn" class="btn-primary" style="height: 40px; padding: 0 20px; font-size: 14px;">Add</button>
                        </div>
                    </div>
                    <div style="margin-top: 16px;">
                        <h4 style="margin: 0 0 12px 0; font-size: 14px; font-weight: 600; color: #1a1f2e;">Requests List</h4>
                        <div class="table-wrap">
                            <table class="data-table" style="min-width: 600px;">
                                <thead>
                                    <tr>
                                        <th style="width: 200px; text-align: center; padding: 8px 4px; font-size: 13px; font-weight: 600;">Employee</th>
                                        <th style="width: 200px; text-align: center; padding: 8px 4px; font-size: 13px; font-weight: 600;">Department</th>
                                        <th style="width: 130px; text-align: center; padding: 8px 4px; font-size: 13px; font-weight: 600;">Date Request</th>
                                        <th style="width: 80px; text-align: center; padding: 8px 4px; font-size: 13px; font-weight: 600;">Action</th>
                                    </tr>
                                </thead>
                                <tbody id="employee-request-list-body">
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="modal-tab-actions" style="justify-content: flex-end; margin-top: 24px;">
                        <button id="employee-request-cancel-btn" class="btn-secondary" style="margin-right: 8px;">Cancel</button>
                        <button id="employee-request-save-btn" class="btn-primary">Save All</button>
                    </div>
                </div>
            </div>
        </div>
    `;
};

function initializeModule(contentArea) {
    const currentTab = window.__currentTabId || 'metz-schedule-maker';
    const render = ModuleComponents[currentTab] || ModuleComponents['metz-schedule-maker'];
    if (typeof render === 'function') {
      render(contentArea);
    }

    // Scheduler variables (must be declared before initScheduler call)
    let schedulerDateStart = null;
    let schedulerDateEnd = null;
    let schedulerLoadBtn = null;
    let schedulerSaveBtn = null;
    let schedulerClearBtn = null;
    let schedulerStatus = null;
    let schedulerRosterBody = null;
    let schedulerRosterSearch = null;
    let schedulerGrid = null;
    let schedulerSection = null;

    let allEmployees = [];
    let latestBranches = [];
    let branchShiftsCache = {};
    let warnings = [];
    let scheduleAssignments = {}; // Key: `${date}|${branch_code}|${shift_name}` -> array of employee objects (max 4)
    let employeeDutyCounts = {};
    let currentDateRange = null;
    let branchMap = {}; // {branch_code: [employees]}
    let branchNames = {}; // {branch_code: branch_name}

    // Load employees on init
    loadTurksEmployees();

    // Load active branches for employee department dropdowns
    async function loadActiveBranches() {
        try {
            const token = localStorage.getItem('goldenfield_auth_token');
            const res = await fetch('/api/metzeler/turks/branches', {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            if (!res.ok) {
                throw new Error('Failed to load branches');
            }
            const branches = await res.json();
            const activeBranches = branches.filter(b => b.status === 'Active');
            
            const createDept = document.getElementById('create-turks-emp-department');
            const manageDept = document.getElementById('manage-turks-emp-department');
            
            const options = activeBranches.map(b => 
                `<option value="${b.branch_code}">${b.branch_name}</option>`
            ).join('');
            
            if (createDept) {
                createDept.innerHTML = '<option value="">Select Department</option>' + options;
            }
            if (manageDept) {
                manageDept.innerHTML = '<option value="">Select Department</option>' + options;
            }
        } catch (err) {
            console.error('Failed to load branches:', err);
        }
    }

    // Load active employees into the table
    async function loadTurksEmployees() {
        try {
            const token = localStorage.getItem('goldenfield_auth_token');
            
            // Fetch both employees and branches in parallel
            const [employeesRes, branchesRes] = await Promise.all([
                fetch('/api/metzeler/turks/employees', { headers: token ? { 'Authorization': `Bearer ${token}` } : {} }),
                fetch('/api/metzeler/turks/branches', { headers: token ? { 'Authorization': `Bearer ${token}` } : {} })
            ]);
            
            if (!employeesRes.ok) throw new Error('Failed to load employees');
            if (!branchesRes.ok) throw new Error('Failed to load branches');
            
            const employees = await employeesRes.json();
            const branches = await branchesRes.json();
            
            // Create branch code -> branch name mapping
            const branchMap = {};
            branches.forEach(b => { branchMap[b.branch_code] = b.branch_name; });
            
            const activeEmployees = employees.filter(e => e.status === 'Active');
            
            const tbody = document.getElementById('turks-employee-table-body');
            if (!tbody) return;
            
            if (activeEmployees.length === 0) {
                tbody.innerHTML = Array(10).fill('<tr class="empty-row"><td colspan="2" style="height: 48px; background: rgba(0,0,0,0.03);">&nbsp;</td></tr>').join('');
                return;
            }
            
            tbody.innerHTML = activeEmployees.map(e => `
                <tr>
                    <td>${e.employee_name}</td>
                    <td>${branchMap[e.employee_department] || e.employee_department}</td>
                </tr>
            `).join('');
            
            // Fill remaining rows with empty rows to keep 10 rows visible
            const remaining = 10 - activeEmployees.length;
            if (remaining > 0) {
                tbody.innerHTML += Array(remaining).fill('<tr class="empty-row"><td colspan="2" style="height: 48px; background: rgba(0,0,0,0.03);">&nbsp;</td></tr>').join('');
            }
        } catch (err) {
            console.error('Failed to load employees:', err);
        }
    }

    // Open TURKS Employee Modal
    const addEmpBtn = document.getElementById('add-turks-employee-btn');
    const empModal = document.getElementById('turks-employee-modal');
    const closeEmpBtn = document.getElementById('close-turks-employee-modal');

    if (addEmpBtn && empModal) {
        addEmpBtn.onclick = async () => {
            empModal.classList.remove('hidden');
            loadActiveBranches();
            // Load next employee code
            const codeInput = document.getElementById('create-turks-emp-code');
            if (codeInput && (!codeInput.value || codeInput.value === '')) {
                try {
                    const token = localStorage.getItem('goldenfield_auth_token');
                    const res = await fetch('/api/metzeler/turks/employees/next-code', {
                        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
                    });
                    if (res.ok) {
                        const data = await res.json();
                        codeInput.value = data.employee_code;
                    }
                } catch (e) {
                    console.error('Failed to fetch next employee code:', e);
                }
            }
        };
    }
    if (closeEmpBtn && empModal) {
        closeEmpBtn.onclick = () => {
            empModal.classList.add('hidden');
        };
    }
    if (empModal) {
        empModal.onclick = (e) => {
            if (e.target === empModal) empModal.classList.add('hidden');
        };
    }

    // Open TURKS Branch Modal
    const addBranchBtn = document.getElementById('add-turks-branch-btn');
    const branchModal = document.getElementById('turks-branch-modal');
    const closeBranchBtn = document.getElementById('close-turks-branch-modal');

    if (addBranchBtn && branchModal) {
        addBranchBtn.onclick = async () => {
            branchModal.classList.remove('hidden');
            // Fetch next branch code when opening create tab
            const codeInput = document.getElementById('create-turks-branch-code');
            if (codeInput && codeInput.value === '' || codeInput.placeholder) {
                try {
                    const token = localStorage.getItem('goldenfield_auth_token');
                    const res = await fetch('/api/metzeler/turks/branches/next-code', {
                        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
                    });
                    if (res.ok) {
                        const data = await res.json();
                        codeInput.value = data.branch_code;
                    }
                } catch (e) {
                    console.error('Failed to fetch next branch code:', e);
                }
            }
        };
    }
    if (closeBranchBtn && branchModal) {
        closeBranchBtn.onclick = () => {
            branchModal.classList.add('hidden');
        };
    }
    if (branchModal) {
        branchModal.onclick = (e) => {
            if (e.target === branchModal) branchModal.classList.add('hidden');
        };
    }

    // Tab switching for Employee
    window.switchTurksEmployeeTab = (tab) => {
        const createPanel = document.getElementById('panel-create-turks-employee');
        const managePanel = document.getElementById('panel-manage-turks-employee');
        const createTab = document.getElementById('tab-create-turks-employee');
        const manageTab = document.getElementById('tab-manage-turks-employee');

        if (tab === 'create') {
            createPanel.style.display = 'block';
            managePanel.style.display = 'none';
            createTab.classList.add('active');
            manageTab.classList.remove('active');
        } else {
            createPanel.style.display = 'none';
            managePanel.style.display = 'block';
            createTab.classList.remove('active');
            manageTab.classList.add('active');
        }
    };

    // Tab switching for Branch
    window.switchTurksBranchTab = (tab) => {
        const createPanel = document.getElementById('panel-create-turks-branch');
        const managePanel = document.getElementById('panel-manage-turks-branch');
        const createTab = document.getElementById('tab-create-turks-branch');
        const manageTab = document.getElementById('tab-manage-turks-branch');

        if (tab === 'create') {
            createPanel.style.display = 'block';
            managePanel.style.display = 'none';
            createTab.classList.add('active');
            manageTab.classList.remove('active');
        } else {
            createPanel.style.display = 'none';
            managePanel.style.display = 'block';
            createTab.classList.remove('active');
            manageTab.classList.add('active');
        }
    };

    // Save Create Branch
    const saveCreateBranchBtn = document.getElementById('save-create-turks-branch-btn');
    if (saveCreateBranchBtn) {
        saveCreateBranchBtn.onclick = async () => {
            const branch_code = document.getElementById('create-turks-branch-code').value;
            const branch_name = document.getElementById('create-turks-branch-name').value;
            const branch_location = document.getElementById('create-turks-branch-location').value;

            if (!branch_code || !branch_name) {
                alert('Branch Code and Branch Name are required');
                return;
            }

            try {
                const token = localStorage.getItem('goldenfield_auth_token');
                const res = await fetch('/api/metzeler/turks/branches', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify({ branch_code, branch_name, branch_location: branch_location || null })
                });

                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.error || 'Failed to create branch');
                }

                const branch = await res.json();
                alert('Branch created successfully!');
                branchModal.classList.add('hidden');
                // Reset form
                document.getElementById('create-turks-branch-code').value = '';
                document.getElementById('create-turks-branch-name').value = '';
                document.getElementById('create-turks-branch-location').value = '';
                // Refresh table would go here
            } catch (err) {
                alert('Error: ' + err.message);
            }
        };
    }

    // Save Manage Branch
    const saveManageBranchBtn = document.getElementById('save-manage-turks-branch-btn');
    if (saveManageBranchBtn) {
        saveManageBranchBtn.onclick = async () => {
            const branch_id = document.getElementById('manage-turks-branch-code').dataset.id;
            const branch_name = document.getElementById('manage-turks-branch-name').value;
            const branch_location = document.getElementById('manage-turks-branch-location').value;
            const status = document.getElementById('manage-turks-branch-status').value;

            if (!branch_id) {
                alert('No branch selected');
                return;
            }

            try {
                const token = localStorage.getItem('goldenfield_auth_token');
                const res = await fetch(`/api/metzeler/turks/branches/${branch_id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify({ branch_name, branch_location: branch_location || null, status })
                });

                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.error || 'Failed to update branch');
                }

                const branch = await res.json();
                alert('Branch updated successfully!');
                // Refresh search results would go here
            } catch (err) {
                alert('Error: ' + err.message);
            }
        };
    }

    // Search Branch in Manage Tab
    const manageSearchInput = document.getElementById('manage-turks-branch-search');
    if (manageSearchInput) {
        let searchTimeout;
        manageSearchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(async () => {
                const query = manageSearchInput.value.trim();
                if (query.length < 2) return;
                try {
                    const token = localStorage.getItem('goldenfield_auth_token');
                    const res = await fetch(`/api/metzeler/turks/branches/search?q=${encodeURIComponent(query)}`, {
                        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
                    });
                    if (!res.ok) throw new Error('Search failed');
                    const branches = await res.json();
                    renderBranchSearchResults(branches);
                } catch (err) {
                    console.error('Search error:', err);
                }
            }, 300);
        });
    }

    function renderBranchSearchResults(branches) {
        const container = document.getElementById('manage-turks-branch-search-results');
        if (!container) return;
        if (branches.length === 0) {
            container.innerHTML = '<div style="padding: 12px; color: #666;">No branches found</div>';
            container.style.display = 'block';
            return;
        }
        container.innerHTML = branches.map(b => `
            <div style="padding: 10px 12px; cursor: pointer; border-bottom: 1px solid #eee;" 
                 data-id="${b.id}" 
                 data-code="${b.branch_code}"
                 data-name="${b.branch_name}"
                 data-location="${b.branch_location || ''}"
                 data-status="${b.status}"
                 onmouseover="this.style.background='#f5f5f5'" 
                 onmouseout="this.style.background='white'">
                <strong>${b.branch_name}</strong> (${b.branch_code})
            </div>
        `).join('');
        container.style.display = 'block';

        container.querySelectorAll('[data-id]').forEach(item => {
            item.onclick = () => {
                document.getElementById('manage-turks-branch-code').value = item.dataset.code;
                document.getElementById('manage-turks-branch-code').dataset.id = item.dataset.id;
                document.getElementById('manage-turks-branch-name').value = item.dataset.name;
                document.getElementById('manage-turks-branch-location').value = item.dataset.location;
                        document.getElementById('manage-turks-branch-status').value = item.dataset.status;
                        container.style.display = 'none';
                        document.getElementById('manage-turks-branch-search').value = '';
                    };
        });
    }

    // Hide search results when clicking outside
    document.addEventListener('click', (e) => {
        const container = document.getElementById('manage-turks-branch-search-results');
        const searchInput = document.getElementById('manage-turks-branch-search');
        if (container && searchInput && !container.contains(e.target) && e.target !== searchInput) {
            container.style.display = 'none';
        }
    });

    // ==================== TURKS EMPLOYEE MANAGEMENT ====================

    // Save Create Employee
    const saveCreateEmpBtn = document.getElementById('save-create-turks-employee-btn');
    if (saveCreateEmpBtn) {
        saveCreateEmpBtn.onclick = async () => {
            const employee_code = document.getElementById('create-turks-emp-code').value;
            const employee_name = document.getElementById('create-turks-emp-name').value;
            const employee_department = document.getElementById('create-turks-emp-department').value;

            if (!employee_code || !employee_name || !employee_department) {
                alert('Employee Code, Name, and Department are required');
                return;
            }

            try {
                const token = localStorage.getItem('goldenfield_auth_token');
                const res = await fetch('/api/metzeler/turks/employees', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify({ employee_code, employee_name, employee_department })
});

                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.error || 'Failed to create employee');
                }
                const employee = await res.json();
                alert('Employee created successfully!');
                empModal.classList.add('hidden');
                // Reset form
                document.getElementById('create-turks-emp-code').value = '';
                document.getElementById('create-turks-emp-name').value = '';
                document.getElementById('create-turks-emp-department').value = '';
                // Refresh employee list
                loadTurksEmployees();
                // Refresh scheduler roster if visible
                if (schedulerSection && !schedulerSection.classList.contains('hidden')) {
                    refreshSchedulerRoster();
                }
            } catch (err) {
                alert('Error: ' + err.message);
            }
        };
    }

    // Save Manage Employee
    const saveManageEmpBtn = document.getElementById('save-manage-turks-employee-btn');
    if (saveManageEmpBtn) {
        saveManageEmpBtn.onclick = async () => {
            const employee_id = document.getElementById('manage-turks-emp-code').dataset.id;
            const employee_name = document.getElementById('manage-turks-emp-name').value;
            const employee_department = document.getElementById('manage-turks-emp-department').value;
            const status = document.getElementById('manage-turks-emp-status').value;

            if (!employee_id) {
                alert('No employee selected');
                return;
            }

            try {
                const token = localStorage.getItem('goldenfield_auth_token');
                const res = await fetch(`/api/metzeler/turks/employees/${employee_id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify({ employee_name, employee_department, status })
});

                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.error || 'Failed to update employee');
                }

                const employee = await res.json();

                alert('Employee updated successfully!');
                // Refresh employee list
                loadTurksEmployees();
                if (schedulerSection && !schedulerSection.classList.contains('hidden')) {
                    refreshSchedulerRoster();
                }
            } catch (err) {
                alert('Error: ' + err.message);
            }
        };
    }

    // Search Employee in Manage Tab
    const manageEmpSearchInput = document.getElementById('manage-turks-emp-search');
    if (manageEmpSearchInput) {
        let searchTimeout;
        manageEmpSearchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(async () => {
                const query = manageEmpSearchInput.value.trim();
                if (query.length < 2) return;
                try {
                    const token = localStorage.getItem('goldenfield_auth_token');
                    const res = await fetch(`/api/metzeler/turks/employees/search?q=${encodeURIComponent(query)}`, {
                        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
                    });
                    if (!res.ok) throw new Error('Search failed');
                    const employees = await res.json();
                    renderEmployeeSearchResults(employees);
                } catch (err) {
                    console.error('Search error:', err);
                }
            }, 300);
        });
    }

    function renderEmployeeSearchResults(employees) {
        const container = document.getElementById('manage-turks-emp-search-results');
        if (!container) return;
        if (employees.length === 0) {
            container.innerHTML = '<div style="padding: 12px; color: #666;">No employees found</div>';
            container.style.display = 'block';
            return;
        }
        container.innerHTML = employees.map(e => `
            <div style="padding: 10px 12px; cursor: pointer; border-bottom: 1px solid #eee;" 
                 data-id="${e.id}" 
                 data-code="${e.employee_code}"
                 data-name="${e.employee_name}"
                 data-department="${e.employee_department}"
                 data-status="${e.status}"
                 onmouseover="this.style.background='#f5f5f5'" 
                 onmouseout="this.style.background='white'">
                <strong>${e.employee_name}</strong> (${e.employee_code})
            </div>
        `).join('');
        container.style.display = 'block';

        container.querySelectorAll('[data-id]').forEach(item => {
            item.onclick = () => {
                document.getElementById('manage-turks-emp-code').value = item.dataset.code;
                document.getElementById('manage-turks-emp-code').dataset.id = item.dataset.id;
                document.getElementById('manage-turks-emp-name').value = item.dataset.name;
                document.getElementById('manage-turks-emp-department').value = item.dataset.department;
                document.getElementById('manage-turks-emp-status').value = item.dataset.status;
                container.style.display = 'none';
                manageEmpSearchInput.value = '';
            };
        });
    }

    // Hide employee search results when clicking outside
    document.addEventListener('click', (e) => {
        const container = document.getElementById('manage-turks-emp-search-results');
        const searchInput = document.getElementById('manage-turks-emp-search');
        if (container && searchInput && !container.contains(e.target) && e.target !== searchInput) {
            container.style.display = 'none';
        }
    });

    // Load next employee code when switching to create tab
    const createEmpTab = document.getElementById('tab-create-turks-employee');
    if (createEmpTab) {
        createEmpTab.addEventListener('click', async () => {
            const codeInput = document.getElementById('create-turks-emp-code');
            if (codeInput && (!codeInput.value || codeInput.value === '')) {
                try {
                    const token = localStorage.getItem('goldenfield_auth_token');
                    const res = await fetch('/api/metzeler/turks/employees/next-code', {
                        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
                    });
                    if (res.ok) {
                        const data = await res.json();
                        codeInput.value = data.employee_code;
                    }
                } catch (e) {
                    console.error('Failed to fetch next employee code:', e);
                }
            }
        });
    }

    // Schedule Creator Modal
    const createScheduleBtn = document.getElementById('create-schedule-btn');
    const scheduleModal = document.getElementById('schedule-creator-modal');
    const closeScheduleBtn = document.getElementById('close-schedule-creator-modal');
    const cancelScheduleBtn = document.getElementById('schedule-creator-cancel-btn');
    const okScheduleBtn = document.getElementById('schedule-creator-ok-btn');

    if (createScheduleBtn && scheduleModal) {
        createScheduleBtn.onclick = () => {
            // Calculate next period based on current date
            const today = new Date();
            const currentDay = today.getDate();
            const currentMonth = today.getMonth();
            const currentYear = today.getFullYear();
            
            let dateStart, dateEnd;
            
            if (currentDay <= 15) {
                // First half of month (1-15) -> show second half (16 to end of month)
                dateStart = new Date(currentYear, currentMonth, 16);
                // Get last day of current month
                const lastDay = new Date(currentYear, currentMonth + 1, 0).getDate();
                dateEnd = new Date(currentYear, currentMonth, lastDay);
            } else {
                // Second half of month (16+) -> show first half of next month (1-15)
                dateStart = new Date(currentYear, currentMonth + 1, 1);
                dateEnd = new Date(currentYear, currentMonth + 1, 15);
            }
            
            // Format as YYYY-MM-DD for input (use local date components to avoid timezone issues)
            const formatDate = (d) => {
                const year = d.getFullYear();
                const month = String(d.getMonth() + 1).padStart(2, '0');
                const day = String(d.getDate()).padStart(2, '0');
                return `${year}-${month}-${day}`;
            };
            
            document.getElementById('schedule-date-start').value = formatDate(dateStart);
            document.getElementById('schedule-date-end').value = formatDate(dateEnd);
            
            scheduleModal.classList.remove('hidden');
        };
    }
    const closeScheduleModal = () => {
        if (scheduleModal) scheduleModal.classList.add('hidden');
    };
    if (closeScheduleBtn) closeScheduleBtn.onclick = closeScheduleModal;
    if (cancelScheduleBtn) cancelScheduleBtn.onclick = closeScheduleModal;
    if (scheduleModal) {
        scheduleModal.onclick = (e) => {
            if (e.target === scheduleModal) closeScheduleModal();
        };
    }
    if (okScheduleBtn) {
        okScheduleBtn.onclick = async () => {
            const dateStart = document.getElementById('schedule-date-start').value;
            const dateEnd = document.getElementById('schedule-date-end').value;
            
            if (!dateStart || !dateEnd) {
                alert('Please select both Date Start and Date End');
                return;
            }
            
            if (new Date(dateStart) > new Date(dateEnd)) {
                alert('Date Start cannot be after Date End');
                return;
            }
            
            closeScheduleModal();
            
            // Open schedule detail modal and populate table
            openScheduleDetailModal(dateStart, dateEnd);
        };
    }

    // Schedule Detail Modal
    let scheduleDetailModal = null;
    let scheduleDetailCloseBtn = null;
    let scheduleDetailSaveBtn = null;
    let scheduleDetailDateRange = null;
    let scheduleDetailTableBody = null;

    function openScheduleDetailModal(dateStart, dateEnd) {
        // Store date range globally for later use
        window.currentScheduleDateRange = { start: dateStart, end: dateEnd };
        
        // Initialize modal elements if not already
        if (!scheduleDetailModal) {
            scheduleDetailModal = document.getElementById('schedule-detail-modal');
            scheduleDetailCloseBtn = document.getElementById('close-schedule-detail-modal');
            scheduleDetailSaveBtn = document.getElementById('schedule-detail-save-btn');
            scheduleDetailDateRange = document.getElementById('schedule-detail-date-range');
            scheduleDetailTableBody = document.getElementById('schedule-detail-table-body');
            
            if (scheduleDetailCloseBtn) scheduleDetailCloseBtn.onclick = () => scheduleDetailModal.classList.add('hidden');
            if (scheduleDetailModal) {
                scheduleDetailModal.onclick = (e) => {
                    if (e.target === scheduleDetailModal) scheduleDetailModal.classList.add('hidden');
                };
            }
            if (scheduleDetailSaveBtn) {
                scheduleDetailSaveBtn.onclick = () => {
                    // Store the schedule data temporarily and open Employee Request modal
                    collectScheduleDataAndOpenEmployeeRequest();
                };
            }
        }
        
        // Format date range for display
        const startDate = new Date(dateStart);
        const endDate = new Date(dateEnd);
        const options = { month: 'long', day: 'numeric', year: 'numeric' };
        scheduleDetailDateRange.textContent = `${startDate.toLocaleDateString('en-US', options)} - ${endDate.toLocaleDateString('en-US', options)}`;
        
        // Fetch active branches and populate table
        populateScheduleDetailTable(dateStart, dateEnd);
        
        scheduleDetailModal.classList.remove('hidden');
    }

    async function populateScheduleDetailTable(dateStart, dateEnd) {
        try {
            const token = localStorage.getItem('goldenfield_auth_token');
            
            // Fetch both branches and staff day settings in parallel
            const [branchesRes, staffDayRes] = await Promise.all([
                fetch('/api/metzeler/turks/branches', { headers: token ? { 'Authorization': `Bearer ${token}` } : {} }),
                fetch('/api/metzeler/turks/branch-staff-day/all', { headers: token ? { 'Authorization': `Bearer ${token}` } : {} })
            ]);
            
            if (!branchesRes.ok) throw new Error('Failed to load branches');
            const branches = await branchesRes.json();
            const activeBranches = branches.filter(b => b.status === 'Active');
            
            // Build staff day map: branch_code -> { day_of_week -> pax }
            let staffDayMap = {};
            if (staffDayRes.ok) {
                const staffDayData = await staffDayRes.json();
                staffDayData.forEach(item => {
                    if (!staffDayMap[item.branch_code]) staffDayMap[item.branch_code] = {};
                    staffDayMap[item.branch_code][item.day_of_week] = item.pax;
                });
            }

            // Update table header with branch columns
            const table = scheduleDetailTableBody.closest('table');
            if (table) {
                const thead = table.querySelector('thead tr');
                const branchHeaders = activeBranches.map(b => 
                    `<th style="width: 80px; text-align: center; padding: 8px 4px; font-size: 13px; font-weight: 600;">${b.branch_name}</th>`
                ).join('');
                thead.innerHTML = `
                    <th style="width: 70px; text-align: center; padding: 8px 4px; font-size: 13px; font-weight: 600;">Day</th>
                    <th style="width: 100px; text-align: center; padding: 8px 4px; font-size: 13px; font-weight: 600;">Day of the Week</th>
                    ${branchHeaders}
                `;
            }
            
            // Generate rows for each day in range
            const rows = [];
            const start = new Date(dateStart);
            const end = new Date(dateEnd);
            const current = new Date(start);
            
            const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
            
            while (current <= end) {
                const dayOfWeek = dayNames[current.getDay()];
                const dayStr = `${monthNames[current.getMonth()]} ${current.getDate()}`;
                const dateKey = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`;
                
                const branchCells = activeBranches.map(branch => {
                    const savedPax = staffDayMap[branch.branch_code]?.[dayOfWeek] || '';
                    return `<td style="padding: 4px 2px;"><input type="number" class="pax-input" min="0" value="${savedPax}" placeholder="0" data-branch-code="${branch.branch_code}" data-date="${dateKey}" data-day-of-week="${dayOfWeek}" style="width: 72px; height: 38px; padding: 6px 8px; border: 1px solid #D6D6D6; border-radius: 4px; font-size: 16px; text-align: center; box-sizing: border-box;"></td>`;
                }).join('');
                
                rows.push(`
                    <tr data-date="${dateKey}" data-day-of-week="${dayOfWeek}" style="vertical-align: middle;">
                        <td style="padding: 8px 6px; font-size: 13px; white-space: nowrap; text-align: center;">${dayStr}</td>
                        <td style="padding: 8px 6px; font-size: 13px; font-weight: 600; text-align: center;">${dayOfWeek}</td>
                        ${branchCells}
                    </tr>
                `);
                
                current.setDate(current.getDate() + 1);
            }
            
            if (rows.length === 0) {
                scheduleDetailTableBody.innerHTML = '<tr><td colspan="' + (2 + activeBranches.length) + '" style="text-align: center; padding: 20px; color: #666;">No active branches found</td></tr>';
            } else {
                scheduleDetailTableBody.innerHTML = rows.join('');
            }
        } catch (err) {
            console.error('Failed to populate schedule detail:', err);
            if (scheduleDetailTableBody) {
                scheduleDetailTableBody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 20px; color: #e74c3c;">Failed to load data</td></tr>';
            }
        }
    }

    async function saveScheduleDetail() {
        if (!scheduleDetailTableBody) return;
        
        const rows = scheduleDetailTableBody.querySelectorAll('tr[data-date]');
        const scheduleData = [];
        
        rows.forEach(row => {
            const inputs = row.querySelectorAll('.pax-input');
            inputs.forEach(input => {
                const pax = parseInt(input.value) || 0;
                if (pax > 0) {
                    scheduleData.push({
                        branch_code: input.dataset.branchCode,
                        date: input.dataset.date,
                        pax: pax
                    });
                }
            });
        });
        
        if (scheduleData.length === 0) {
            alert('Please enter at least one pax value');
            return;
        }
        
        try {
            const token = localStorage.getItem('goldenfield_auth_token');
            const res = await fetch('/api/metzeler/turks/schedules', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: JSON.stringify({ schedule: scheduleData })
            });
            
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Failed to save schedule');
            }
            
            alert('Schedule saved successfully!');
            scheduleDetailModal.classList.add('hidden');
        } catch (err) {
            alert('Error: ' + err.message);
        }
    }

    // Collect schedule data and open Employee Request modal
    function collectScheduleDataAndOpenEmployeeRequest() {
        if (!scheduleDetailTableBody) return;
        
        const rows = scheduleDetailTableBody.querySelectorAll('tr[data-date]');
        const scheduleData = [];
        
        rows.forEach(row => {
            const inputs = row.querySelectorAll('.pax-input');
            inputs.forEach(input => {
                const pax = parseInt(input.value) || 0;
                if (pax > 0) {
                    scheduleData.push({
                        branch_code: input.dataset.branchCode,
                        date: input.dataset.date,
                        pax: pax
                    });
                }
            });
        });
        
        if (scheduleData.length === 0) {
            alert('Please enter at least one pax value');
            return;
        }
        
        // Store schedule data temporarily
        window.tempScheduleData = scheduleData;
        
        // Close schedule detail modal and open employee request modal
        scheduleDetailModal.classList.add('hidden');
        openEmployeeRequestModal();
    }

    // Employee Request Modal
    let employeeRequestModal = null;
    let employeeRequestCloseBtn = null;
    let employeeRequestCancelBtn = null;
    let employeeRequestSaveBtn = null;
    let employeeRequestAddBtn = null;
    let employeeRequestEmployeeInput = null;
    let employeeRequestDepartmentInput = null;
    let employeeRequestDateInput = null;
    let employeeRequestSearchResults = null;
    let employeeRequestListBody = null;
    let selectedEmployee = null;
    let employeeRequestsList = []; // Array to store multiple employee requests

    function openEmployeeRequestModal() {
        // Initialize modal elements if not already
        if (!employeeRequestModal) {
            employeeRequestModal = document.getElementById('employee-request-modal');
            employeeRequestCloseBtn = document.getElementById('close-employee-request-modal');
            employeeRequestCancelBtn = document.getElementById('employee-request-cancel-btn');
            employeeRequestSaveBtn = document.getElementById('employee-request-save-btn');
            employeeRequestAddBtn = document.getElementById('employee-request-add-btn');
            employeeRequestEmployeeInput = document.getElementById('employee-request-employee');
            employeeRequestDepartmentInput = document.getElementById('employee-request-department');
            employeeRequestDateInput = document.getElementById('employee-request-date');
            employeeRequestSearchResults = document.getElementById('employee-request-search-results');
            employeeRequestListBody = document.getElementById('employee-request-list-body');
            
            if (employeeRequestCloseBtn) employeeRequestCloseBtn.onclick = closeEmployeeRequestModal;
            if (employeeRequestCancelBtn) employeeRequestCancelBtn.onclick = closeEmployeeRequestModal;
            if (employeeRequestModal) {
                employeeRequestModal.onclick = (e) => {
                    if (e.target === employeeRequestModal) closeEmployeeRequestModal();
                };
            }
            if (employeeRequestSaveBtn) {
                employeeRequestSaveBtn.onclick = saveAllEmployeeRequests;
            }
            if (employeeRequestAddBtn) {
                employeeRequestAddBtn.onclick = addEmployeeRequest;
            }
            
            // Employee search with autocomplete
            if (employeeRequestEmployeeInput) {
                let searchTimeout;
                employeeRequestEmployeeInput.addEventListener('input', () => {
                    clearTimeout(searchTimeout);
                    searchTimeout = setTimeout(async () => {
                        const query = employeeRequestEmployeeInput.value.trim();
                        if (query.length < 2) {
                            employeeRequestSearchResults.style.display = 'none';
                            return;
                        }
                        await searchEmployees(query);
                    }, 300);
                });
            }
            
            // Hide search results when clicking outside
            document.addEventListener('click', (e) => {
                if (employeeRequestSearchResults && employeeRequestEmployeeInput && 
                    !employeeRequestSearchResults.contains(e.target) && e.target !== employeeRequestEmployeeInput) {
                    employeeRequestSearchResults.style.display = 'none';
                }
            });
        }
        
        // Set default date to today
        const today = new Date();
        const formatDate = (d) => {
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };
        if (employeeRequestDateInput) {
            employeeRequestDateInput.value = formatDate(today);
        }
        
        // Reset form
        if (employeeRequestEmployeeInput) employeeRequestEmployeeInput.value = '';
        if (employeeRequestDepartmentInput) employeeRequestDepartmentInput.value = '';
        selectedEmployee = null;
        
        // Reset requests list for new schedule
        employeeRequestsList = [];
        renderEmployeeRequestsList();
        
        employeeRequestModal.classList.remove('hidden');
    }

    function closeEmployeeRequestModal() {
        if (employeeRequestModal) employeeRequestModal.classList.add('hidden');
        if (employeeRequestSearchResults) employeeRequestSearchResults.style.display = 'none';
        employeeRequestsList = [];
    }

    async function searchEmployees(query) {
        try {
            const token = localStorage.getItem('goldenfield_auth_token');
            const res = await fetch(`/api/metzeler/turks/employees/search?q=${encodeURIComponent(query)}`, {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            if (!res.ok) throw new Error('Search failed');
            const employees = await res.json();
            const activeEmployees = employees.filter(e => e.status === 'Active');
            
            if (!employeeRequestSearchResults) return;
            
            if (activeEmployees.length === 0) {
                employeeRequestSearchResults.innerHTML = '<div style="padding: 12px; color: #666;">No employees found</div>';
                employeeRequestSearchResults.style.display = 'block';
                return;
            }
            
            employeeRequestSearchResults.innerHTML = activeEmployees.map(emp => `
                <div style="padding: 10px 12px; cursor: pointer; border-bottom: 1px solid #eee;" 
                     data-id="${emp.id}" 
                     data-code="${emp.employee_code}"
                     data-name="${emp.employee_name}"
                     data-department="${emp.employee_department}"
                     data-department-name="${emp.department_name || emp.employee_department}"
                     onmouseover="this.style.background='#f5f5f5'" 
                     onmouseout="this.style.background='white'">
                    <strong>${emp.employee_name}</strong> (${emp.employee_code}) - ${emp.department_name || emp.employee_department}
                </div>
            `).join('');
            employeeRequestSearchResults.style.display = 'block';

            employeeRequestSearchResults.querySelectorAll('[data-id]').forEach(item => {
                item.onclick = () => {
                    selectedEmployee = {
                        id: item.dataset.id,
                        code: item.dataset.code,
                        name: item.dataset.name,
                        department: item.dataset.department, // branch code for storage
                        departmentName: item.dataset.departmentName // branch name for display
                    };
                    if (employeeRequestEmployeeInput) employeeRequestEmployeeInput.value = item.dataset.name;
                    if (employeeRequestDepartmentInput) employeeRequestDepartmentInput.value = item.dataset.departmentName || item.dataset.department;
                    employeeRequestSearchResults.style.display = 'none';
                };
            });
        } catch (err) {
            console.error('Employee search error:', err);
        }
    }

    function addEmployeeRequest() {
        if (!selectedEmployee) {
            alert('Please select an employee');
            return;
        }
        
        const dateRequest = employeeRequestDateInput?.value;
        if (!dateRequest) {
            alert('Please select a date');
            return;
        }
        
        // Check if this employee+date already exists in the list
        const exists = employeeRequestsList.some(req => 
            req.employee_id === selectedEmployee.id && req.request_date === dateRequest
        );
        if (exists) {
            alert('This employee already has a request for this date');
            return;
        }
        
        // Add to list
        employeeRequestsList.push({
            employee_id: selectedEmployee.id,
            employee_code: selectedEmployee.code,
            employee_name: selectedEmployee.name,
            department: selectedEmployee.department, // branch code for backend
            departmentName: selectedEmployee.departmentName, // branch name for display
            request_date: dateRequest
        });
        
        // Clear form
        if (employeeRequestEmployeeInput) employeeRequestEmployeeInput.value = '';
        if (employeeRequestDepartmentInput) employeeRequestDepartmentInput.value = '';
        selectedEmployee = null;
        
        // Re-render list
        renderEmployeeRequestsList();
    }

    function renderEmployeeRequestsList() {
        if (!employeeRequestListBody) return;
        
        if (employeeRequestsList.length === 0) {
            employeeRequestListBody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 20px; color: #999;">No requests added yet</td></tr>';
            return;
        }
        
        employeeRequestListBody.innerHTML = employeeRequestsList.map((req, index) => `
            <tr>
                <td style="padding: 8px 4px; text-align: center; font-size: 13px;">${req.employee_name} (${req.employee_code})</td>
                <td style="padding: 8px 4px; text-align: center; font-size: 13px;">${req.departmentName || req.department}</td>
                <td style="padding: 8px 4px; text-align: center; font-size: 13px;">${req.request_date}</td>
                <td style="padding: 8px 4px; text-align: center;">
                    <button class="btn-secondary" style="padding: 4px 10px; font-size: 12px; background: #ef4444; color: white; border: none; border-radius: 4px; cursor: pointer;" 
                            onclick="window.deleteEmployeeRequest(${index})">Delete</button>
                </td>
            </tr>
        `).join('');
        
        // Make delete function available globally
        window.deleteEmployeeRequest = (index) => {
            employeeRequestsList.splice(index, 1);
            renderEmployeeRequestsList();
        };
    }

async function saveAllEmployeeRequests() {
        const btn = document.getElementById('employee-request-save-btn');
        const originalText = btn ? btn.innerHTML : '';
        if (btn) { btn.disabled = true; btn.innerHTML = '<span style="display:inline-block;width:14px;height:14px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;animation:spin .6s linear infinite;vertical-align:middle;margin-right:6px;"></span>Saving...'; }
        const scheduleData = window.tempScheduleData || [];
        if (scheduleData.length === 0) {
            alert('No schedule data found');
            if (btn) { btn.disabled = false; btn.innerHTML = originalText; }
            return;
        }
        
        const pendingName = employeeRequestEmployeeInput?.value?.trim();
        if (selectedEmployee && pendingName && pendingName.toLowerCase() === selectedEmployee.name.toLowerCase() && employeeRequestDateInput?.value) {
            const pendingRequest = {
                employee_id: selectedEmployee.id,
                employee_code: selectedEmployee.code,
                employee_name: selectedEmployee.name,
                department: selectedEmployee.department,
                departmentName: selectedEmployee.departmentName,
                request_date: employeeRequestDateInput.value
            };
            const alreadyAdded = employeeRequestsList.some(r =>
                String(r.employee_id) === String(pendingRequest.employee_id) &&
                r.request_date === pendingRequest.request_date
            );
            if (!alreadyAdded) employeeRequestsList.push(pendingRequest);
        }

        // If there are employee requests, save them to backend
        if (employeeRequestsList.length > 0) {
            // For each employee request, create entries for all schedule items
            const requestData = [];
            employeeRequestsList.forEach(empReq => {
                scheduleData.forEach(schedItem => {
                    requestData.push({
                        ...schedItem,
                        employee_id: empReq.employee_id,
                        employee_code: empReq.employee_code,
                        employee_name: empReq.employee_name,
                        department: empReq.department,
                        request_date: empReq.request_date
                    });
                });
            });
            
            try {
                const token = localStorage.getItem('goldenfield_auth_token');
                const res = await fetch('/api/metzeler/turks/employee-requests', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify({ requests: requestData })
                });
                
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.error || 'Failed to save employee requests');
                }
            } catch (err) {
                alert('Error saving requests: ' + err.message);
                if (btn) { btn.disabled = false; btn.innerHTML = originalText; }
                return;
            }
        }
        
        // Save complete schedule template and auto-generate
        try {
            schedulerStatus.textContent = 'Saving template & generating schedule...';
            
            // Get branch shifts snapshot
            const token = localStorage.getItem('goldenfield_auth_token');
            const shiftsRes = await fetch('/api/metzeler/turks/branch-shifts/all', { headers: token ? { 'Authorization': `Bearer ${token}` } : {} });
            const allShifts = await shiftsRes.json();
            const branchShiftsSnapshot = {};
            allShifts.forEach(s => {
                if (!branchShiftsSnapshot[s.branch_code]) branchShiftsSnapshot[s.branch_code] = [];
                branchShiftsSnapshot[s.branch_code].push({
                    shift_name: s.shift_name,
                    time_start: s.time_start,
                    time_end: s.time_end,
                    sort_order: s.sort_order
                });
            });
            
            // Save template
            const templateRes = await fetch('/api/metzeler/turks/schedule-templates', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: JSON.stringify({
                    dateStart: window.currentScheduleDateRange.start,
                    dateEnd: window.currentScheduleDateRange.end,
                    paxRequirements: scheduleData,
                    employeeRequests: employeeRequestsList,
                    branchShiftsSnapshot: branchShiftsSnapshot
                })
            });
            
            if (!templateRes.ok) {
                const err = await templateRes.json();
                throw new Error(err.error || 'Failed to save schedule template');
            }
            
            const template = await templateRes.json();
            
            // Auto-generate schedule
            const genRes = await fetch(`/api/metzeler/turks/schedule-templates/${template.id}/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                }
            });
            
            if (!genRes.ok) {
                const err = await genRes.json();
                throw new Error(err.error || 'Failed to generate schedule');
            }
            
            const genResult = await genRes.json();
            
            alert(`Schedule generated! ${genResult.totalAssigned} assignments created.${genResult.unfillableCount > 0 ? ` ${genResult.unfillableCount} slots could not be filled.` : ''}`);
            
            closeEmployeeRequestModal();
            window.tempScheduleData = null;
            employeeRequestsList = [];
            
            // Auto-open scheduler for the date range with generated data
            if (window.currentScheduleDateRange) {
                await showSchedulerForRange(window.currentScheduleDateRange.start, window.currentScheduleDateRange.end);
            }
        } catch (err) {
            alert('Error: ' + err.message);
        } finally {
            if (btn) { btn.disabled = false; btn.innerHTML = originalText; }
        }
    }

    // Initialize scheduler
    initScheduler();

    // Branch Staff/Day Modal
    const branchStaffDayBtn = document.getElementById('branch-staff-day-btn');
    const branchStaffDayModal = document.getElementById('branch-staff-day-modal');
    const branchStaffDayCloseBtn = document.getElementById('close-branch-staff-day-modal');
    const branchStaffDayCancelBtn = document.getElementById('branch-staff-day-cancel-btn');
    const branchStaffDaySaveBtn = document.getElementById('branch-staff-day-save-btn');
    const branchStaffDaySelect = document.getElementById('branch-staff-day-branch');
    const branchStaffDayTableContainer = document.getElementById('branch-staff-day-table-container');
    const branchStaffDayTableBody = document.getElementById('branch-staff-day-table-body');

    let branchStaffDayCurrentBranchCode = null;

    const closeBranchStaffDayModal = () => {
        branchStaffDayModal.classList.add('hidden');
        branchStaffDaySelect.value = '';
        branchStaffDayTableContainer.style.display = 'none';
        branchStaffDayCurrentBranchCode = null;
    };

    if (branchStaffDayBtn && branchStaffDayModal) {
        branchStaffDayBtn.onclick = async () => {
            branchStaffDayModal.classList.remove('hidden');
            // Load active branches into dropdown
            await loadBranchesForStaffDay();
        };
    }
    if (branchStaffDayCloseBtn) branchStaffDayCloseBtn.onclick = closeBranchStaffDayModal;
    if (branchStaffDayCancelBtn) branchStaffDayCancelBtn.onclick = closeBranchStaffDayModal;
    if (branchStaffDayModal) {
        branchStaffDayModal.onclick = (e) => {
            if (e.target === branchStaffDayModal) closeBranchStaffDayModal();
        };
    }

    async function loadBranchesForStaffDay() {
        try {
            const token = localStorage.getItem('goldenfield_auth_token');
            const res = await fetch('/api/metzeler/turks/branches', {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            if (!res.ok) {
                throw new Error('Failed to load branches');
            }
            const branches = await res.json();
            const activeBranches = branches.filter(b => b.status === 'Active');
            
            if (branchStaffDaySelect) {
                branchStaffDaySelect.innerHTML = '<option value="">Select Branch</option>' + 
                    activeBranches.map(b => `<option value="${b.branch_code}">${b.branch_name}</option>`).join('');
            }
        } catch (err) {
            console.error('Failed to load branches:', err);
        }
    }

    if (branchStaffDaySelect) {
        branchStaffDaySelect.onchange = () => {
            const branchCode = branchStaffDaySelect.value;
            if (branchCode) {
                branchStaffDayCurrentBranchCode = branchCode;
                populateBranchStaffDayTable(branchCode);
                branchStaffDayTableContainer.style.display = 'block';
            } else {
                branchStaffDayTableContainer.style.display = 'none';
                branchStaffDayCurrentBranchCode = null;
            }
        };
    }

    async function populateBranchStaffDayTable(branchCode) {
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        
        try {
            const token = localStorage.getItem('goldenfield_auth_token');
            const res = await fetch(`/api/metzeler/turks/branch-staff-day/${branchCode}`, {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            
            let savedData = {};
            if (res.ok) {
                const staffDay = await res.json();
                staffDay.forEach(item => {
                    savedData[item.day_of_week] = item.pax;
                });
            }
            
            if (branchStaffDayTableBody) {
                branchStaffDayTableBody.innerHTML = dayNames.map(day => `
                    <tr data-day="${day}">
                        <td style="font-weight: 600;">${day}</td>
                        <td><input type="number" class="staff-day-pax-input" min="0" value="${savedData[day] || ''}" placeholder="0" style="width: 100px; padding: 6px; border: 1px solid #D6D6D6; border-radius: 4px;"></td>
                    </tr>
                `).join('');
            }
        } catch (err) {
            console.error('Failed to load staff day:', err);
            if (branchStaffDayTableBody) {
                branchStaffDayTableBody.innerHTML = dayNames.map(day => `
                    <tr data-day="${day}">
                        <td style="font-weight: 600;">${day}</td>
                        <td><input type="number" class="staff-day-pax-input" min="0" value="" placeholder="0" style="width: 100px; padding: 6px; border: 1px solid #D6D6D6; border-radius: 4px;"></td>
                    </tr>
                `).join('');
            }
        }
    }

    if (branchStaffDaySaveBtn) {
        branchStaffDaySaveBtn.onclick = async () => {
            if (!branchStaffDayCurrentBranchCode) {
                alert('Please select a branch');
                return;
            }
            
            const rows = branchStaffDayTableBody.querySelectorAll('tr[data-day]');
            const staffData = [];
            
            rows.forEach(row => {
                const input = row.querySelector('.staff-day-pax-input');
                const pax = parseInt(input.value) || 0;
                if (pax > 0) {
                    staffData.push({
                        day_of_week: row.dataset.day,
                        pax: pax
                    });
                }
            });
            
            if (staffData.length === 0) {
                alert('Please enter at least one pax value');
                return;
            }
            
            try {
                const token = localStorage.getItem('goldenfield_auth_token');
                const res = await fetch('/api/metzeler/turks/branch-staff-day', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify({ 
                        branch_code: branchStaffDayCurrentBranchCode, 
                        staff_day: staffData 
                    })
                });
                
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.error || 'Failed to save staff/day');
                }
                
                alert('Branch staff/day saved successfully!');
                closeBranchStaffDayModal();
            } catch (err) {
                alert('Error: ' + err.message);
            }
        };
    }

    // Branch Shifts Modal
    const branchShiftsBtn = document.getElementById('branch-shifts-btn');
    const branchShiftsModal = document.getElementById('branch-shifts-modal');
    const branchShiftsCloseBtn = document.getElementById('close-branch-shifts-modal');
    const branchShiftsCancelBtn = document.getElementById('branch-shifts-cancel-btn');
    const branchShiftsSaveBtn = document.getElementById('branch-shifts-save-btn');
    const branchShiftsSearchInput = document.getElementById('branch-shifts-search');
    const branchShiftsSearchResults = document.getElementById('branch-shifts-search-results');
    const branchShiftsSelectedBranch = document.getElementById('branch-shifts-selected-branch');
    const branchShiftsTableContainer = document.getElementById('branch-shifts-table-container');
    const branchShiftsTableBody = document.getElementById('branch-shifts-table-body');

    let branchShiftsSelectedBranchCode = null;
    let branchShiftsData = []; // Array of {id, branch_code, branch_name, shift_name, time_start, time_end}

    const closeBranchShiftsModal = () => {
        branchShiftsModal.classList.add('hidden');
        if (branchShiftsSearchInput) branchShiftsSearchInput.value = '';
        if (branchShiftsSelectedBranch) branchShiftsSelectedBranch.value = '';
        branchShiftsSelectedBranchCode = null;
        branchShiftsData = [];
        if (branchShiftsTableContainer) branchShiftsTableContainer.style.display = 'none';
        if (branchShiftsSearchResults) branchShiftsSearchResults.style.display = 'none';
    };

    if (branchShiftsBtn && branchShiftsModal) {
        branchShiftsBtn.onclick = () => {
            branchShiftsModal.classList.remove('hidden');
        };
    }
    if (branchShiftsCloseBtn) branchShiftsCloseBtn.onclick = closeBranchShiftsModal;
    if (branchShiftsCancelBtn) branchShiftsCancelBtn.onclick = closeBranchShiftsModal;
    if (branchShiftsModal) {
        branchShiftsModal.onclick = (e) => {
            if (e.target === branchShiftsModal) closeBranchShiftsModal();
        };
    }

    // Branch search with autocomplete
    if (branchShiftsSearchInput) {
        let searchTimeout;
        branchShiftsSearchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(async () => {
                const query = branchShiftsSearchInput.value.trim();
                if (query.length < 1) {
                    if (branchShiftsSearchResults) branchShiftsSearchResults.style.display = 'none';
                    return;
                }
                await searchBranchesForShifts(query);
            }, 300);
        });
    }

    // Hide search results when clicking outside
    document.addEventListener('click', (e) => {
        if (branchShiftsSearchResults && branchShiftsSearchInput && 
            !branchShiftsSearchResults.contains(e.target) && e.target !== branchShiftsSearchInput) {
            branchShiftsSearchResults.style.display = 'none';
        }
    });

    async function searchBranchesForShifts(query) {
        try {
            const token = localStorage.getItem('goldenfield_auth_token');
            const res = await fetch(`/api/metzeler/turks/branches/search?q=${encodeURIComponent(query)}`, {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            if (!res.ok) throw new Error('Search failed');
            const branches = await res.json();
            const activeBranches = branches.filter(b => b.status === 'Active');
            
            if (!branchShiftsSearchResults) return;
            
            if (activeBranches.length === 0) {
                branchShiftsSearchResults.innerHTML = '<div style="padding: 12px; color: #666;">No branches found</div>';
                branchShiftsSearchResults.style.display = 'block';
                return;
            }
            
            branchShiftsSearchResults.innerHTML = activeBranches.map(branch => `
                <div style="padding: 10px 12px; cursor: pointer; border-bottom: 1px solid #eee;" 
                     data-code="${branch.branch_code}"
                     data-name="${branch.branch_name}"
                     onmouseover="this.style.background='#f5f5f5'" 
                     onmouseout="this.style.background='white'">
                    <strong>${branch.branch_name}</strong> (${branch.branch_code})
                </div>
            `).join('');
            branchShiftsSearchResults.style.display = 'block';

            branchShiftsSearchResults.querySelectorAll('[data-code]').forEach(item => {
                item.onclick = () => {
                    branchShiftsSelectedBranchCode = item.dataset.code;
                    if (branchShiftsSearchInput) branchShiftsSearchInput.value = item.dataset.name;
                    if (branchShiftsSelectedBranch) branchShiftsSelectedBranch.value = item.dataset.code;
                    branchShiftsSearchResults.style.display = 'none';
                    loadBranchShifts(item.dataset.code);
                };
            });
        } catch (err) {
            console.error('Branch search error:', err);
        }
    }

    async function loadBranchShifts(branchCode) {
        try {
            const token = localStorage.getItem('goldenfield_auth_token');
            const res = await fetch(`/api/metzeler/turks/branch-shifts/${branchCode}`, {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            
            if (res.ok) {
                branchShiftsData = await res.json();
            } else {
                branchShiftsData = [];
            }
            
            if (branchShiftsTableContainer) branchShiftsTableContainer.style.display = 'block';
            renderBranchShiftsTable();
        } catch (err) {
            console.error('Failed to load branch shifts:', err);
            if (branchShiftsTableContainer) branchShiftsTableContainer.style.display = 'block';
            branchShiftsData = [];
            renderBranchShiftsTable();
        }
    }

    function renderBranchShiftsTable() {
        if (!branchShiftsTableBody) return;
        
        const branchName = branchShiftsSearchInput?.value || '';
        
        // Existing shifts rows - only Delete button in action column
        const rows = branchShiftsData.map((shift, index) => `
            <tr data-index="${index}" data-id="${shift.id || ''}">
                <td style="font-weight: 600;">${branchName}</td>
                <td><input type="text" class="shift-name-input" value="${shift.shift_name || ''}" placeholder="e.g., Morning Shift" style="width: 100%; padding: 6px; border: 1px solid #D6D6D6; border-radius: 4px; box-sizing: border-box;"></td>
                <td><input type="time" class="shift-time-start-input" value="${shift.time_start || ''}" style="width: 100%; padding: 6px; border: 1px solid #D6D6D6; border-radius: 4px; box-sizing: border-box;"></td>
                <td><input type="time" class="shift-time-end-input" value="${shift.time_end || ''}" style="width: 100%; padding: 6px; border: 1px solid #D6D6D6; border-radius: 4px; box-sizing: border-box;"></td>
                <td style="text-align: center;">
                    <button class="btn-secondary delete-shift-btn" style="padding: 4px 10px; font-size: 12px; background: #ef4444; color: white; border: none; border-radius: 4px; cursor: pointer;">Delete</button>
                </td>
            </tr>
        `).join('');
        
        // Separate empty row for new entry (always at bottom) - only Add button
        const emptyRow = `
            <tr data-new="true" style="background: #fafafa; border-top: 2px dashed #e2e8f0;">
                <td style="font-weight: 600; color: #999;">${branchName}</td>
                <td><input type="text" class="shift-name-input" placeholder="Shift Name" style="width: 100%; padding: 6px; border: 1px solid #D6D6D6; border-radius: 4px; box-sizing: border-box;"></td>
                <td><input type="time" class="shift-time-start-input" style="width: 100%; padding: 6px; border: 1px solid #D6D6D6; border-radius: 4px; box-sizing: border-box;"></td>
                <td><input type="time" class="shift-time-end-input" style="width: 100%; padding: 6px; border: 1px solid #D6D6D6; border-radius: 4px; box-sizing: border-box;"></td>
                <td style="text-align: center;">
                    <button class="btn-primary add-shift-btn" style="padding: 4px 10px; font-size: 12px; cursor: pointer;">Add</button>
                </td>
            </tr>
        `;
        
        branchShiftsTableBody.innerHTML = rows + emptyRow;
        
        // Bind delete buttons
        branchShiftsTableBody.querySelectorAll('.delete-shift-btn').forEach(btn => {
            btn.onclick = (e) => {
                const row = e.target.closest('tr');
                const index = parseInt(row.dataset.index);
                if (index < branchShiftsData.length) {
                    branchShiftsData.splice(index, 1);
                }
                renderBranchShiftsTable();
            };
        });
        
        // Bind add button
        const addBtn = branchShiftsTableBody.querySelector('.add-shift-btn');
        if (addBtn) {
            addBtn.onclick = () => {
                const nameInput = branchShiftsTableBody.querySelector('tr[data-new="true"] .shift-name-input');
                const startInput = branchShiftsTableBody.querySelector('tr[data-new="true"] .shift-time-start-input');
                const endInput = branchShiftsTableBody.querySelector('tr[data-new="true"] .shift-time-end-input');
                
                const name = nameInput?.value?.trim();
                const start = startInput?.value;
                const end = endInput?.value;
                
                if (!name || !start || !end) {
                    alert('Please fill in all fields');
                    return;
                }
                
                branchShiftsData.push({
                    id: null,
                    branch_code: branchShiftsSelectedBranchCode,
                    shift_name: name,
                    time_start: start,
                    time_end: end
                });
                
                renderBranchShiftsTable();
            };
        }
    }

    if (branchShiftsSaveBtn) {
        branchShiftsSaveBtn.onclick = async () => {
            if (!branchShiftsSelectedBranchCode) {
                alert('Please select a branch');
                return;
            }
            
            if (branchShiftsData.length === 0) {
                alert('Please add at least one shift');
                return;
            }
            
            // Include values typed directly in the blank row (without clicking Add)
            const newRow = branchShiftsTableBody?.querySelector('tr[data-new="true"]');
            if (newRow) {
                const nName = newRow.querySelector('.shift-name-input')?.value?.trim();
                const nStart = newRow.querySelector('.shift-time-start-input')?.value;
                const nEnd = newRow.querySelector('.shift-time-end-input')?.value;
                if (nName || nStart || nEnd) {
                    if (!nName || !nStart || !nEnd) {
                        alert('Please fill in all fields for the new shift row');
                        return;
                    }
                    branchShiftsData.push({
                        id: null,
                        branch_code: branchShiftsSelectedBranchCode,
                        shift_name: nName,
                        time_start: nStart,
                        time_end: nEnd
                    });
                }
            }
            
            // Validate all shifts have required fields
            for (const shift of branchShiftsData) {
                if (!shift.shift_name || !shift.time_start || !shift.time_end) {
                    alert('All shifts must have name, start time, and end time');
                    return;
                }
            }
            
            try {
                const token = localStorage.getItem('goldenfield_auth_token');
                const res = await fetch('/api/metzeler/turks/branch-shifts', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify({ 
                        branch_code: branchShiftsSelectedBranchCode, 
                        shifts: branchShiftsData 
                    })
                });
                
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.error || 'Failed to save branch shifts');
                }
                
                alert('Branch shifts saved successfully!');
                closeBranchShiftsModal();
                // Refresh Drag & Drop Scheduler grid if visible
                if (schedulerSection && !schedulerSection.classList.contains('hidden') && currentDateRange) {
                    await loadScheduler();
                }
            } catch (err) {
                alert('Error: ' + err.message);
            }
};
    }

function initScheduler() {
        schedulerDateStart = document.getElementById('scheduler-date-start');
        schedulerDateEnd = document.getElementById('scheduler-date-end');
        schedulerLoadBtn = document.getElementById('scheduler-load-btn');
        schedulerSaveBtn = document.getElementById('scheduler-save-btn');
        schedulerClearBtn = document.getElementById('scheduler-clear-btn');
        schedulerStatus = document.getElementById('scheduler-status');
        schedulerRosterBody = document.getElementById('scheduler-roster-body');
        schedulerRosterSearch = document.getElementById('scheduler-roster-search');
        schedulerGrid = document.getElementById('scheduler-grid');
        schedulerSection = document.getElementById('scheduler-section');

        if (schedulerLoadBtn) schedulerLoadBtn.onclick = loadScheduler;
        if (schedulerSaveBtn) schedulerSaveBtn.onclick = saveScheduler;
        if (schedulerClearBtn) schedulerClearBtn.onclick = clearScheduler;
        if (schedulerRosterSearch) {
            schedulerRosterSearch.addEventListener('input', () => filterRoster(schedulerRosterSearch.value));
        }

        // Try to load any saved template for default date range on init
        const today = new Date();
        let dateStart, dateEnd;
        if (today.getDate() <= 15) {
            dateStart = new Date(today.getFullYear(), today.getMonth(), 16);
            const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
            dateEnd = new Date(today.getFullYear(), today.getMonth(), lastDay);
        } else {
            dateStart = new Date(today.getFullYear(), today.getMonth() + 1, 1);
            dateEnd = new Date(today.getFullYear(), today.getMonth() + 1, 15);
        }
        
        const formatDate = (d) => {
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };
        
        const defaultStart = formatDate(dateStart);
        const defaultEnd = formatDate(dateEnd);
        
        if (schedulerDateStart) schedulerDateStart.value = defaultStart;
        if (schedulerDateEnd) schedulerDateEnd.value = defaultEnd;
        
        // Load any existing template for default range
        loadTemplate(defaultStart, defaultEnd).then(template => {
            if (template) {
                // Template exists, load it
                loadScheduler();
            }
        });
    }

async function showSchedulerForRange(dateStart, dateEnd) {
        if (!schedulerSection) initScheduler();
        
        schedulerDateStart.value = dateStart;
        schedulerDateEnd.value = dateEnd;
        schedulerSection.style.display = 'block';
        await loadScheduler();
    }

    // Load template by date range
    async function loadTemplate(dateStart, dateEnd) {
        try {
            const token = localStorage.getItem('goldenfield_auth_token');
            const res = await fetch(`/api/metzeler/turks/schedule-templates?dateStart=${dateStart}&dateEnd=${dateEnd}`, {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            if (res.ok) {
                const template = await res.json();
                return template;
            }
        } catch (err) {
            console.error('Load template error:', err);
        }
        return null;
    }

async function loadScheduler() {
        const dateStart = schedulerDateStart?.value;
        const dateEnd = schedulerDateEnd?.value;
        
        if (!dateStart || !dateEnd) {
            alert('Please select both Date Start and Date End');
            return;
        }
        
        if (new Date(dateStart) > new Date(dateEnd)) {
            alert('Date Start cannot be after Date End');
            return;
        }

        currentDateRange = { start: dateStart, end: dateEnd };
        schedulerStatus.textContent = 'Loading...';
        
        try {
            // Fetch template first
            const template = await loadTemplate(dateStart, dateEnd);
            
            // Fetch all data in parallel
            const [employeesRes, shiftsRes, scheduleRes, dutyCountsRes] = await Promise.all([
                fetch('/api/metzeler/turks/employees', { headers: authHeader() }),
                fetch('/api/metzeler/turks/branch-shifts/all', { headers: authHeader() }),
                fetch(`/api/metzeler/turks/final-schedule?dateStart=${dateStart}&dateEnd=${dateEnd}`, { headers: authHeader() }),
                fetch('/api/metzeler/turks/final-schedule/duty-counts', { headers: authHeader() })
            ]);

            allEmployees = (await employeesRes.json()).filter(e => e.status === 'Active');
            const allShifts = await shiftsRes.json();
            const savedSchedule = await scheduleRes.json();
            const dutyCounts = await dutyCountsRes.json();

            // Build branch shifts cache - prefer current branch shifts so newly added shifts show
            branchShiftsCache = {};
            if (allShifts && allShifts.length > 0) {
                allShifts.forEach(s => {
                    if (!branchShiftsCache[s.branch_code]) branchShiftsCache[s.branch_code] = [];
                    branchShiftsCache[s.branch_code].push({
                        shift_name: s.shift_name,
                        time_start: s.time_start,
                        time_end: s.time_end,
                        sort_order: s.sort_order
                    });
                });
            } else {
                const shiftsSource = template?.branch_shifts_snapshot || {};
                Object.keys(shiftsSource).forEach(branchCode => {
                    branchShiftsCache[branchCode] = shiftsSource[branchCode].map(s => ({
                        shift_name: s.shift_name,
                        time_start: s.time_start,
                        time_end: s.time_end,
                        sort_order: s.sort_order
                    }));
                });
            }
            
            // Sort shifts by start time, then end time (Closing Shift last)
            Object.keys(branchShiftsCache).forEach(branch => {
                branchShiftsCache[branch].sort((a, b) => {
                    const startA = (a.time_start || '').slice(0, 5);
                    const startB = (b.time_start || '').slice(0, 5);
                    if (startA !== startB) return startA.localeCompare(startB);
                    const endA = (a.time_end || '').slice(0, 5);
                    const endB = (b.time_end || '').slice(0, 5);
                    if (endA !== endB) return endA.localeCompare(endB);
                    return (a.sort_order || 0) - (b.sort_order || 0);
                });
            });

            // Build schedule assignments map
            scheduleAssignments = {};
            savedSchedule.forEach(item => {
                // Extract date portion from ISO string (DB returns UTC timestamps)
                const scheduleDate = item.schedule_date.split('T')[0];
                const key = `${scheduleDate}|${item.branch_code}|${item.shift_name}`;
                if (!scheduleAssignments[key]) scheduleAssignments[key] = [];
                scheduleAssignments[key].push({
                    employee_id: item.employee_id,
                    employee_code: item.employee_code,
                    employee_name: item.employee_name,
                    department: item.department
                });
            });

            // Build duty counts map from current grid assignments (start at 0)
            employeeDutyCounts = {};
            Object.values(scheduleAssignments).forEach(assignments => {
                assignments.forEach(a => {
                    employeeDutyCounts[a.employee_id] = (employeeDutyCounts[a.employee_id] || 0) + 1;
                });
            });

            // Fetch branches
            const branchesRes = await fetch('/api/metzeler/turks/branches', { headers: authHeader() });
            let allBranchesData;
            try {
                allBranchesData = await branchesRes.json();
            } catch (err) {
                console.error('Failed to load branches:', err);
                allBranchesData = [];
            }
            const allBranches = Array.isArray(allBranchesData)
                ? allBranchesData
                : (allBranchesData && allBranchesData.branches || allBranchesData.data || []);
            latestBranches = allBranches;
            const activeBranches = latestBranches.filter(b => b.status === 'Active').map(b => ({ branchCode: b.branch_code, branchName: b.branch_name, tubrid: getTuBrIDNumber(b.branch_code), createdAt: b.created_at })).sort((a, b) => {
                const ta = getTuBrIDNumber(a.tubrid);
                const tb = getTuBrIDNumber(b.tubrid);
                if (ta !== tb) return ta - tb;
                return new Date(a.createdAt) - new Date(b.createdAt);
            });

            branchNames = {};
            allBranches.forEach(b => { branchNames[b.branch_code] = b.branch_name; });

            // Generate date array
            currentDateRange.dates = generateDateArray(dateStart, dateEnd);

            // Build branch map for grouping employees

            // Build branch map for grouping employees
            branchMap = {};
            allEmployees.forEach(emp => {
                const branchCode = emp.employee_department;
                if (!branchMap[branchCode]) branchMap[branchCode] = [];
                branchMap[branchCode].push(emp);
            });


            // Render roster and grid
            renderRoster(latestBranches);
            renderGrid(latestBranches);
            
            schedulerStatus.textContent = template 
                ? `Loaded template: ${savedSchedule.length} assignments for ${currentDateRange.dates.length} days`
                : `Loaded ${savedSchedule.length} assignments for ${currentDateRange.dates.length} days`;
        } catch (err) {
            console.error('Load scheduler error:', err);
            schedulerStatus.textContent = 'Error loading schedule';
            alert('Error: ' + err.message);
        }
    }

    function generateDateArray(start, end) {
        const dates = [];
        const current = new Date(start);
        const endDate = new Date(end);
        while (current <= endDate) {
            dates.push(new Date(current));
            current.setDate(current.getDate() + 1);
        }
        return dates;
    }

    function formatDate(d) {
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${d.getFullYear()}-${month}-${day}`;
    }

function getDayName(d) {
        return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()];
    }

    // Extract TuBrID number from branch code, e.g. "TuBrID-1" -> 1. Default to high number if absent.
    function getTuBrIDNumber(branchCode) {
        if (!branchCode) return 9999;
        if (typeof branchCode === 'number') return branchCode;
        const match = String(branchCode).match(/TuBrID-\d+/i);
        return match ? parseInt(match[0].split('-')[1], 10) : 9999;
    }

    function getLastName(employeeName) {
        if (!employeeName) return '';
        const parts = String(employeeName).trim().split(/\s+/);
        return parts.length ? parts[parts.length - 1] : '';
    }

    const EMPLOYEE_COLOR_PALETTE = [
        { background: '#2563eb', color: '#ffffff', darkText: false }, // Blue
        { background: '#22c55e', color: '#1a1f2e', darkText: true }, // Green
        { background: '#dc2626', color: '#ffffff', darkText: false }, // Red
        { background: '#facc15', color: '#1a1f2e', darkText: true }, // Yellow
        { background: '#ffffff', color: '#1a1f2e', darkText: true, border: '1px solid #cbd5e1' }, // White
        { background: '#9333ea', color: '#ffffff', darkText: false }, // Purple
        { background: '#f97316', color: '#1a1f2e', darkText: true }, // Orange
        { background: '#14b8a6', color: '#1a1f2e', darkText: true }, // Teal
        { background: '#ec4899', color: '#1a1f2e', darkText: true }, // Pink
        { background: '#06b6d4', color: '#1a1f2e', darkText: true }, // Cyan
        { background: '#84cc16', color: '#1a1f2e', darkText: true }, // Lime
        { background: '#92400e', color: '#ffffff', darkText: false }, // Brown
        { background: '#64748b', color: '#ffffff', darkText: false }, // Gray
        { background: '#1e3a8a', color: '#ffffff', darkText: false }, // Navy
        { background: '#7f1d1d', color: '#ffffff', darkText: false }, // Maroon
        { background: '#ca8a04', color: '#1a1f2e', darkText: true }, // Gold
        { background: '#dbeafe', color: '#1a1f2e', darkText: true }, // Light Blue
        { background: '#dcfce7', color: '#1a1f2e', darkText: true }, // Light Green
        { background: '#fee2e2', color: '#1a1f2e', darkText: true }, // Light Red
        { background: '#fef9c3', color: '#1a1f2e', darkText: true } // Light Yellow
    ];

    let employeeColorMap = null;
    let employeeColorMapSource = null;

    function buildEmployeeColorMap() {
        const map = new Map();
        const sorted = [...allEmployees].sort((a, b) => Number(a.id ?? a.employee_id ?? 0) - Number(b.id ?? b.employee_id ?? 0));
        sorted.forEach((emp, index) => {
            const color = EMPLOYEE_COLOR_PALETTE[index % EMPLOYEE_COLOR_PALETTE.length];
            if (emp.id !== undefined && emp.id !== null) map.set(Number(emp.id), color);
            if (emp.employee_id !== undefined && emp.employee_id !== null) map.set(Number(emp.employee_id), color);
        });
        return map;
    }

    function getEmployeeColor(employeeId) {
        if (!employeeColorMap || employeeColorMapSource !== allEmployees) {
            employeeColorMap = buildEmployeeColorMap();
            employeeColorMapSource = allEmployees;
        }
        return employeeColorMap.get(Number(employeeId)) || EMPLOYEE_COLOR_PALETTE[0];
    }

    function renderRoster(allBranches = []) {
        if (!schedulerRosterBody) return;

        // Build HTML grouped by branch
        let html = '';

        const activeBranches = allBranches.filter(b => b.status === 'Active').map(b => ({ branchCode: b.branch_code, branchName: b.branch_name, tubrid: getTuBrIDNumber(b.branch_code), createdAt: b.created_at })).sort((a, b) => {
            const ta = getTuBrIDNumber(a.tubrid);
            const tb = getTuBrIDNumber(b.tubrid);
            if (ta !== tb) return ta - tb;
            return new Date(a.createdAt) - new Date(b.createdAt);
        });

        activeBranches.forEach(branchInfo => {
            const { branchCode, branchName, tubrid, createdAt } = branchInfo;

            
            // Branch header
            html += `
                <tr class="roster-branch-header" style="background: #e2e8f0;">
                    <td colspan="2" style="padding: 10px 6px; font-size: 15px; font-weight: 700; color: #0f172a; border-bottom: 2px solid #94a3b8;">
                        ${branchName} (${branchCode})
                    </td>
                </tr>
            `;
            
            // Employees in this branch
            (branchMap[branchCode] || []).forEach(emp => {
                const dutyCount = employeeDutyCounts[emp.id] || 0;
                const empColor = getEmployeeColor(emp.id);
                html += `
                    <tr class="roster-row" data-emp-id="${emp.id}" draggable="true" style="cursor: grab; background: ${empColor.background}; color: ${empColor.color}; ${empColor.border ? `box-shadow: inset 3px 0 0 ${empColor.border};` : ''}">
                        <td style="padding: 6px 4px 6px 20px; font-size: 13px; text-align: left;">${getLastName(emp.employee_name)}</td>
                        <td style="padding: 6px 4px 6px 12px; font-size: 13px; text-align: center; font-weight: 600; color: ${empColor.color};">${dutyCount}</td>
                    </tr>
                `;
            });
        });
        
        schedulerRosterBody.innerHTML = html;

        // Bind drag events
        schedulerRosterBody.querySelectorAll('.roster-row').forEach(row => {
            row.addEventListener('dragstart', (e) => {
                const empId = parseInt(row.dataset.empId);
                const emp = allEmployees.find(e => e.id === empId);
                if (emp) {
                    e.dataTransfer.setData('text/plain', JSON.stringify(emp));
                    e.dataTransfer.effectAllowed = 'copy';
                    row.classList.add('dragging');
                }
            });
            row.addEventListener('dragend', () => row.classList.remove('dragging'));
        });
    }

    // Refresh scheduler roster with fresh employee data
    async function refreshSchedulerRoster() {
        try {
            const token = localStorage.getItem('goldenfield_auth_token');
            const res = await fetch('/api/metzeler/turks/employees', { headers: token ? { 'Authorization': `Bearer ${token}` } : {} });
            allEmployees = (await res.json()).filter(e => e.status === 'Active');
            
            // Rebuild branch map
            const branchRes = await fetch('/api/metzeler/turks/branches', { headers: token ? { 'Authorization': `Bearer ${token}` } : {} });
            const allBranches = await branchRes.json();
            latestBranches = allBranches;
            branchNames = {};
            allBranches.forEach(b => { branchNames[b.branch_code] = b.branch_name; });
            
            // Rebuild branchMap
            branchMap = {};
            allEmployees.forEach(emp => {
                const branchCode = emp.employee_department;
                if (!branchMap[branchCode]) branchMap[branchCode] = [];
                branchMap[branchCode].push(emp);
            });
            
            renderRoster(latestBranches);
        } catch (err) {
            console.error('Refresh scheduler roster error:', err);
        }
    }

function filterRoster(query) {
        let warnings = [];
        if (!schedulerRosterBody) return;
        const q = query.toLowerCase();
        
        // Filter employee rows
        schedulerRosterBody.querySelectorAll('.roster-row').forEach(row => {
            const emp = allEmployees.find(e => e.id === parseInt(row.dataset.empId));
            const name = (emp ? emp.employee_name : row.querySelector('td').textContent).toLowerCase();
            row.style.display = name.includes(q) ? '' : 'none';
        });
        
        // Show/hide branch headers based on visible employees
        schedulerRosterBody.querySelectorAll('.roster-branch-header').forEach(header => {
            const branchCode = header.textContent.match(/\(([^)]+)\)/);
            if (branchCode) {
                const code = branchCode[1];
                const hasVisible = Array.from(schedulerRosterBody.querySelectorAll('.roster-row'))
                    .some(row => row.dataset.empId && row.style.display !== 'none' && 
                        allEmployees.find(e => e.id == row.dataset.empId && e.employee_department === code));
                header.style.display = hasVisible || q === '' ? '' : 'none';
            }
        });
    }

    async function renderGrid(latestBranches = []) {
        // Fetch branches in created_at order
        const token = localStorage.getItem('goldenfield_auth_token');
        const branchesRes = await fetch('/api/metzeler/turks/branches', { headers: token ? { 'Authorization': `Bearer ${token}` } : {} });
        const allBranches = await branchesRes.json();
        latestBranches = allBranches;
        const activeBranches = latestBranches.filter(b => b.status === 'Active')
            .map(b => ({ branchCode: b.branch_code, branchName: b.branch_name, tubrid: getTuBrIDNumber(b.branch_code), createdAt: b.created_at }))
            .sort((a, b) => {
                const ta = getTuBrIDNumber(a.tubrid);
                const tb = getTuBrIDNumber(b.tubrid);
                if (ta !== tb) return ta - tb;
                return new Date(a.createdAt) - new Date(b.createdAt);
            });

        // Build the shift map used for rendering from the current branch shifts.
        // This keeps the matrix visible even when the shared cache is empty or
        // stale in the render closure.
        let shiftsByBranch = branchShiftsCache;
        const cacheHasAllActiveBranches = activeBranches.every(b =>
            Array.isArray(shiftsByBranch[b.branchCode]) && shiftsByBranch[b.branchCode].length > 0
        );
        if (!cacheHasAllActiveBranches) {
            const shiftsRes2 = await fetch('/api/metzeler/turks/branch-shifts/all', { headers: token ? { 'Authorization': `Bearer ${token}` } : {} });
            if (shiftsRes2.ok) {
                const allShifts2 = await shiftsRes2.json();
                shiftsByBranch = {};
                allShifts2.forEach(s => {
                    if (!shiftsByBranch[s.branch_code]) shiftsByBranch[s.branch_code] = [];
                    shiftsByBranch[s.branch_code].push({
                        shift_name: s.shift_name,
                        time_start: s.time_start,
                        time_end: s.time_end,
                        sort_order: s.sort_order
                    });
                });
                branchShiftsCache = shiftsByBranch;
            }
        }

        // Build grid HTML using CSS Grid
        
        const dates = currentDateRange.dates;
        const numDateCols = dates.length;

        // Ensure the grid container exists before rendering
        if (!schedulerGrid) {
            schedulerGrid = document.createElement('div');
            schedulerGrid.id = 'scheduler-grid';
        }

        let html = `
            <style>
                .scheduler-grid { 
                    display: grid; 
                    grid-template-columns: 140px repeat(${numDateCols}, minmax(0, 1fr)); 
                    gap: 0; 
                    border: 1px solid #e2e8f0; 
                    border-radius: 6px; 
                    overflow: hidden; 
                    font-size: 11px; 
                    width: 100%;
                    table-layout: fixed;
                }
                .scheduler-header { position: sticky; top: 0; z-index: 10; background: #f8fafc; border-bottom: 2px solid #e2e8f0; }
                .scheduler-cell { border-right: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; min-height: 40px; padding: 2px 4px; overflow: hidden; }
                .scheduler-cell:last-child { border-right: none; }
                .scheduler-row-header { position: sticky; left: 0; z-index: 5; background: #fff; border-right: 2px solid #e2e8f0; min-width: 140px; }
                .branch-header { background: #f1f5f9; font-weight: 600; text-align: center; padding: 6px 4px; border-bottom: 1px solid #e2e8f0; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .shift-label { background: #fff; font-size: 10px; color: #666; text-align: center; padding: 3px 2px; border-bottom: 1px solid #f1f1f1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .drop-zone { min-height: 38px; transition: background 0.15s; }
                .drop-zone:hover, .drop-zone.drag-over { background: #eff6ff; }
                .drop-zone.understaffed { background: #fff7ed; }
                .drop-zone.overstaffed { background: #fef2f2; }
                .drop-zone.full { background: #f0fdf4; }
                .employee-block { background: var(--emp-bg, #3b82f6); color: var(--emp-fg, white); padding: 1px 4px; border-radius: 2px; margin-bottom: 1px; font-size: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; display: flex; justify-content: space-between; align-items: center; max-width: 100%; }
                .employee-block:hover { filter: brightness(0.92); }
                .headcount-badge { display: inline-block; padding: 1px 4px; border-radius: 2px; font-size: 9px; font-weight: 600; margin-left: 2px; white-space: nowrap; }
                .headcount-badge.ok { background: #dcfce7; color: #166534; }
                .headcount-badge.warn { background: #ffedd5; color: #9a3412; }
                .headcount-badge.over { background: #fee2e2; color: #991b1b; }
                .date-header { text-align: center; padding: 4px 2px; background: #f8fafc; border-bottom: 2px solid #e2e8f0; font-weight: 600; font-size: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .date-header.today { background: #eff6ff; color: #2563eb; }
                .day-header { text-align: center; padding: 1px; font-size: 9px; color: #666; background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
            </style>
            <div class="scheduler-grid">
        `;

        // Top-left corner (empty)
        html += `<div class="scheduler-cell scheduler-header scheduler-row-header" style="border-bottom: 2px solid #e2e8f0;"></div>`;

// Date headers
        dates.forEach((d, i) => {
            const isToday = formatDate(d) === formatDate(new Date());
            html += `
                <div class="scheduler-cell scheduler-header date-header${isToday ? ' today' : ''}">
                    <div>${formatDate(d)}</div>
                    <div class="day-header">${getDayName(d)}</div>
                </div>
            `;
        });

        // Branch sections
        const branchColors = ['#fef9c3', '#dcfce7', '#dbeafe', '#fce7f3', '#fef3c7', '#e0e7ff', '#fde68a'];
        
activeBranches.forEach((branch, branchIdx) => {
            const shifts = (shiftsByBranch[branch.branchCode] || []).slice().sort((a, b) => {
                const startA = (a.time_start || '').slice(0, 5);
                const startB = (b.time_start || '').slice(0, 5);
                if (startA !== startB) return startA.localeCompare(startB);
                const endA = (a.time_end || '').slice(0, 5);
                const endB = (b.time_end || '').slice(0, 5);
                if (endA !== endB) return endA.localeCompare(endB);
                return (a.sort_order || 0) - (b.sort_order || 0);
            });
            if (shifts.length === 0) return; // Skip branches without shifts
            
            const branchColor = branchColors[branchIdx % branchColors.length];
            
            // Branch header spanning all date columns
            html += `<div class="scheduler-cell branch-header" style="grid-column: 1 / -1; background: ${branchColor};">${branch.branchName} (${branch.branchCode})</div>`;
            
// Shift rows
            shifts.forEach(shift => {
                // Format time to HH:MM
                const formatTime = (t) => t ? t.substring(0, 5) : '';
                // Row header (shift label)
                html += `<div class="scheduler-cell scheduler-row-header shift-label" title="${shift.shift_name} ${formatTime(shift.time_start)}-${formatTime(shift.time_end)}">${shift.shift_name} (${formatTime(shift.time_start)}-${formatTime(shift.time_end)})</div>`;
                
// Date cells for this shift
                dates.forEach((d, i) => {
                    const dateStr = formatDate(d);
                    const key = `${dateStr}|${branch.branchCode}|${shift.shift_name}`;
                    const assigned = scheduleAssignments[key] || [];
                    
                    // Get required headcount from tempScheduleData or branch-staff-day
                    let required = 0;
                    if (window.tempScheduleData) {
                        const match = window.tempScheduleData.find(s => s.branch_code === branch.branchCode && s.date === dateStr);
                        if (match) required = match.pax;
                    }
                    
                    const actual = assigned.length;
                    let badgeClass = 'ok';
                    if (required > 0) {
                        if (actual < required) badgeClass = 'warn';
                        else if (actual > required) badgeClass = 'over';
                        else badgeClass = 'ok';
                    } else {
                        badgeClass = actual > 0 ? 'over' : 'ok';
                    }
                    
                    let cellClass = 'scheduler-cell drop-zone';
                    if (required > 0 && actual < required) cellClass += ' understaffed';
                    else if (actual > required) cellClass += ' overstaffed';
                    else if (required > 0 && actual === required) cellClass += ' full';
                    
                    html += `<div class="${cellClass}" data-date="${dateStr}" data-branch="${branch.branchCode}" data-shift="${shift.shift_name}" data-required="${required}">`;
                    
                    // Render all assigned employees (up to 4)
                    assigned.forEach(emp => {
                        const empColor = getEmployeeColor(emp.employee_id);
                        html += `
                            <div class="employee-block ${empColor.darkText ? 'dark-text' : ''}" data-key="${key}" data-emp-id="${emp.employee_id}" style="--emp-bg: ${empColor.background}; --emp-fg: ${empColor.color}; ${empColor.border ? `border: ${empColor.border};` : ''}">
                                ${getLastName(emp.employee_name)}
                            </div>
                        `;
                    });
                    
                    if (required > 0) {
                        html += `<span class="headcount-badge ${badgeClass}">${actual}/${required}</span>`;
                    }
                    
                    html += `</div>`;
                });
            });
        });

html += `</div>`;
        schedulerGrid.innerHTML = html;

        // Bind drop zone events
        bindDropZones();
    }

    function bindDropZones() {
        const dropZones = schedulerGrid.querySelectorAll('.drop-zone');
        
        dropZones.forEach(zone => {
            zone.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'copy';
                zone.classList.add('drag-over');
            });
            
            zone.addEventListener('dragleave', () => {
                zone.classList.remove('drag-over');
            });
            
            zone.addEventListener('drop', async (e) => {
                e.preventDefault();
                zone.classList.remove('drag-over');
                
                try {
                    const raw = e.dataTransfer.getData('text/plain');
                    let emp = typeof raw === 'string' ? JSON.parse(raw) : raw;
                    const date = zone.dataset.date;
                    const branch = zone.dataset.branch;
                    const shift = zone.dataset.shift;
                    const required = parseInt(zone.dataset.required) || 0;
                    
                    const cellKey = `${date}|${branch}|${shift}`;
                    const cellAssignments = scheduleAssignments[cellKey] || [];
                    
                    // Check if employee already in THIS cell (prevent duplicate)
                    const alreadyInCell = cellAssignments.some(a => a.employee_id === emp.id);
                    if (alreadyInCell) {
                        alert(`${emp.employee_name} is already assigned to this shift slot`);
                        return;
                    }
                    
                    // Check max 4 persons per shift
                    if (cellAssignments.length >= 4) {
                        alert('Maximum 4 persons per shift slot reached');
                        return;
                    }
                    
                    // Prevent duplicate assignment: one employee per day across all branches/shifts
                    const existingKey = Object.keys(scheduleAssignments).find(k => {
                        const [d, b, s] = k.split('|');
                        const assignments = scheduleAssignments[k];
                        return d === date && Array.isArray(assignments) && assignments.some(a => a.employee_id === emp.id);
                    });

                    if (existingKey) {
                        const [existingDate, existingBranch, existingShift] = existingKey.split('|');
                        alert(`${emp.employee_name} is already assigned to ${existingShift} on ${existingDate}. An employee can only be assigned once per day.`);
                        return;
                    }
                    
                    // Check request-off: requests indicate availability/preference only, never authorize transfer
                    const requestOff = window.employeeRequestsList?.some(r => 
                        r.employee_id === emp.id && r.request_date === date
                    );
                    if (requestOff) {
                        const confirmOff = confirm(`${emp.employee_name} requested off on ${date}. Assign anyway?`);
                        if (!confirmOff) return;
                    }
                    
                    // Enforce Employee Department Rule (hard constraint, zero exceptions): only assign shifts within the employee's assigned home department/branch
                    const empRecord = allEmployees.find(e => e.id === emp.id);
                    if (!empRecord || empRecord.employee_department !== branch) {
                        warnings.push({cellKey: cellKey, employeeId: emp.id, reason: 'Assignment placed outside employee\'s assigned department'});
                        return;
                    }

                    // Add assignment to array
                    if (!scheduleAssignments[cellKey]) scheduleAssignments[cellKey] = [];
                    scheduleAssignments[cellKey].push({
                        employee_id: emp.id,
                        employee_code: emp.employee_code,
                        employee_name: emp.employee_name,
                        department: emp.employee_department
                    });

                    // Update duty count
                    employeeDutyCounts[emp.id] = (employeeDutyCounts[emp.id] || 0) + 1;

                    renderRoster(latestBranches);
                    renderGrid();
                } catch (err) {
                    console.error('Drop error:', err);
                }
            });
        });
        
// Click employee name/block to remove assignment
        schedulerGrid.querySelectorAll('.employee-block').forEach(block => {
            block.addEventListener('click', () => {
                const key = block.dataset.key;
                const empId = parseInt(block.dataset.empId);
                const assignments = scheduleAssignments[key];
                if (assignments && Array.isArray(assignments)) {
                    const idx = assignments.findIndex(a => a.employee_id === empId);
                    if (idx !== -1) {
                        assignments.splice(idx, 1);
                        employeeDutyCounts[empId] = Math.max(0, (employeeDutyCounts[empId] || 1) - 1);
                        if (assignments.length === 0) delete scheduleAssignments[key];
                        renderRoster(latestBranches);
                        renderGrid(latestBranches);
                    }
                }
            });
        });
    }

    // Verify every assignment in turks_final_schedule satisfies assignment.department_id === employee.assigned_department_id (and normalized branch name); remove/unassign any row that fails instead of relocating the employee

    async function saveScheduler() {
        if (!currentDateRange) {
            alert('No schedule loaded');
            return;
        }
        
    const scheduleData = [];
        Object.entries(scheduleAssignments).forEach(([key, assignments]) => {
            const [date, branch, shift] = key.split('|');
            if (Array.isArray(assignments)) {
                assignments.forEach(emp => {
                    scheduleData.push({
                        schedule_date: date,
                        branch_code: branch,
                        shift_name: shift,
                        employee_id: emp.employee_id,
                        employee_code: emp.employee_code,
                        employee_name: emp.employee_name,
                        department: emp.department
                    });
                });
            }
        });
        
        schedulerStatus.textContent = 'Saving...';
        
        try {
            const token = localStorage.getItem('goldenfield_auth_token');
            
            // Clear existing saved schedule for this date range first (so cleared grid saves as blank)
            if (currentDateRange) {
                const deleteRes = await fetch(`/api/metzeler/turks/final-schedule?dateStart=${currentDateRange.start}&dateEnd=${currentDateRange.end}`, {
                    method: 'DELETE',
                    headers: token ? { 'Authorization': `Bearer ${token}` } : {}
                });
                if (!deleteRes.ok) {
                    const err = await deleteRes.json().catch(() => ({}));
                    throw new Error(err.error || 'Failed to clear existing schedule');
                }
            }
            
            if (scheduleData.length === 0) {
                await loadScheduler();
                schedulerStatus.textContent = 'Schedule cleared successfully';
                alert('All schedules cleared successfully!');
                return;
            }

            // Save to final-schedule
            if (scheduleData.length > 0) {
                const res = await fetch('/api/metzeler/turks/final-schedule', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify({ schedule: scheduleData })
                });

                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.error || 'Failed to save schedule');
                }
            }
            
            // Also update template with current assignments
            if (currentDateRange) {
                // Get current shifts snapshot
                const shiftsRes = await fetch('/api/metzeler/turks/branch-shifts/all', { headers: authHeader() });
                const allShifts = await shiftsRes.json();
                const branchShiftsSnapshot = {};
                allShifts.forEach(s => {
                    if (!branchShiftsSnapshot[s.branch_code]) branchShiftsSnapshot[s.branch_code] = [];
                    branchShiftsSnapshot[s.branch_code].push({
                        shift_name: s.shift_name,
                        time_start: s.time_start,
                        time_end: s.time_end,
                        sort_order: s.sort_order
                    });
                });

                // Build pax requirements from current grid state
                const paxRequirements = [];
                Object.entries(scheduleAssignments).forEach(([key, assignments]) => {
                    const [date, branch, shift] = key.split('|');
                    if (!paxRequirements.find(p => p.branch_code === branch && p.date === date)) {
                        paxRequirements.push({
                            branch_code: branch,
                            date: date,
                            pax: assignments.length
                        });
                    }
                });

                await fetch('/api/metzeler/turks/schedule-templates', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify({
                        dateStart: currentDateRange.start,
                        dateEnd: currentDateRange.end,
                        paxRequirements: paxRequirements,
                        employeeRequests: [],
                        branchShiftsSnapshot: branchShiftsSnapshot
                    })
                });
            }
            
            await loadScheduler();
            schedulerStatus.textContent = `Saved ${scheduleData.length} assignments`;
            alert('Schedule saved successfully!');
        } catch (err) {
            schedulerStatus.textContent = 'Error saving';
            alert('Error: ' + err.message);
        }
    }

    async function clearScheduler() {
        if (!currentDateRange) return;
        
        if (!confirm('Clear all assignments from the grid? (This does not delete saved data)')) return;
        
        scheduleAssignments = {};
        employeeDutyCounts = {};
        renderRoster(latestBranches);
        renderGrid(latestBranches);
        schedulerStatus.textContent = 'Grid cleared (saved data preserved)';
    }

    function authHeader() {
        const token = localStorage.getItem('goldenfield_auth_token');
        return token ? { 'Authorization': `Bearer ${token}` } : {};
    }
}

