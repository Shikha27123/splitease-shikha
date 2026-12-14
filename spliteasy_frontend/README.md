# SplitEasy Frontend

A clean React + Vite frontend for splitting shared expenses across multiple groups.

## Included

- API-backed login and registration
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

The React app uses the API server for authentication, groups, people, and expenses. MongoDB Atlas must be configured in `../server/.env` before database operations can work.

## Week 2 API server

The Express/MongoDB backend is in the sibling `../server/` folder.

```bash
cd ../server
npm install
cp .env.example .env
npm run dev
```

The API runs on `http://localhost:5000`. Check it with `GET /api/health`.

Available API routes:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/groups`
- `POST /api/groups`
- `POST /api/groups/:id/people`
- `GET /api/expenses?groupId=...`
- `POST /api/expenses`
- `PATCH /api/expenses/:id`
- `DELETE /api/expenses/:id`
- `GET /api/people`
- `POST /api/people`

Put your MongoDB Atlas connection string in `../server/.env` as `DB_URL`. Never commit `.env`.
