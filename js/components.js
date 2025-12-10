// ========================================
// Reusable UI Components
// ========================================

const Components = {
    // Toast notifications
    showToast(message, type = 'success') {
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${type === 'success' ? '✓' : '✕'}</span>
            <span class="toast-message">${message}</span>
        `;
        container.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    // Modal dialog
    modal: null,
    showModal(title, content, footer = '') {
        this.closeModal();

        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        overlay.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h3 class="modal-title">${title}</h3>
                    <button class="modal-close" onclick="Components.closeModal()">✕</button>
                </div>
                <div class="modal-body">${content}</div>
                ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
            </div>
        `;

        document.body.appendChild(overlay);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) this.closeModal();
        });

        setTimeout(() => overlay.classList.add('active'), 10);
        this.modal = overlay;
    },

    closeModal() {
        if (this.modal) {
            this.modal.classList.remove('active');
            setTimeout(() => {
                this.modal?.remove();
                this.modal = null;
            }, 300);
        }
    },

    // Sidebar navigation
    renderSidebar(activeSection, isAdmin = false) {
        const user = Auth.getCurrentUser();
        const initials = user ? user.name.split(' ').map(n => n[0]).join('') : '';

        if (isAdmin) {
            return `
                <aside class="sidebar">
                    <div class="sidebar-logo">
                        <span class="sidebar-logo-icon">💼</span>
                        <span>RetireWell</span>
                    </div>
                    
                    <nav class="sidebar-nav">
                        <div class="sidebar-link ${activeSection === 'dashboard' ? 'active' : ''}" 
                             onclick="App.navigate('admin')">
                            <span class="sidebar-link-icon">📊</span>
                            <span>Dashboard</span>
                        </div>
                        <div class="sidebar-link ${activeSection === 'users' ? 'active' : ''}"
                             onclick="App.navigate('admin-users')">
                            <span class="sidebar-link-icon">👥</span>
                            <span>Users</span>
                        </div>
                        <div class="sidebar-link ${activeSection === 'plans' ? 'active' : ''}"
                             onclick="App.navigate('admin-plans')">
                            <span class="sidebar-link-icon">📋</span>
                            <span>Retirement Plans</span>
                        </div>
                    </nav>
                    
                    <div class="sidebar-section">
                        <div class="sidebar-section-title">Account</div>
                        <div class="sidebar-link" onclick="App.logout()">
                            <span class="sidebar-link-icon">🚪</span>
                            <span>Logout</span>
                        </div>
                    </div>
                    
                    <div class="sidebar-section" style="margin-top: auto;">
                        <div style="display: flex; align-items: center; gap: 12px; padding: 16px;">
                            <div class="user-avatar">${initials}</div>
                            <div>
                                <div style="font-weight: 600; color: var(--neutral-100);">${user?.name}</div>
                                <div style="font-size: 0.75rem; color: var(--neutral-500);">Administrator</div>
                            </div>
                        </div>
                    </div>
                </aside>
            `;
        }

        return `
            <aside class="sidebar">
                <div class="sidebar-logo">
                    <span class="sidebar-logo-icon">💼</span>
                    <span>RetireWell</span>
                </div>
                
                <nav class="sidebar-nav">
                    <div class="sidebar-link ${activeSection === 'dashboard' ? 'active' : ''}"
                         onclick="App.navigate('dashboard')">
                        <span class="sidebar-link-icon">🏠</span>
                        <span>My Dashboard</span>
                    </div>
                    <div class="sidebar-link ${activeSection === 'plans' ? 'active' : ''}"
                         onclick="App.navigate('browse-plans')">
                        <span class="sidebar-link-icon">📋</span>
                        <span>Browse Plans</span>
                    </div>
                    <div class="sidebar-link ${activeSection === 'enrolled' ? 'active' : ''}"
                         onclick="App.navigate('my-plans')">
                        <span class="sidebar-link-icon">✅</span>
                        <span>My Enrollments</span>
                    </div>
                </nav>
                
                <div class="sidebar-section">
                    <div class="sidebar-section-title">Account</div>
                    <div class="sidebar-link" onclick="App.logout()">
                        <span class="sidebar-link-icon">🚪</span>
                        <span>Logout</span>
                    </div>
                </div>
                
                <div class="sidebar-section" style="margin-top: auto;">
                    <div style="display: flex; align-items: center; gap: 12px; padding: 16px;">
                        <div class="user-avatar">${initials}</div>
                        <div>
                            <div style="font-weight: 600; color: var(--neutral-100);">${user?.name}</div>
                            <div style="font-size: 0.75rem; color: var(--neutral-500);">Employee</div>
                        </div>
                    </div>
                </div>
            </aside>
        `;
    },

    // Plan card component
    renderPlanCard(plan, isSelected = false, showActions = true) {
        const typeLabels = {
            '401k': '401(k)',
            '401k-roth': 'Roth 401(k)',
            'ira': 'Traditional IRA',
            'ira-roth': 'Roth IRA',
            'sep-ira': 'SEP IRA',
            '457b': '457(b)'
        };

        const matchText = plan.employerMatch > 0
            ? `<span class="plan-detail-value highlight">Up to ${plan.employerMatch}%</span>`
            : '<span class="plan-detail-value">N/A</span>';

        const actionButton = showActions ? (
            isSelected
                ? `<button class="btn btn-secondary btn-full" onclick="UserDashboard.deselectPlan('${plan.id}')">
                       ✓ Enrolled - Click to Remove
                   </button>`
                : `<button class="btn btn-success btn-full" onclick="UserDashboard.selectPlan('${plan.id}')">
                       Enroll in This Plan
                   </button>`
        ) : '';

        return `
            <div class="plan-card ${isSelected ? 'selected' : ''} fade-in">
                <span class="plan-type-badge">${typeLabels[plan.type] || plan.type}</span>
                <h3 class="plan-name">${plan.name}</h3>
                <p class="plan-description">${plan.description}</p>
                
                <div class="plan-details">
                    <div class="plan-detail">
                        <span class="plan-detail-label">Annual Contribution Limit</span>
                        <span class="plan-detail-value">$${plan.contributionLimit.toLocaleString()}</span>
                    </div>
                    ${plan.catchUpContribution > 0 ? `
                        <div class="plan-detail">
                            <span class="plan-detail-label">Catch-up (50+)</span>
                            <span class="plan-detail-value">+$${plan.catchUpContribution.toLocaleString()}</span>
                        </div>
                    ` : ''}
                    <div class="plan-detail">
                        <span class="plan-detail-label">Employer Match</span>
                        ${matchText}
                    </div>
                    ${plan.vestingPeriod > 0 ? `
                        <div class="plan-detail">
                            <span class="plan-detail-label">Vesting Period</span>
                            <span class="plan-detail-value">${plan.vestingPeriod} years</span>
                        </div>
                    ` : ''}
                </div>
                
                ${actionButton ? `<div style="margin-top: var(--spacing-lg);">${actionButton}</div>` : ''}
            </div>
        `;
    },

    // Stats card component
    renderStatCard(value, label, icon, gradient = 'primary') {
        return `
            <div class="stat-card fade-in">
                <div class="flex-between">
                    <div>
                        <div class="stat-value">${value}</div>
                        <div class="stat-label">${label}</div>
                    </div>
                    <div class="card-icon ${gradient}">
                        ${icon}
                    </div>
                </div>
            </div>
        `;
    },

    // Empty state
    renderEmptyState(icon, title, description, actionHtml = '') {
        return `
            <div class="empty-state">
                <div class="empty-state-icon">${icon}</div>
                <h3 class="empty-state-title">${title}</h3>
                <p class="empty-state-description">${description}</p>
                ${actionHtml}
            </div>
        `;
    },

    // Form input helper
    formInput(name, label, type = 'text', value = '', placeholder = '', required = true) {
        return `
            <div class="form-group">
                <label class="form-label" for="${name}">${label}${required ? ' *' : ''}</label>
                <input 
                    type="${type}" 
                    id="${name}" 
                    name="${name}" 
                    class="form-input" 
                    value="${value}"
                    placeholder="${placeholder}"
                    ${required ? 'required' : ''}
                >
            </div>
        `;
    },

    // Form select helper
    formSelect(name, label, options, selected = '', required = true) {
        const optionsHtml = options.map(opt =>
            `<option value="${opt.value}" ${opt.value === selected ? 'selected' : ''}>${opt.label}</option>`
        ).join('');

        return `
            <div class="form-group">
                <label class="form-label" for="${name}">${label}${required ? ' *' : ''}</label>
                <select id="${name}" name="${name}" class="form-select" ${required ? 'required' : ''}>
                    <option value="">Select ${label.toLowerCase()}...</option>
                    ${optionsHtml}
                </select>
            </div>
        `;
    },

    // Form textarea helper
    formTextarea(name, label, value = '', placeholder = '', required = true) {
        return `
            <div class="form-group">
                <label class="form-label" for="${name}">${label}${required ? ' *' : ''}</label>
                <textarea 
                    id="${name}" 
                    name="${name}" 
                    class="form-textarea" 
                    placeholder="${placeholder}"
                    ${required ? 'required' : ''}
                >${value}</textarea>
            </div>
        `;
    }
};
