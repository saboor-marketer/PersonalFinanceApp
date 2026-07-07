# Personal Finance App

A comprehensive personal finance application built with HTML, CSS, and vanilla JavaScript.

## Features

### Overview Page
- Total balance display with trend indicator
- Total income, expenses, and savings statistics
- Recent transactions list (5 most recent)
- Budget overview with progress bars
- Pots overview with savings progress
- Upcoming bills section

### Transactions Page
- Full transaction history with pagination (10 per page)
- Search transactions by name or category
- Filter by category
- Sort by date, amount, or name
- Edit and delete transactions
- Visual category badges with color coding

### Budgets Page
- Create, read, update, delete (CRUD) budgets
- Set spending limits per category
- Visual progress bars showing budget usage
- View latest 3 transactions for each budget category
- Color-coded themes for each budget

### Pots Page
- Create, read, update, delete (CRUD) savings pots
- Set savings targets
- Track progress towards each pot
- Add money to pots
- Withdraw money from pots
- Visual progress indicators

### Recurring Bills Page
- View all recurring bills
- See payment status for current month
- Mark bills as paid/unpaid
- Search bills by name
- Sort by due date, amount, or name
- Visual status indicators

## Accessibility Features

- Full keyboard navigation support
- Keyboard shortcuts (1-5) for page navigation
- ARIA labels and roles
- Focus states for all interactive elements
- Screen reader friendly
- Skip to content link

## Responsive Design

- Mobile-first approach
- Adapts to all screen sizes
- Touch-friendly on mobile devices
- Optimized layouts for tablets and desktops

## Keyboard Shortcuts

- `1` - Navigate to Overview
- `2` - Navigate to Transactions
- `3` - Navigate to Budgets
- `4` - Navigate to Pots
- `5` - Navigate to Recurring Bills
- `Escape` - Close modals
- `Arrow keys` - Navigate between nav links

## Form Validation

All forms include validation for required fields with clear error messages:
- Transaction editing
- Budget creation/editing
- Pot creation/editing
- Money add/withdraw operations

## Getting Started

1. Open `index.html` in a web browser
2. The app will load with sample data from `data.json`
3. Navigate between pages using the sidebar
4. All data is stored in memory (resets on page refresh)

## File Structure

```
Personal Finance App/
├── index.html          # Main HTML structure
├── styles.css          # All styling and responsive design
├── app.js              # Application logic
├── data.json           # Sample financial data
└── README.md           # This file
```

## Technologies Used

- HTML5
- CSS3 (with CSS Grid and Flexbox)
- Vanilla JavaScript (ES6+)
- No external dependencies

## Data Structure

The app uses a JSON data file with the following structure:
- `transactions` - Array of transaction records
- `budgets` - Array of budget categories with limits
- `pots` - Array of savings pots with targets
- `recurringBills` - Array of recurring payment information

## Browser Compatibility

Works in all modern browsers that support:
- CSS Grid
- CSS Flexbox
- ES6 JavaScript
- Fetch API
