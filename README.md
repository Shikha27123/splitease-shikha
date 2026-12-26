# SplitEasy

SplitEasy is a React + Vite expense-splitting app with an Express, MongoDB, and JWT backend. Users can create groups, invite people, accept or decline invitations, add their own expenses, and view shared balances.

## Project structure

```text
SplitEasy/
├── spliteasy_frontend/   # React + Vite client
└── server/               # Express + MongoDB API
```

The frontend uses components, API helpers, and utilities. The backend uses routes, controllers, services, models, validation, middleware, and tests.

## Run locally

Start the backend:

```bash
cd server
npm install
cp .env.example .env
# Add your MongoDB Atlas URL and JWT secret to .env
npm run dev
```

The API runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

Start the frontend in another terminal:

```bash
cd spliteasy_frontend
npm install
cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173` and uses `VITE_API_URL` to locate the API.

## Test and build

```bash
cd server
npm test

cd ../spliteasy_frontend
npm test
npm run build
npm run lint
```

## API routes

```text
GET    /api/health
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
GET    /api/groups
POST   /api/groups
DELETE /api/groups/:id
POST   /api/groups/:id/people
PATCH  /api/groups/:id/membership
GET    /api/groups/:id/expenses
GET    /api/groups/:id/settlements
POST   /api/groups/:id/expenses
PUT    /api/groups/:id/expenses/:expenseId
DELETE /api/groups/:id/expenses/:expenseId
GET    /api/people
POST   /api/people
DELETE /api/people/:id
GET    /api/expenses
GET    /api/expenses?groupId=...
POST   /api/expenses
PATCH  /api/expenses/:id
PUT    /api/expenses/:id
DELETE /api/expenses/:id
```

Group and expense routes require a JWT bearer token. An all-groups expense request returns only expenses from groups owned by, or accepted by, the logged-in user. A user cannot discover another user's group or expense through an unauthorized request. Each user can edit or delete only expenses they added.

## Deployment

The production setup uses Render for the API and Vercel for the React client.

### Backend on Render

1. Create a new Render Web Service from this repository.
2. Set the root directory to `server`.
3. Use `npm ci` as the build command and `npm start` as the start command.
4. Set the health check path to `/api/health`.
5. Add these environment variables in Render:

   - `NODE_ENV=production`
   - `PORT=10000`
   - `DB_URL=<MongoDB Atlas connection string>`
   - `JWT_SECRET=<long random secret>`
   - `CLIENT_URL=<deployed Vercel frontend URL>`

The root `render.yaml` contains the same service configuration and marks secrets as values that must be entered in Render.

### Frontend on Vercel

1. Import this repository as a separate Vercel project.
2. Set the root directory to `spliteasy_frontend`.
3. Keep the framework as Vite and the build command as `npm run build`.
4. Add `VITE_API_URL=<Render backend URL>/api` for Production and Preview environments.
5. Redeploy after saving the variable.

### Production verification

- Open `<Render backend URL>/api/health` and confirm a successful JSON response.
- Open the Vercel frontend and register a test account.
- Log in, create a group, invite another registered account, accept the invitation, and add an expense from both accounts.
- Open Settle Up and confirm the recommended payment is shown.
- Check Render logs for the registration, login, group, and expense requests.

Never commit `.env` files or database credentials. Use the provided `.env.example` files instead.

## Known limitations

- Settle Up recommends who should pay whom; it does not process real payments.
- Balances are calculated from the expenses currently saved in the selected group.
