// ========================================
// Main Application Router & Controller
// ========================================

const App = {
    currentRoute: 'login',

    // Initialize the application
    init() {
        // Initialize database
        DB.init();

        // Check if user is logged in and route accordingly
        if (Auth.isLoggedIn()) {
            if (Auth.isAdmin()) {
                this.navigate('admin');
            } else {
                this.navigate('dashboard');
            }
        } else {
            this.navigate('login');
        }
    },

    // Navigate to a route
    navigate(route) {
        this.currentRoute = route;
        this.render();
    },

    // Refresh current page
    refresh() {
        this.render();
    },

    // Logout and redirect to login
    logout() {
        Auth.logout();
        this.navigate('login');
        Components.showToast('Logged out successfully');
    },

    // Render the current route
    render() {
        const app = document.getElementById('app');
        let content = '';

        switch (this.currentRoute) {
            case 'login':
                content = this.renderLogin();
                break;
            case 'admin':
                content = AdminDashboard.renderDashboard();
                break;
            case 'admin-users':
                content = AdminDashboard.renderUsersPage();
                break;
            case 'admin-plans':
                content = AdminDashboard.renderPlansPage();
                break;
            case 'dashboard':
                content = UserDashboard.renderDashboard();
                break;
            case 'browse-plans':
                content = UserDashboard.renderBrowsePlans();
                break;
            case 'my-plans':
                content = UserDashboard.renderMyPlans();
                break;
            default:
                content = this.renderLogin();
        }

        app.innerHTML = content;
    },

    // Render login page
    renderLogin() {
        return `
            <div class="login-page">
                <div class="login-container">
                    <div class="login-card">
                        <div class="login-header">
                            <div class="login-logo">💼</div>
                            <h1 class="login-title">RetireWell</h1>
                            <p class="login-subtitle">US Retirement Planning Portal</p>
                        </div>
                        
                        <form id="loginForm" onsubmit="App.handleLogin(event)">
                            <div class="form-group">
                                <label class="form-label" for="email">Email Address</label>
                                <input 
                                    type="email" 
                                    id="email" 
                                    name="email" 
                                    class="form-input" 
                                    placeholder="Enter your email"
                                    required
                                    autocomplete="email"
                                >
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label" for="password">Password</label>
                                <input 
                                    type="password" 
                                    id="password" 
                                    name="password" 
                                    class="form-input" 
                                    placeholder="Enter your password"
                                    required
                                    autocomplete="current-password"
                                >
                            </div>
                            
                            <button type="submit" class="btn btn-primary btn-lg btn-full">
                                Sign In
                            </button>
                        </form>
                        
                        <div class="login-footer">
                            <p>Demo Credentials:</p>
                            <p style="margin-top: 8px;">
                                <strong>Admin:</strong> admin@retirement.com / admin123<br>
                                <strong>User:</strong> john@company.com / user123
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // Handle login form submission
    handleLogin(e) {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        const result = Auth.login(email, password);

        if (result.success) {
            Components.showToast(`Welcome back, ${result.user.name}!`);

            if (result.user.role === 'admin') {
                this.navigate('admin');
            } else {
                this.navigate('dashboard');
            }
        } else {
            Components.showToast(result.error, 'error');
        }
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
