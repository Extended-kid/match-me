# Match Me

Match Me is an interest-based matching app. Users fill in their own interests and partner preferences, and the app recommends people based on matching interests.

## Tech stack

Frontend:

- React
- TypeScript
- Vite

Backend:

- Node.js
- Express
- PostgreSQL
- JWT auth with httpOnly cookies

## Main features

Implemented:

- registration and login
- JWT auth with httpOnly cookies
- profile completion flow
- own interests
- partner preferences
- recommendations based on wanted interests vs other users' own interests
- connection flow basics
- chat/messages basics
- realtime chat messages with socket.io
- recommendation cards with profile and interests data

## How matching works

Each user has two interest lists:

- own interests — interests this user has
- wanted interests — interests this user wants to see in another person

Recommendations compare current user's wanted interests with other users' own interests.

Example:

Current user wants:

- Board games
- Cooking

Other user has:

- Board games
- Pets

The users match by Board games.

## How to run

Backend:

```bash
cd backend
npm install
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Backend runs on:

```txt
http://localhost:3000
```

Frontend runs on:

```txt
http://localhost:5173
```

## Environment variables

Create `.env` file in the backend folder:

```env
PORT=3000
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=match_me
JWT_SECRET=your_secret
CLIENT_URL=http://localhost:5173
```

Do not commit `.env`.

## Add generic users to app

To see recommendations for generic users, run this command from the backend folder:

```bash
node sql/seed.js
```

This will add 100 users with randomly generated names and interests to your app.

## More project details

Detailed project status, database tables, API endpoints and next tasks are in:

```txt
PROJECT_STATUS.md
```
