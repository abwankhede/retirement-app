// ========================================
// Authentication Module
// ========================================

const Auth = {
    SESSION_KEY: 'retirement_app_session',

    login(email, password) {
        const user = DB.getUserByEmail(email);
        if (!user) {
            return { success: false, error: 'User not found' };
        }
        if (user.password !== password) {
            return { success: false, error: 'Invalid password' };
        }

        // Create session
        const session = {
            userId: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            loginTime: new Date().toISOString()
        };
        localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));

        return { success: true, user: session };
    },

    logout() {
        localStorage.removeItem(this.SESSION_KEY);
    },

    getCurrentUser() {
        const session = localStorage.getItem(this.SESSION_KEY);
        if (!session) return null;

        const parsed = JSON.parse(session);
        // Get fresh user data
        const user = DB.getUserById(parsed.userId);
        if (!user) {
            this.logout();
            return null;
        }

        return {
            ...parsed,
            selectedPlans: user.selectedPlans
        };
    },

    isLoggedIn() {
        return this.getCurrentUser() !== null;
    },

    isAdmin() {
        const user = this.getCurrentUser();
        return user && user.role === 'admin';
    },

    requireAuth() {
        if (!this.isLoggedIn()) {
            App.navigate('login');
            return false;
        }
        return true;
    },

    requireAdmin() {
        if (!this.requireAuth()) return false;
        if (!this.isAdmin()) {
            App.navigate('dashboard');
            return false;
        }
        return true;
    }
};
