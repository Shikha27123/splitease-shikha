# SplitEasy Frontend

A clean React + Vite frontend for splitting shared expenses across multiple groups.

## Included

- Local browser login and registration demo
- Overview dashboard with spending summaries
- Top navigation panel for Overview, My Groups, All Expenses, Settle Up, Activity, and Profile
- Group creation with description, budget, and Travel, Groceries, or Other category
- Group member management using names and email addresses
- Group-specific expense entry, payer selection, transaction list, and deletion
- All expenses view across every group
- Responsive layout using the SplitEasy off-white, white, slate, indigo, green, and red palette

## Run locally

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

This is currently a frontend-only demo. User and group data is stored in `localStorage` until a backend is connected.
