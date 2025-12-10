// ========================================
// User Dashboard Module
// ========================================

const UserDashboard = {
    // Render user dashboard
    renderDashboard() {
        if (!Auth.requireAuth()) return;

        const user = Auth.getCurrentUser();
        const enrolledPlans = DB.getUserPlans(user.userId);
        const totalContribution = enrolledPlans.reduce((sum, p) => sum + p.contributionLimit, 0);

        return `
            <div class="dashboard">
                ${Components.renderSidebar('dashboard', false)}
                
                <main class="main-content">
                    <div class="page-header">
                        <h1 class="page-title">Welcome back, ${user.name.split(' ')[0]}! 👋</h1>
                        <p class="page-subtitle">Manage your retirement savings and plan enrollments</p>
                    </div>
                    
                    <div class="stats-grid stagger">
                        ${Components.renderStatCard(enrolledPlans.length, 'Enrolled Plans', '✅', 'success')}
                        ${Components.renderStatCard('$' + totalContribution.toLocaleString(), 'Max Annual Contribution', '💰', 'gold')}
                        ${Components.renderStatCard(DB.getActivePlans().length, 'Available Plans', '📋', 'primary')}
                    </div>
                    
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: var(--spacing-lg);">
                        ${this.renderEnrollmentSummary(enrolledPlans)}
                        ${this.renderQuickActions()}
                    </div>
                </main>
            </div>
        `;
    },

    // Render enrollment summary card
    renderEnrollmentSummary(enrolledPlans) {
        if (enrolledPlans.length === 0) {
            return `
                <div class="card">
                    <div class="card-header">
                        <div>
                            <h3 class="card-title">Your Enrolled Plans</h3>
                            <p class="card-subtitle">You haven't enrolled in any plans yet</p>
                        </div>
                    </div>
                    <div style="text-align: center; padding: var(--spacing-xl);">
                        <div style="font-size: 3rem; margin-bottom: var(--spacing-md);">📋</div>
                        <p style="color: var(--neutral-400); margin-bottom: var(--spacing-lg);">
                            Start securing your retirement by enrolling in a plan
                        </p>
                        <button class="btn btn-success" onclick="App.navigate('browse-plans')">
                            Browse Available Plans
                        </button>
                    </div>
                </div>
            `;
        }

        return `
            <div class="card summary-card">
                <div class="summary-header">
                    <div class="summary-icon">✅</div>
                    <div>
                        <h3 class="card-title">Your Enrolled Plans</h3>
                        <p class="card-subtitle">${enrolledPlans.length} active enrollment${enrolledPlans.length > 1 ? 's' : ''}</p>
                    </div>
                </div>
                
                <div class="enrolled-list">
                    ${enrolledPlans.map(plan => `
                        <div class="enrolled-item">
                            <div>
                                <div class="enrolled-item-name">${plan.name}</div>
                                <div style="font-size: 0.75rem; color: var(--neutral-500);">
                                    ${plan.employerMatch > 0 ? `${plan.employerMatch}% employer match` : 'No employer match'}
                                </div>
                            </div>
                            <span class="enrolled-item-limit">$${plan.contributionLimit.toLocaleString()}/yr</span>
                        </div>
                    `).join('')}
                </div>
                
                <div style="margin-top: var(--spacing-lg); padding-top: var(--spacing-lg); border-top: 1px solid var(--glass-border);">
                    <div class="flex-between">
                        <span style="color: var(--neutral-300);">Total Maximum Contribution</span>
                        <span style="font-size: 1.25rem; font-weight: 700; color: var(--accent-400);">
                            $${enrolledPlans.reduce((sum, p) => sum + p.contributionLimit, 0).toLocaleString()}/year
                        </span>
                    </div>
                </div>
            </div>
        `;
    },

    // Render quick actions card
    renderQuickActions() {
        return `
            <div class="card">
                <div class="card-header">
                    <div>
                        <h3 class="card-title">Quick Actions</h3>
                        <p class="card-subtitle">Manage your retirement</p>
                    </div>
                </div>
                <div style="display: flex; flex-direction: column; gap: var(--spacing-md);">
                    <button class="btn btn-primary btn-full" onclick="App.navigate('browse-plans')">
                        📋 Browse All Plans
                    </button>
                    <button class="btn btn-secondary btn-full" onclick="App.navigate('my-plans')">
                        ✅ View My Enrollments
                    </button>
                </div>
                
                <div style="margin-top: var(--spacing-xl); padding: var(--spacing-lg); background: rgba(59, 130, 246, 0.1); border-radius: var(--radius-lg);">
                    <h4 style="color: var(--primary-400); margin-bottom: var(--spacing-sm);">💡 Retirement Tip</h4>
                    <p style="font-size: 0.875rem; color: var(--neutral-300);">
                        Consider maximizing employer match first - it's essentially free money!
                        A 6% match means you get 6% extra on top of your contributions.
                    </p>
                </div>
            </div>
        `;
    },

    // Render browse plans page
    renderBrowsePlans() {
        if (!Auth.requireAuth()) return;

        const user = Auth.getCurrentUser();
        const plans = DB.getActivePlans();

        return `
            <div class="dashboard">
                ${Components.renderSidebar('plans', false)}
                
                <main class="main-content">
                    <div class="page-header">
                        <h1 class="page-title">Available Retirement Plans</h1>
                        <p class="page-subtitle">Explore and enroll in retirement savings options</p>
                    </div>
                    
                    ${plans.length > 0 ? `
                        <div class="plans-grid stagger">
                            ${plans.map(plan => {
            const isSelected = user.selectedPlans.includes(plan.id);
            return Components.renderPlanCard(plan, isSelected, true);
        }).join('')}
                        </div>
                    ` : Components.renderEmptyState(
            '📋',
            'No Plans Available',
            'There are no retirement plans available at this time. Please check back later.'
        )}
                </main>
            </div>
        `;
    },

    // Render my plans page
    renderMyPlans() {
        if (!Auth.requireAuth()) return;

        const user = Auth.getCurrentUser();
        const enrolledPlans = DB.getUserPlans(user.userId);

        return `
            <div class="dashboard">
                ${Components.renderSidebar('enrolled', false)}
                
                <main class="main-content">
                    <div class="page-header flex-between">
                        <div>
                            <h1 class="page-title">My Plan Enrollments</h1>
                            <p class="page-subtitle">Plans you're currently enrolled in</p>
                        </div>
                        <button class="btn btn-primary" onclick="App.navigate('browse-plans')">
                            ➕ Add More Plans
                        </button>
                    </div>
                    
                    ${enrolledPlans.length > 0 ? `
                        <div style="margin-bottom: var(--spacing-xl);">
                            <div class="card summary-card" style="max-width: 500px;">
                                <div class="flex-between">
                                    <div>
                                        <div style="font-size: 0.875rem; color: var(--neutral-400); text-transform: uppercase; letter-spacing: 0.05em;">
                                            Total Annual Contribution Limit
                                        </div>
                                        <div style="font-size: 2.5rem; font-weight: 800; color: var(--accent-400); margin-top: var(--spacing-xs);">
                                            $${enrolledPlans.reduce((sum, p) => sum + p.contributionLimit, 0).toLocaleString()}
                                        </div>
                                    </div>
                                    <div class="summary-icon">💰</div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="plans-grid stagger">
                            ${enrolledPlans.map(plan => Components.renderPlanCard(plan, true, true)).join('')}
                        </div>
                    ` : Components.renderEmptyState(
            '✅',
            'No Enrollments Yet',
            'You haven\'t enrolled in any retirement plans yet.',
            '<button class="btn btn-success" onclick="App.navigate(\'browse-plans\')">Browse Available Plans</button>'
        )}
                </main>
            </div>
        `;
    },

    // Select a plan
    selectPlan(planId) {
        const user = Auth.getCurrentUser();
        if (!user) return;

        const plan = DB.getPlanById(planId);
        if (!plan) return;

        if (DB.selectPlan(user.userId, planId)) {
            Components.showToast(`Successfully enrolled in ${plan.name}!`);
            App.refresh();
        }
    },

    // Deselect a plan
    deselectPlan(planId) {
        const user = Auth.getCurrentUser();
        if (!user) return;

        const plan = DB.getPlanById(planId);
        if (!plan) return;

        // Show confirmation
        const content = `
            <p style="color: var(--neutral-300);">
                Are you sure you want to remove your enrollment from <strong>${plan.name}</strong>?
            </p>
        `;

        const footer = `
            <button class="btn btn-secondary" onclick="Components.closeModal()">Cancel</button>
            <button class="btn btn-danger" onclick="UserDashboard.confirmDeselectPlan('${planId}')">Remove Enrollment</button>
        `;

        Components.showModal('Remove Enrollment', content, footer);
    },

    // Confirm deselect plan
    confirmDeselectPlan(planId) {
        const user = Auth.getCurrentUser();
        if (!user) return;

        const plan = DB.getPlanById(planId);

        if (DB.deselectPlan(user.userId, planId)) {
            Components.closeModal();
            Components.showToast(`Removed from ${plan?.name || 'plan'}`);
            App.refresh();
        }
    }
};
