const tabModules = {
    'human-resources': 'Human Resource Folder/Human-Resources.js',
    'systems': 'Systems Folder/Systems.js',
    'sales-marketing': 'Sales and Marketing Folder/Sales-and-Marketing.js',
    'metzeler': 'Metzeler Folder/Metzeler.js',
    'logout': null,
    'operations': 'Operations Folder/Operations.js',
    'purchasing': 'Purchasing Folder/Purchasing.js',
    'operations-egg-inventory': 'Operations Folder/Operations-egg-inventory.js',
    'purchasing-feeds': 'Purchasing Folder/Purchasing-feeds.js',
    'purchasing-feeds-delivery': 'Purchasing Folder/Purchasing-feeds-delivery.js',
    'purchasing-electricity': 'Purchasing Folder/Purchasing-electricity.js',
    'purchasing-egg-tray': 'Purchasing Folder/Purchasing-egg-tray.js',
    'purchasing-veterinary-supplies': 'Purchasing Folder/Purchasing-veterinary-supplies.js',
    'purchasing-other-expenses': 'Purchasing Folder/Purchasing-other-expenses.js',
    'operations-layer-buildings': 'Operations Folder/Operations-layer-buildings.js',
    'operations-layer-print-monthly': 'Operations Folder/Operations-layer-print-monthly.js',
    'operations-petty-cash': 'Operations Folder/Operations-petty-cash.js',
    'operations-shipping-permit': 'Operations Folder/Operations-shipping-permit.js',
    'purchasing-ready-to-lay': 'Purchasing Folder/Purchasing-ready-to-lay.js',
    'sales-receipt-issuance': 'Sales and Marketing Folder/Sales-receipt-issuance.js',
    'sales-product-pricing': 'Sales and Marketing Folder/Sales-product-pricing.js',
    'sales-customer-directory': 'Sales and Marketing Folder/Sales-customer-directory.js',
    'hr-onboarding': 'Human Resource Folder/Human-onboarding.js',
    'hr-scheduling': 'Human Resource Folder/Human-scheduling.js',
    'hr-salary': 'Human Resource Folder/Human-salary.js',
    'hr-salary-attendance': 'Human Resource Folder/Human-Salary-attendance.js',
    'hr-salary-overtime': 'Human Resource Folder/Human-salary-overtime.js',
    'hr-salary-leave': 'Human Resource Folder/Human-salary-leaves.js',
    'hr-salary-losses': 'Human Resource Folder/Human-losses.js',
    'hr-salary-chicken-hauling': 'Human Resource Folder/Human-chicken-hauling.js',
    'hr-salary-vaccination': 'Human Resource Folder/Human-vaccination-salary.js',
    'hr-employees': 'Human Resource Folder/Human-employees.js',
    'hr-evaluation': 'Human Resource Folder/Human-evaluation.js',
    'hr-offenses': 'Human Resource Folder/Human-offenses.js',
    'hr-employees-manage-org-structure': 'Human Resource Folder/Human-Resources-Manage-Organizational-Structure.js',
    'hr-13th-month': 'Human Resource Folder/Human-13th-month.js',
    'hr-cash-loans': 'Human Resource Folder/Human-cash-loans.js',
    'finance': 'Finance Folder/Finance.js',
    'finance': 'Finance Folder/Finance.js',
    'finance-sales': 'Finance Folder/Finance-sales.js',
    'finance-expenses': 'Finance Folder/Finance-expenses.js',
    'finance-movements': 'Finance Folder/Finance-movements.js',
    'finance-loans': 'Finance Folder/Finance-loans.js',
    'finance-bank-management': 'Finance Folder/Finance-bank-management.js',
    'finance-accounting': 'Finance Folder/Finance-accounting.js',
    'finance-bank-statement': 'Finance Folder/Finance-bank-statement.js',
    'finance-check-management': 'Finance Folder/Finance-check-management.js',
    'finance-bookkeeper': 'Finance Folder/Finance-bookkeeper.js',
    'finance-vat': 'Finance Folder/Finance-vat.js',
    'metz-print': 'Metzeler Folder/Metzeler-print.js',
    'metz-master-control': 'Metzeler Folder/Metzeler-master-control.js',
    'metz-schedule-maker': 'Metzeler Folder/Metzeler-schedule-maker.js',
    'metz-monthly-dues': 'Metzeler Folder/Metzeler-monthly-dues.js',
    'systems-user-management': 'Systems Folder/Systems-user-management.js',
    'systems-integrations': 'Systems Folder/Systems-integrations.js',
    'systems-maintenance': 'Systems Folder/Systems-maintenance.js',
};

function getLoggedInUserName() {
    try {
        const user = JSON.parse(localStorage.getItem('goldenfield_user') || '{}');
        if (user && user.first_name) {
            return user.first_name;
        }
    } catch (e) {
        console.error('Failed to parse goldenfield_user', e);
    }
    return 'Username';
}

const tabTitles = {
    'human-resources': 'Human Resources',
    'systems': 'Systems',
    'sales-marketing': 'Sales & Marketing',
    'metzeler': 'Metzeler',
    'logout': 'Log out',
    'operations': 'Operations',
    'finance': 'Finance',
    'purchasing': 'Purchasing',
    'operations-egg-inventory': 'Egg Inventory',
    'purchasing-feeds': 'Feeds',
    'purchasing-feeds-delivery': 'Delivery Recording',
    'purchasing-electricity': 'Electricity',
    'purchasing-egg-tray': 'Egg Tray',
    'purchasing-veterinary-supplies': 'Veterinary Supplies',
    'purchasing-other-expenses': 'Other Expenses',
    'operations-layer-buildings': 'Layer Buildings',
    'operations-layer-print-monthly': 'Print Monthly Layer Report',
    'operations-petty-cash': 'Petty Cash',
    'operations-shipping-permit': 'Shipping Permit',
    'purchasing-ready-to-lay': 'Ready-to Lay',
    'sales-receipt-issuance': 'Receipt Issuance',
    'sales-product-pricing': 'Product and Pricing',
    'sales-customer-directory': 'Customer Directory',
    'hr-onboarding': 'OnBoarding',
    'hr-scheduling': 'Scheduling',
    'hr-salary': 'Salary',
    'hr-salary-attendance': 'Attendance',
    'hr-salary-overtime': 'Overtime Logs',
    'hr-salary-leave': 'Leaves',
    'hr-salary-losses': 'Loss/Damages',
    'hr-salary-chicken-hauling': 'Chicken Hauling Salary',
    'hr-salary-vaccination': 'Vaccination Salary',
    'hr-employees': 'Employees',
    'hr-evaluation': 'Evaluation',
    'hr-offenses': 'Offenses',
    'hr-employees-manage-org-structure': 'Manage Organizational Structure',
    'hr-13th-month': '13th Month',
    'hr-cash-loans': 'Cash Loans',
    'finance-sales': 'Sales',
    'finance-sales': 'Sales',
    'finance-expenses': 'Expenses',
    'finance-movements': 'Movements',
    'finance-loans': 'Loans',
    'finance-bank-management': 'Bank management',
    'finance-accounting': 'Accounting',
    'finance-bank-statement': 'Bank Statement',
    'finance-check-management': 'Check management',
    'finance-bookkeeper': 'Bookkeeper',
    'finance-vat': 'VAT',
    'metz-print': 'Print',
    'metz-master-control': 'Master control',
    'metz-schedule-maker': 'Schedule Maker ( Turks )',
    'metz-monthly-dues': 'Monthly Dues',
    'systems-user-management': 'User Management',
    'systems-integrations': 'Integrations',
    'systems-maintenance': 'Maintenance'
};

const mainTabs = ['operations', 'sales-marketing', 'human-resources', 'finance', 'systems', 'metzeler', 'purchasing'];

let currentTab = 'dashboard';
let currentMainTab = null;

const subToMainMap = {
    'operations-': 'operations',
    'sales-': 'sales-marketing',
    'hr-': 'human-resources',
    'finance-': 'finance',
    'metz-': 'metzeler',
    'systems-': 'systems',
    'purchasing-': 'purchasing'
};

const subParentMap = {
    'operations-layer-print-monthly': 'operations-layer-buildings',
    'finance-check-management': 'finance-bank-management',
    'finance-bank-statement': 'finance-bank-management',
    'hr-employees-manage-org-structure': 'hr-employees',
    'hr-salary-attendance': 'hr-salary',
    'hr-salary-overtime': 'hr-salary',
    'hr-salary-chicken-hauling': 'hr-salary',
    'hr-salary-vaccination': 'hr-salary',
    'purchasing-feeds-delivery': 'purchasing-feeds'
};

const rolePermissions = {
    'SUPER_ADMIN': null,
    'ADMIN': null,
    'USER': new Set([
        'operations-egg-inventory',
        'operations-layer-buildings',
        'operations-shipping-permit',
        'sales-receipt-issuance',
        'sales-product-pricing',
        'purchasing-feeds',
        'purchasing-feeds-delivery',
        'purchasing-electricity',
        'purchasing-egg-tray',
        'purchasing-veterinary-supplies',
        'purchasing-ready-to-lay',
        'purchasing-other-expenses'
    ])
};

function getUserRole() {
    try {
        const user = JSON.parse(localStorage.getItem('goldenfield_user') || '{}');
        return user.role || 'USER';
    } catch (e) {
        return 'USER';
    }
}

function isTabAllowed(tabId) {
    const role = getUserRole();
    const allowed = rolePermissions[role];
    if (allowed === null) return true;
    if (tabId === 'dashboard' || tabId === 'logout') return true;
    if (allowed.has(tabId)) return true;
    
    const prefixMap = {
        'operations': 'operations-',
        'sales-marketing': 'sales-',
        'human-resources': 'hr-',
        'finance': 'finance-',
        'metzeler': 'metz-',
        'systems': 'systems-',
        'purchasing': 'purchasing-'
    };
    
    const prefix = prefixMap[tabId];
    if (prefix) {
        for (const module of allowed) {
            if (module.startsWith(prefix)) return true;
        }
    }
    
    return false;
}

function getMainTabAllowedSubmodules(mainTab) {
    const role = getUserRole();
    const allowed = rolePermissions[role];
    if (allowed === null) return null;

    const prefixMap = {
        'operations': 'operations-',
        'sales-marketing': 'sales-',
        'human-resources': 'hr-',
        'finance': 'finance-',
        'metzeler': 'metz-',
        'systems': 'systems-',
        'purchasing': 'purchasing-'
    };

    const prefix = prefixMap[mainTab];
    if (!prefix) return null;

    const allowedSubs = [];
    for (const tabId of allowed) {
        if (tabId.startsWith(prefix)) {
            allowedSubs.push(tabId);
        }
    }
    return allowedSubs.length > 0 ? allowedSubs : null;
}

function applyRoleBasedVisibility() {
    const role = getUserRole();
    if (role === 'SUPER_ADMIN' || role === 'ADMIN') return;

    const allowed = rolePermissions[role] || new Set();
    
    // Hide unauthorized sub-tabs
    document.querySelectorAll('.subnav-item').forEach(item => {
        const tabId = item.getAttribute('data-tab');
        if (!tabId || !allowed.has(tabId)) {
            item.style.display = 'none';
        }
    });

    // Hide parent tabs that have no visible sub-tabs
    document.querySelectorAll('.nav-group').forEach(group => {
        const parent = group.querySelector('.nav-parent, .nav-item');
        const subnav = group.querySelector('.subnav');
        if (!subnav) return;

        const visibleSubItems = subnav.querySelectorAll('.subnav-item:not([style*="display: none"])');
        if (visibleSubItems.length === 0) {
            if (parent) parent.style.display = 'none';
            subnav.style.display = 'none';
        }
    });
}

function getMainTab(tabId) {
    if (mainTabs.includes(tabId)) return tabId;
    for (const [prefix, main] of Object.entries(subToMainMap)) {
        if (tabId.startsWith(prefix)) return main;
    }
    return null;
}

function switchTab(tabId) {
    if (!isTabAllowed(tabId)) {
        alert('Access denied. You do not have permission to view this module.');
        return;
    }
    
    if (currentTab === tabId) {
        const existingModule = document.querySelector('#content-area .module-dashboard, #content-area .card, #content-area .data-table, #content-area .tracking-cards-row, #content-area .receivables-schedule-row, #content-area .transactions-row');
        const activeNav = document.querySelector('[data-tab="' + tabId + '"].nav-item.active, [data-tab="' + tabId + '"].subnav-item.active');
        if (existingModule && activeNav) {
            return;
        }
    }
    
    currentTab = tabId;
    
    // 1. Clear active & open states
    document.querySelectorAll('.nav-item, .nav-parent, .subnav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelectorAll('.subnav').forEach(sn => sn.classList.remove('open'));
    
    if (tabId === 'logout') {
        const logoutNav = document.querySelector('[data-tab="logout"]');
        if (logoutNav) logoutNav.classList.add('active');
        document.getElementById('page-title').textContent = 'Welcome back ' + getLoggedInUserName() + '!';
        document.getElementById('breadcrumb').textContent = '';
        return;
    }
    
    if (tabId === 'dashboard') {
        currentMainTab = null;
        document.getElementById('page-title').textContent = 'Welcome back ' + getLoggedInUserName() + '!';
        document.getElementById('breadcrumb').textContent = 'Dashboard';
        renderDashboard();
        return;
    }
    
    // 2. Handle Parent and Intermediate Subnav structures
    const mainTab = getMainTab(tabId);
    if (mainTab) {
        currentMainTab = mainTab;
        const parentNav = document.querySelector('[data-tab="' + mainTab + '"].nav-parent, [data-tab="' + mainTab + '"].nav-item');
        if (parentNav) parentNav.classList.add('active');
        
        const subnav = document.getElementById('subnav-' + mainTab);
        if (subnav) subnav.classList.add('open');
    }

    // 3. Handle intermediate deep-nesting maps
    const parentSub = subParentMap[tabId];
    if (parentSub) {
        const parentSubNavEl = document.querySelector('[data-tab="' + parentSub + '"].subnav-item');
        if (parentSubNavEl) parentSubNavEl.classList.add('active');
        
        const deepSubnav = document.getElementById('subnav-' + parentSub);
        if (deepSubnav) deepSubnav.classList.add('open');
    }
    
    // 4. Highlight selected tab
    const activeNav = document.querySelector('[data-tab="' + tabId + '"]');
    if (activeNav) {
        activeNav.classList.add('active');
    }
    
    document.getElementById('page-title').textContent = 'Welcome back ' + getLoggedInUserName() + '!';
    updateBreadcrumb(tabId);
    
    loadModule(tabId);
}

function updateBreadcrumb(tabId) {
    const breadcrumbEl = document.getElementById('breadcrumb');
    if (!breadcrumbEl) return;
    
    if (tabId === 'logout') {
        breadcrumbEl.textContent = '';
        return;
    }
    
    const mainTab = getMainTab(tabId);
    if (!mainTab) {
        breadcrumbEl.textContent = tabTitles[tabId] || '';
        return;
    }
    
    const mainTitle = tabTitles[mainTab] || mainTab;
    
    if (mainTab === tabId) {
        breadcrumbEl.textContent = mainTitle;
    } else {
        const subTitle = tabTitles[tabId] || tabId;
        const parentSub = subParentMap[tabId];
        if (parentSub && tabTitles[parentSub]) {
            breadcrumbEl.innerHTML = mainTitle + ' <span>/</span> ' + tabTitles[parentSub] + ' <span>/</span> ' + subTitle;
        } else {
            breadcrumbEl.innerHTML = mainTitle + ' <span>/</span> ' + subTitle;
        }
    }
}

function renderDashboard() {
    const contentArea = document.getElementById('content-area');
    document.getElementById('page-title').textContent = 'Welcome back ' + getLoggedInUserName() + '!';
    document.getElementById('breadcrumb').textContent = 'Dashboard';
    
    contentArea.innerHTML = '<div class="dashboard-welcome"><div class="dashboard-card"><h2>Welcome to Goldenfield ERP</h2><p>Select a module from the sidebar to get started.</p></div></div>';
}

let moduleLoadId = 0;
const MAX_CONCURRENT_LOADS = 3;
const activeLoads = new Map(); // loadId -> { loadId, tabId, path, script, timeout, startedAt }
let loadQueue = [];

function isCurrentLoad(loadId) {
    return loadId === moduleLoadId;
}

function abortLoad(entry) {
    if (!entry) return;
    if (entry.timeout) clearTimeout(entry.timeout);
    if (entry.script) {
        // Detach handlers first so a late-completing request can never
        // render stale content or fire a false timeout after supersession.
        entry.script.onload = null;
        entry.script.onerror = null;
        if (entry.script.parentNode) entry.script.parentNode.removeChild(entry.script);
    }
    activeLoads.delete(entry.loadId);
}

function drainQueue() {
    while (loadQueue.length > 0 && activeLoads.size < MAX_CONCURRENT_LOADS) {
        const next = loadQueue.shift();
        startLoad(next.tabId, next.path, next.loadId);
    }
}

function startLoad(tabId, scriptPath, loadId) {
    const contentArea = document.getElementById('content-area');
    if (!contentArea) return;

    const entry = {
        loadId,
        tabId,
        path: scriptPath,
        script: null,
        timeout: null,
        startedAt: performance.now()
    };
    activeLoads.set(loadId, entry);

    const script = document.createElement('script');
    script.src = scriptPath + '?t=' + Date.now() + '&l=' + loadId;
    script.dataset.loadId = String(loadId);
    entry.script = script;

    const removeScript = () => {
        if (script.parentNode) script.parentNode.removeChild(script);
    };

    // Adaptive timeout: base 8s, grows with queued/active pressure so a burst
    // of rapid tab clicks never starves a valid module into a false timeout.
    const baseTimeout = 8000;
    const extraPerPending = 1500;
    const maxTimeout = 30000;
    const pendingPressure = loadQueue.length + activeLoads.size;
    const timeoutMs = Math.min(maxTimeout, baseTimeout + pendingPressure * extraPerPending);

    entry.timeout = setTimeout(function () {
        const current = activeLoads.get(loadId);
        if (!current || !isCurrentLoad(loadId)) return;
        abortLoad(current);
        const ca = document.getElementById('content-area');
        if (ca) {
            ca.innerHTML = '<div class="placeholder-content"><h2>' + (tabTitles[tabId] || 'Module') +
                '</h2><p>Module timed out while loading (' + (timeoutMs / 1000) +
                's). Click the tab again to retry.</p></div>';
        }
    }, timeoutMs);

    script.onload = function () {
        const current = activeLoads.get(loadId);
        if (!current) return;
        clearTimeout(current.timeout);
        removeScript();
        activeLoads.delete(loadId);
        drainQueue();
        if (!isCurrentLoad(loadId)) return;

        if (typeof window.initializeModule === 'function') {
            try {
                window.initializeModule(contentArea);
            } catch (err) {
                console.error('[MODULE RUNTIME ERROR]:', err);
                contentArea.innerHTML = '<div class="placeholder-content"><h2>' +
                    (tabTitles[tabId] || 'Module') + '</h2><p>Module runtime error. See console.</p></div>';
            }
        } else {
            contentArea.innerHTML = '<div class="placeholder-content"><h2>' +
                (tabTitles[tabId] || 'Module') + '</h2><p>Module loaded. Add content in ' + scriptPath + '</p></div>';
        }
    };

    script.onerror = function () {
        const current = activeLoads.get(loadId);
        if (!current) return;
        clearTimeout(current.timeout);
        removeScript();
        activeLoads.delete(loadId);
        drainQueue();
        if (!isCurrentLoad(loadId)) return;
        contentArea.innerHTML = '<div class="placeholder-content"><h2>' +
            (tabTitles[tabId] || 'Module') + '</h2><p>Failed to load module: ' + scriptPath + '</p></div>';
    };

    document.head.appendChild(script);
}

function loadModule(tabId) {
    const contentArea = document.getElementById('content-area');
    const scriptPath = tabModules[tabId];

    if (!scriptPath) {
        if (contentArea) {
            contentArea.innerHTML = '<div class="placeholder-content"><h2>' +
                (tabTitles[tabId] || 'Module') + '</h2><p>No module configured.</p></div>';
        }
        return;
    }

    // Supersede every previous request: only the latest tab click wins. This
    // aborts in-flight <script> injections (freeing the browser connection pool)
    // and drops stale queued requests so rapid clicking can never stack up.
    moduleLoadId++;
    loadQueue = [];

    for (const entry of Array.from(activeLoads.values())) {
        abortLoad(entry);
    }

    if (contentArea) {
        contentArea.innerHTML = '<div class="placeholder-content"><h2>' +
            (tabTitles[tabId] || 'Module') + '</h2><p>Loading module...</p></div>';
    }

    // Cleanup previous 13th month module if leaving it
    const previousTab = currentTab;
    window.__currentTabId = tabId;
    delete window.initializeModule;
    
    if (previousTab === 'hr-13th-month' && tabId !== 'hr-13th-month') {
        if (typeof window.__hr13thCleanup === 'function') {
            try {
                window.__hr13thCleanup();
            } catch (e) {
                console.warn('13th month cleanup error:', e);
            }
            delete window.__hr13thCleanup;
        }
    }
    
    // Cleanup salary module if leaving it
    if (previousTab === 'hr-salary' && tabId !== 'hr-salary') {
        if (typeof window.__hrSalaryCleanup === 'function') {
            try {
                window.__hrSalaryCleanup();
            } catch (e) {
                console.warn('Salary cleanup error:', e);
            }
            delete window.__hrSalaryCleanup;
        }
    }

    loadQueue.push({ tabId, path: scriptPath, loadId: moduleLoadId });
    drainQueue();
}

// Delegated Sidebar Navigation Handler
document.addEventListener('DOMContentLoaded', function() {
    const sidebar = document.querySelector('.sidebar') || document.body;
    
    sidebar.addEventListener('click', function(e) {
        const targetNav = e.target.closest('.nav-item, .nav-parent, .subnav-item, .nav-item-logout');
        
        // Only trigger navigation if a valid sidebar navigation item was clicked
        if (targetNav) {
            e.preventDefault();
            e.stopPropagation();
            const tabId = targetNav.getAttribute('data-tab');
            if (tabId) switchTab(tabId);
        }
    });
    
    applyRoleBasedVisibility();
    renderDashboard();
});
