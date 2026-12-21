# SplitEasy

SplitEasy is a React + Vite expense-splitting app for shared groups. Users can create groups, invite people by email, accept or decline invitations, add their own expenses, and view shared group balances.

## Project structure

```text
SplitEasy/
├── spliteasy_frontend/   # React + Vite client
└── server/               # Express + MongoDB API
```

The frontend keeps visible UI in `src/components`, API communication in `src/api`, and calculation helpers in `src/utils`. The backend keeps routes, controllers, services, models, validation, middleware, and tests separated under `server/src`.

## Run locally

Start the API:

```bash
cd server
npm install
cp .env.example .env
# Add your MongoDB Atlas URL and JWT secret to .env
npm run dev
```

The API runs at `http://localhost:5000`. Check it at `http://localhost:5000/api/health`.

Start the frontend in another terminal:

```bash
cd spliteasy_frontend
npm install
cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173` and uses `VITE_API_URL` to find the API.

## Test and build

```bash
cd server
npm test

cd ../spliteasy_frontend
npm test
npm run build
npm run lint
```

## Main API routes

```text
GET    /api/health
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
GET    /api/groups
POST   /api/groups
POST   /api/groups/:id/people
PATCH  /api/groups/:id/membership
GET    /api/expenses?groupId=...
POST   /api/expenses
PATCH  /api/expenses/:id
DELETE /api/expenses/:id
```

All group and expense routes require a JWT bearer token. Only accepted group members can view or add group expenses, and each user can edit or delete only expenses they added.

## Vercel deployment

Deploy the frontend as a Vercel project with root directory `spliteasy_frontend`. Add this variable for Production and Preview:

```text
VITE_API_URL=https://your-backend.vercel.app/api
```

Deploy the backend as a separate Vercel project with root directory `server` and the Express preset. Add these backend variables:

```text
DB_URL=your MongoDB Atlas connection string
JWT_SECRET=a-long-random-secret
CLIENT_URL=https://your-frontend.vercel.app
```

Redeploy after changing environment variables because Vite embeds `VITE_API_URL` during the frontend build. Never commit `.env` files or database credentials.
