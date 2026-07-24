# Match Me

Match Me is an interest-based matching app. Users add their own interests and partner preferences, and the app recommends people based on matching interests.

## Tech stack

### Frontend

- React
- TypeScript
- Vite

### Backend

- Node.js
- Express
- PostgreSQL
- Socket.IO
- JWT authentication with httpOnly cookies

## Main features

Implemented:

- registration and login
- JWT authentication with httpOnly cookies
- profile completion flow
- own interests
- partner preferences
- recommendations based on wanted interests and other users' own interests
- dismissing recommendations
- connection requests
- accepting, declining and cancelling connection requests
- connected users
- chat and messages
- realtime chat messages with Socket.IO
- typing indicators
- online status
- unread message indicators
- recommendation cards with profile and interest data
- clickable user avatars that open the corresponding profile
- user location fields
- automatic coordinate detection using the browser Geolocation API

## How matching works

Each user has two interest lists:

- **own interests** — interests this user has
- **wanted interests** — interests this user wants to see in another person

Recommendations compare the current user's wanted interests with other users' own interests.

### Example

Current user wants:

- Board Games
- Cooking

Another user has:

- Board Games
- Pets

The users match by **Board Games**.

## Requirements

Before running the project, install:

- Node.js
- npm
- PostgreSQL

Make sure the PostgreSQL server is running.

## Project setup

Clone the repository and open the project folder.

```bash
git clone <repository-url>
cd match-me
```

## Database setup

### 1. Create the PostgreSQL database

Open `psql`, pgAdmin or another PostgreSQL client and create a database:

```sql
CREATE DATABASE match_me;
```

You can also create it from a terminal:

```bash
createdb -U postgres match_me
```

Replace `postgres` with your PostgreSQL username when necessary.

### 2. Create the backend environment file

Create a file named `.env` inside the `backend` folder:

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

Replace:

- `your_password` with your PostgreSQL password
- `your_secret` with a secure JWT secret
- `postgres` with your PostgreSQL username when necessary

Do not commit the `.env` file.

### 3. Create the database tables

The SQL schema creates the required tables and adds the default interest catalog.

From the project root, run:

```bash
psql -U postgres -d match_me -f backend/sql/setup.sql
```

Alternatively, from the `backend` folder:

```bash
psql -U postgres -d match_me -f sql/setup.sql
```

You may be asked to enter your PostgreSQL password.

If your PostgreSQL username is different, replace `postgres`:

```bash
psql -U your_username -d match_me -f sql/setup.sql
```

The schema creates these tables:

- `users`
- `profiles`
- `interests`
- `user_interests`
- `dismissed_pairs`
- `connected_pairs`
- `connection_requests`
- `chats`
- `messages`
- `user_dismiss_actions`
- `chat_read_status`
- `user_locations`

It also adds the default interests used by the application.

## Install dependencies

### Backend

```bash
cd backend
npm install
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
```

## Run the application

### Start the backend

From the `backend` folder:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:3000
```

### Start the frontend

From the `frontend` folder:

```bash
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

Open the frontend address in your browser.

## Add generated users

The application includes an optional seed script that creates 100 generated users.

Before running it, make sure:

- the PostgreSQL database exists
- the database schema has been executed
- the default interests exist
- the backend `.env` file contains the correct database credentials

From the `backend` folder, run:

```bash
node sql/seed.js
```

The script creates 100 generated users with:

- randomly generated Estonian names
- ages between 18 and 40
- genders
- Estonian cities
- approximate coordinates near their cities
- profiles
- three to five randomly selected own interests

The password for every generated user is:

```text
password1234
```

Generated email addresses end with:

```text
@example.com
```

Example:

```text
karl.tamm0@example.com
```

Each time the seed script runs, it first deletes previously generated users whose email addresses end with `@example.com`, and then creates a new set of 100 users.

Do not use the seed script with important production data.

## Location data

Users can enter their location name, latitude and longitude manually.

The browser Geolocation API can also automatically insert the current coordinates into the location form fields after the user grants location permission.

Generated users receive approximate coordinates near their selected Estonian city.

## Project structure

```text
match-me/
├── backend/
│   ├── config/
│   ├── routes/
│   ├── sql/
│   │   ├── setup.sql
│   │   └── seed.js
│   ├── utils/
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── utils/
│   │   └── types/
│   └── package.json
├── PROJECT_STATUS.md
└── README.md
```

## More project details

Detailed project status, database tables, API endpoints and development notes are available in:

```text
PROJECT_STATUS.md
```
