// ========================================
// Data Layer - Initial data and CRUD operations
// ========================================

const DB = {
    // Local storage keys
    USERS_KEY: 'retirement_app_users',
    PLANS_KEY: 'retirement_app_plans',

    // Initialize with default data
    init() {
        if (!localStorage.getItem(this.USERS_KEY)) {
            const defaultUsers = [
                {
                    id: 'admin-1',
                    email: 'admin@retirement.com',
                    password: 'admin123',
                    name: 'System Administrator',
                    role: 'admin',
                    selectedPlans: [],
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'user-1',
                    email: 'john@company.com',
                    password: 'user123',
                    name: 'John Smith',
                    role: 'user',
                    selectedPlans: ['plan-1', 'plan-3'],
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'user-2',
                    email: 'sarah@company.com',
                    password: 'user123',
                    name: 'Sarah Johnson',
                    role: 'user',
                    selectedPlans: ['plan-2'],
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem(this.USERS_KEY, JSON.stringify(defaultUsers));
        }

        if (!localStorage.getItem(this.PLANS_KEY)) {
            const defaultPlans = [
                {
                    id: 'plan-1',
                    name: 'Traditional 401(k)',
                    type: '401k',
                    description: 'Employer-sponsored retirement plan with pre-tax contributions. Contributions reduce your taxable income, and investments grow tax-deferred until withdrawal.',
                    contributionLimit: 23000,
                    catchUpContribution: 7500,
                    employerMatch: 6,
                    vestingPeriod: 3,
                    active: true,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'plan-2',
                    name: 'Roth 401(k)',
                    type: '401k-roth',
                    description: 'After-tax contributions with tax-free growth and withdrawals in retirement. Great for those expecting to be in a higher tax bracket later.',
                    contributionLimit: 23000,
                    catchUpContribution: 7500,
                    employerMatch: 6,
                    vestingPeriod: 3,
                    active: true,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'plan-3',
                    name: 'Traditional IRA',
                    type: 'ira',
                    description: 'Individual retirement account with potential tax-deductible contributions. Ideal for those without employer-sponsored plans.',
                    contributionLimit: 7000,
                    catchUpContribution: 1000,
                    employerMatch: 0,
                    vestingPeriod: 0,
                    active: true,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'plan-4',
                    name: 'Roth IRA',
                    type: 'ira-roth',
                    description: 'After-tax contributions with completely tax-free growth and withdrawals. Subject to income limits for contributions.',
                    contributionLimit: 7000,
                    catchUpContribution: 1000,
                    employerMatch: 0,
                    vestingPeriod: 0,
                    active: true,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'plan-5',
                    name: 'SEP IRA',
                    type: 'sep-ira',
                    description: 'Simplified Employee Pension for self-employed individuals and small business owners. Higher contribution limits than traditional IRAs.',
                    contributionLimit: 66000,
                    catchUpContribution: 0,
                    employerMatch: 0,
                    vestingPeriod: 0,
                    active: true,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'plan-6',
                    name: '457(b) Deferred Compensation',
                    type: '457b',
                    description: 'Retirement plan for state, local government, and some nonprofit employees. No early withdrawal penalty before age 59½.',
                    contributionLimit: 23000,
                    catchUpContribution: 7500,
                    employerMatch: 0,
                    vestingPeriod: 0,
                    active: true,
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem(this.PLANS_KEY, JSON.stringify(defaultPlans));
        }
    },

    // User CRUD operations
    getUsers() {
        return JSON.parse(localStorage.getItem(this.USERS_KEY) || '[]');
    },

    getUserById(id) {
        const users = this.getUsers();
        return users.find(u => u.id === id);
    },

    getUserByEmail(email) {
        const users = this.getUsers();
        return users.find(u => u.email.toLowerCase() === email.toLowerCase());
    },

    addUser(userData) {
        const users = this.getUsers();
        const newUser = {
            id: 'user-' + Date.now(),
            email: userData.email,
            password: userData.password,
            name: userData.name,
            role: userData.role || 'user',
            selectedPlans: [],
            createdAt: new Date().toISOString()
        };
        users.push(newUser);
        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
        return newUser;
    },

    updateUser(id, updates) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
            users[index] = { ...users[index], ...updates };
            localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
            return users[index];
        }
        return null;
    },

    deleteUser(id) {
        const users = this.getUsers();
        const filtered = users.filter(u => u.id !== id);
        localStorage.setItem(this.USERS_KEY, JSON.stringify(filtered));
    },

    // Plan CRUD operations
    getPlans() {
        return JSON.parse(localStorage.getItem(this.PLANS_KEY) || '[]');
    },

    getActivePlans() {
        return this.getPlans().filter(p => p.active);
    },

    getPlanById(id) {
        const plans = this.getPlans();
        return plans.find(p => p.id === id);
    },

    addPlan(planData) {
        const plans = this.getPlans();
        const newPlan = {
            id: 'plan-' + Date.now(),
            name: planData.name,
            type: planData.type,
            description: planData.description,
            contributionLimit: parseInt(planData.contributionLimit),
            catchUpContribution: parseInt(planData.catchUpContribution) || 0,
            employerMatch: parseInt(planData.employerMatch) || 0,
            vestingPeriod: parseInt(planData.vestingPeriod) || 0,
            active: true,
            createdAt: new Date().toISOString()
        };
        plans.push(newPlan);
        localStorage.setItem(this.PLANS_KEY, JSON.stringify(plans));
        return newPlan;
    },

    updatePlan(id, updates) {
        const plans = this.getPlans();
        const index = plans.findIndex(p => p.id === id);
        if (index !== -1) {
            plans[index] = { ...plans[index], ...updates };
            localStorage.setItem(this.PLANS_KEY, JSON.stringify(plans));
            return plans[index];
        }
        return null;
    },

    deletePlan(id) {
        const plans = this.getPlans();
        const filtered = plans.filter(p => p.id !== id);
        localStorage.setItem(this.PLANS_KEY, JSON.stringify(filtered));
    },

    // User plan selection
    selectPlan(userId, planId) {
        const user = this.getUserById(userId);
        if (user && !user.selectedPlans.includes(planId)) {
            user.selectedPlans.push(planId);
            this.updateUser(userId, { selectedPlans: user.selectedPlans });
            return true;
        }
        return false;
    },

    deselectPlan(userId, planId) {
        const user = this.getUserById(userId);
        if (user) {
            user.selectedPlans = user.selectedPlans.filter(id => id !== planId);
            this.updateUser(userId, { selectedPlans: user.selectedPlans });
            return true;
        }
        return false;
    },

    getUserPlans(userId) {
        const user = this.getUserById(userId);
        if (!user) return [];
        return user.selectedPlans.map(planId => this.getPlanById(planId)).filter(Boolean);
    },

    // Statistics
    getStats() {
        const users = this.getUsers();
        const plans = this.getPlans();
        const regularUsers = users.filter(u => u.role === 'user');
        const totalEnrollments = regularUsers.reduce((sum, u) => sum + u.selectedPlans.length, 0);

        return {
            totalUsers: regularUsers.length,
            totalPlans: plans.length,
            activePlans: plans.filter(p => p.active).length,
            totalEnrollments: totalEnrollments,
            avgPlansPerUser: regularUsers.length > 0
                ? (totalEnrollments / regularUsers.length).toFixed(1)
                : 0
        };
    }
};

// Initialize database
DB.init();
