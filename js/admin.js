// ========================================
// Admin Dashboard Module
// ========================================

const AdminDashboard = {
    // Render admin dashboard
    renderDashboard() {
        if (!Auth.requireAdmin()) return;

        const stats = DB.getStats();

        return `
            <div class="dashboard">
                ${Components.renderSidebar('dashboard', true)}
                
                <main class="main-content">
                    <div class="page-header">
                        <h1 class="page-title">Admin Dashboard</h1>
                        <p class="page-subtitle">Manage retirement plans and users</p>
                    </div>
                    
                    <div class="stats-grid stagger">
                        ${Components.renderStatCard(stats.totalUsers, 'Total Users', '👥', 'primary')}
                        ${Components.renderStatCard(stats.activePlans, 'Active Plans', '📋', 'success')}
                        ${Components.renderStatCard(stats.totalEnrollments, 'Total Enrollments', '✅', 'gold')}
                        ${Components.renderStatCard(stats.avgPlansPerUser, 'Avg Plans/User', '📊', 'primary')}
                    </div>
                    
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: var(--spacing-lg);">
                        <div class="card">
                            <div class="card-header">
                                <div>
                                    <h3 class="card-title">Quick Actions</h3>
                                    <p class="card-subtitle">Manage your retirement system</p>
                                </div>
                            </div>
                            <div style="display: flex; flex-direction: column; gap: var(--spacing-md);">
                                <button class="btn btn-primary btn-full" onclick="AdminDashboard.showAddUserModal()">
                                    ➕ Add New User
                                </button>
                                <button class="btn btn-success btn-full" onclick="AdminDashboard.showAddPlanModal()">
                                    ➕ Add New Plan
                                </button>
                                <button class="btn btn-secondary btn-full" onclick="App.navigate('admin-users')">
                                    👥 View All Users
                                </button>
                                <button class="btn btn-secondary btn-full" onclick="App.navigate('admin-plans')">
                                    📋 View All Plans
                                </button>
                            </div>
                        </div>
                        
                        <div class="card">
                            <div class="card-header">
                                <div>
                                    <h3 class="card-title">Recent Users</h3>
                                    <p class="card-subtitle">Latest registered users</p>
                                </div>
                            </div>
                            ${this.renderRecentUsers()}
                        </div>
                    </div>
                </main>
            </div>
        `;
    },

    // Render users management page
    renderUsersPage() {
        if (!Auth.requireAdmin()) return;

        const users = DB.getUsers().filter(u => u.role !== 'admin');

        return `
            <div class="dashboard">
                ${Components.renderSidebar('users', true)}
                
                <main class="main-content">
                    <div class="page-header flex-between">
                        <div>
                            <h1 class="page-title">User Management</h1>
                            <p class="page-subtitle">Manage employee accounts</p>
                        </div>
                        <button class="btn btn-primary" onclick="AdminDashboard.showAddUserModal()">
                            ➕ Add New User
                        </button>
                    </div>
                    
                    ${users.length > 0 ? `
                        <div class="table-container">
                            <table class="table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Enrolled Plans</th>
                                        <th>Created</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${users.map(user => `
                                        <tr>
                                            <td>
                                                <div style="display: flex; align-items: center; gap: 12px;">
                                                    <div class="user-avatar" style="width: 36px; height: 36px; font-size: 0.75rem;">
                                                        ${user.name.split(' ').map(n => n[0]).join('')}
                                                    </div>
                                                    <span style="font-weight: 500;">${user.name}</span>
                                                </div>
                                            </td>
                                            <td>${user.email}</td>
                                            <td>
                                                <span class="badge badge-success">${user.selectedPlans.length} plans</span>
                                            </td>
                                            <td>${new Date(user.createdAt).toLocaleDateString()}</td>
                                            <td>
                                                <div style="display: flex; gap: 8px;">
                                                    <button class="btn btn-sm btn-secondary" onclick="AdminDashboard.viewUserDetails('${user.id}')">
                                                        View
                                                    </button>
                                                    <button class="btn btn-sm btn-danger" onclick="AdminDashboard.confirmDeleteUser('${user.id}')">
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    ` : Components.renderEmptyState(
            '👥',
            'No Users Yet',
            'Add your first user to get started.',
            '<button class="btn btn-primary" onclick="AdminDashboard.showAddUserModal()">Add User</button>'
        )}
                </main>
            </div>
        `;
    },

    // Render plans management page
    renderPlansPage() {
        if (!Auth.requireAdmin()) return;

        const plans = DB.getPlans();

        return `
            <div class="dashboard">
                ${Components.renderSidebar('plans', true)}
                
                <main class="main-content">
                    <div class="page-header flex-between">
                        <div>
                            <h1 class="page-title">Retirement Plans</h1>
                            <p class="page-subtitle">Manage available retirement options</p>
                        </div>
                        <button class="btn btn-primary" onclick="AdminDashboard.showAddPlanModal()">
                            ➕ Add New Plan
                        </button>
                    </div>
                    
                    ${plans.length > 0 ? `
                        <div class="plans-grid stagger">
                            ${plans.map(plan => this.renderAdminPlanCard(plan)).join('')}
                        </div>
                    ` : Components.renderEmptyState(
            '📋',
            'No Plans Yet',
            'Add your first retirement plan.',
            '<button class="btn btn-primary" onclick="AdminDashboard.showAddPlanModal()">Add Plan</button>'
        )}
                </main>
            </div>
        `;
    },

    // Admin plan card with edit/delete
    renderAdminPlanCard(plan) {
        const users = DB.getUsers().filter(u => u.role === 'user' && u.selectedPlans.includes(plan.id));

        const typeLabels = {
            '401k': '401(k)',
            '401k-roth': 'Roth 401(k)',
            'ira': 'Traditional IRA',
            'ira-roth': 'Roth IRA',
            'sep-ira': 'SEP IRA',
            '457b': '457(b)'
        };

        return `
            <div class="plan-card">
                <div class="flex-between" style="margin-bottom: var(--spacing-md);">
                    <span class="plan-type-badge">${typeLabels[plan.type] || plan.type}</span>
                    <span class="badge ${plan.active ? 'badge-success' : 'badge-warning'}">
                        ${plan.active ? 'Active' : 'Inactive'}
                    </span>
                </div>
                <h3 class="plan-name">${plan.name}</h3>
                <p class="plan-description">${plan.description}</p>
                
                <div class="plan-details">
                    <div class="plan-detail">
                        <span class="plan-detail-label">Contribution Limit</span>
                        <span class="plan-detail-value">$${plan.contributionLimit.toLocaleString()}</span>
                    </div>
                    <div class="plan-detail">
                        <span class="plan-detail-label">Enrolled Users</span>
                        <span class="plan-detail-value highlight">${users.length}</span>
                    </div>
                </div>
                
                <div style="display: flex; gap: var(--spacing-sm); margin-top: var(--spacing-lg);">
                    <button class="btn btn-secondary btn-sm" onclick="AdminDashboard.togglePlanStatus('${plan.id}')">
                        ${plan.active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="AdminDashboard.confirmDeletePlan('${plan.id}')">
                        Delete
                    </button>
                </div>
            </div>
        `;
    },

    // Recent users preview
    renderRecentUsers() {
        const users = DB.getUsers()
            .filter(u => u.role === 'user')
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);

        if (users.length === 0) {
            return '<p style="color: var(--neutral-400); text-align: center; padding: var(--spacing-lg);">No users yet</p>';
        }

        return `
            <div style="display: flex; flex-direction: column; gap: var(--spacing-sm);">
                ${users.map(user => `
                    <div style="display: flex; align-items: center; justify-content: space-between; padding: var(--spacing-sm); background: rgba(0,0,0,0.2); border-radius: var(--radius-md);">
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <div class="user-avatar" style="width: 32px; height: 32px; font-size: 0.7rem;">
                                ${user.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div>
                                <div style="font-weight: 500; font-size: 0.875rem;">${user.name}</div>
                                <div style="font-size: 0.75rem; color: var(--neutral-500);">${user.email}</div>
                            </div>
                        </div>
                        <span class="badge badge-success">${user.selectedPlans.length} plans</span>
                    </div>
                `).join('')}
            </div>
        `;
    },

    // Show add user modal
    showAddUserModal() {
        const content = `
            <form id="addUserForm" onsubmit="AdminDashboard.handleAddUser(event)">
                ${Components.formInput('name', 'Full Name', 'text', '', 'John Smith')}
                ${Components.formInput('email', 'Email Address', 'email', '', 'john@company.com')}
                ${Components.formInput('password', 'Password', 'password', '', 'Minimum 6 characters')}
                ${Components.formSelect('role', 'Role', [
            { value: 'user', label: 'Employee' },
            { value: 'admin', label: 'Administrator' }
        ], 'user')}
            </form>
        `;

        const footer = `
            <button type="button" class="btn btn-secondary" onclick="Components.closeModal()">Cancel</button>
            <button type="submit" form="addUserForm" class="btn btn-primary">Add User</button>
        `;

        Components.showModal('Add New User', content, footer);
    },

    // Handle add user form
    handleAddUser(e) {
        e.preventDefault();
        const form = e.target;

        const email = form.email.value.trim();
        if (DB.getUserByEmail(email)) {
            Components.showToast('A user with this email already exists', 'error');
            return;
        }

        if (form.password.value.length < 6) {
            Components.showToast('Password must be at least 6 characters', 'error');
            return;
        }

        DB.addUser({
            name: form.name.value.trim(),
            email: email,
            password: form.password.value,
            role: form.role.value
        });

        Components.closeModal();
        Components.showToast('User added successfully!');
        App.refresh();
    },

    // Show add plan modal
    showAddPlanModal() {
        const content = `
            <form id="addPlanForm" onsubmit="AdminDashboard.handleAddPlan(event)">
                ${Components.formInput('name', 'Plan Name', 'text', '', 'Company 401(k) Plan')}
                ${Components.formSelect('type', 'Plan Type', [
            { value: '401k', label: '401(k)' },
            { value: '401k-roth', label: 'Roth 401(k)' },
            { value: 'ira', label: 'Traditional IRA' },
            { value: 'ira-roth', label: 'Roth IRA' },
            { value: 'sep-ira', label: 'SEP IRA' },
            { value: '457b', label: '457(b)' }
        ])}
                ${Components.formTextarea('description', 'Description', '', 'Describe the plan benefits...')}
                ${Components.formInput('contributionLimit', 'Annual Contribution Limit ($)', 'number', '', '23000')}
                ${Components.formInput('catchUpContribution', 'Catch-up Contribution ($)', 'number', '', '7500', false)}
                ${Components.formInput('employerMatch', 'Employer Match (%)', 'number', '', '6', false)}
                ${Components.formInput('vestingPeriod', 'Vesting Period (years)', 'number', '', '3', false)}
            </form>
        `;

        const footer = `
            <button type="button" class="btn btn-secondary" onclick="Components.closeModal()">Cancel</button>
            <button type="submit" form="addPlanForm" class="btn btn-success">Add Plan</button>
        `;

        Components.showModal('Add New Retirement Plan', content, footer);
    },

    // Handle add plan form
    handleAddPlan(e) {
        e.preventDefault();
        const form = e.target;

        DB.addPlan({
            name: form.name.value.trim(),
            type: form.type.value,
            description: form.description.value.trim(),
            contributionLimit: form.contributionLimit.value,
            catchUpContribution: form.catchUpContribution.value || 0,
            employerMatch: form.employerMatch.value || 0,
            vestingPeriod: form.vestingPeriod.value || 0
        });

        Components.closeModal();
        Components.showToast('Retirement plan added successfully!');
        App.refresh();
    },

    // View user details
    viewUserDetails(userId) {
        const user = DB.getUserById(userId);
        if (!user) return;

        const enrolledPlans = DB.getUserPlans(userId);

        const content = `
            <div style="text-align: center; margin-bottom: var(--spacing-xl);">
                <div class="user-avatar" style="width: 72px; height: 72px; font-size: 1.5rem; margin: 0 auto var(--spacing-md);">
                    ${user.name.split(' ').map(n => n[0]).join('')}
                </div>
                <h3 style="color: var(--neutral-100);">${user.name}</h3>
                <p style="color: var(--neutral-400);">${user.email}</p>
            </div>
            
            <h4 style="color: var(--neutral-200); margin-bottom: var(--spacing-md);">Enrolled Plans (${enrolledPlans.length})</h4>
            ${enrolledPlans.length > 0 ? `
                <div class="enrolled-list">
                    ${enrolledPlans.map(plan => `
                        <div class="enrolled-item">
                            <span class="enrolled-item-name">${plan.name}</span>
                            <span class="enrolled-item-limit">$${plan.contributionLimit.toLocaleString()}</span>
                        </div>
                    `).join('')}
                </div>
            ` : '<p style="color: var(--neutral-500); text-align: center;">No plans enrolled</p>'}
        `;

        Components.showModal('User Details', content,
            '<button class="btn btn-secondary" onclick="Components.closeModal()">Close</button>'
        );
    },

    // Confirm delete user
    confirmDeleteUser(userId) {
        const user = DB.getUserById(userId);
        if (!user) return;

        const content = `
            <p style="color: var(--neutral-300);">
                Are you sure you want to delete <strong>${user.name}</strong>? This action cannot be undone.
            </p>
        `;

        const footer = `
            <button class="btn btn-secondary" onclick="Components.closeModal()">Cancel</button>
            <button class="btn btn-danger" onclick="AdminDashboard.deleteUser('${userId}')">Delete User</button>
        `;

        Components.showModal('Confirm Delete', content, footer);
    },

    // Delete user
    deleteUser(userId) {
        DB.deleteUser(userId);
        Components.closeModal();
        Components.showToast('User deleted successfully');
        App.refresh();
    },

    // Toggle plan status
    togglePlanStatus(planId) {
        const plan = DB.getPlanById(planId);
        if (plan) {
            DB.updatePlan(planId, { active: !plan.active });
            Components.showToast(`Plan ${plan.active ? 'deactivated' : 'activated'}`);
            App.refresh();
        }
    },

    // Confirm delete plan
    confirmDeletePlan(planId) {
        const plan = DB.getPlanById(planId);
        if (!plan) return;

        const enrolledCount = DB.getUsers().filter(u => u.selectedPlans.includes(planId)).length;

        const content = `
            <p style="color: var(--neutral-300);">
                Are you sure you want to delete <strong>${plan.name}</strong>?
                ${enrolledCount > 0 ? `<br><br><strong style="color: var(--warning-500);">Warning:</strong> ${enrolledCount} user(s) are currently enrolled in this plan.` : ''}
            </p>
        `;

        const footer = `
            <button class="btn btn-secondary" onclick="Components.closeModal()">Cancel</button>
            <button class="btn btn-danger" onclick="AdminDashboard.deletePlan('${planId}')">Delete Plan</button>
        `;

        Components.showModal('Confirm Delete', content, footer);
    },

    // Delete plan
    deletePlan(planId) {
        // Remove plan from all users
        const users = DB.getUsers();
        users.forEach(user => {
            if (user.selectedPlans.includes(planId)) {
                DB.deselectPlan(user.id, planId);
            }
        });

        DB.deletePlan(planId);
        Components.closeModal();
        Components.showToast('Plan deleted successfully');
        App.refresh();
    }
};
