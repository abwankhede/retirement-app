# RetireWell - US Retirement Planning Application

A modern US retirement planning application with admin controls and user self-service capabilities.

## Features

### Admin Features
- Dashboard with statistics (users, plans, enrollments)
- Add new users with role assignment
- Create retirement plans (401k, IRA, Roth, SEP, 457b)
- View and manage all users
- Activate/deactivate plans

### User Features
- Personal dashboard with enrollment summary
- Browse all available retirement plans
- Enroll/unenroll from plans with one click
- View total contribution limits

## Quick Start

1. Open `index.html` in any modern web browser
2. Login with demo credentials:
   - **Admin**: admin@retirement.com / admin123
   - **User**: john@company.com / user123

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Data Storage**: localStorage
- **Design**: Custom CSS with Glassmorphism effects

## Default Retirement Plans

| Plan Type | Contribution Limit |
|-----------|-------------------|
| 401(k) | $23,000 |
| Roth 401(k) | $23,000 |
| Traditional IRA | $7,000 |
| Roth IRA | $7,000 |
| SEP IRA | $66,000 |
| 457(b) | $23,000 |

## Project Structure

```
retirement-app/
├── index.html          # Entry point
├── css/
│   └── styles.css      # Modern design system
└── js/
    ├── data.js         # localStorage database
    ├── auth.js         # Session management
    ├── components.js   # UI components
    ├── admin.js        # Admin dashboard
    ├── user.js         # User dashboard
    └── app.js          # Router & main app
```

## License

MIT
