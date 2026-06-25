# Match Me Project Status

## Tech stack

Frontend:

* React
* TypeScript
* Vite

Backend:

* Node.js
* Express
* PostgreSQL
* JWT auth with httpOnly cookies

## Current status

Implemented:

* Backend Express setup
* PostgreSQL connection
* User registration
* User login
* JWT authentication via cookie
* `/api/auth/me`
* Logout
* Profile table and profile completion flow
* Required profile fields: name, age, city, gender
* Dashboard shown after profile is complete
* Interests catalog table
* User interests table
* Interests API:

  * `GET /api/interests`
  * `POST /api/interests`
* User interests API:

  * `GET /api/me/interests`
  * `POST /api/me/interests`
  * `DELETE /api/me/interests/:interestId`
* Basic React frontend structure:

  * Header
  * Auth modal
  * Login form
  * Register form
  * Profile form
  * Dashboard
  * Interests form in progress

## Database tables

### users

Stores account/login data.

Fields:

* id
* email
* password_hash
* created_at

### profiles

Stores public/basic profile data.

Fields:

* id
* user_id
* display_name
* age
* city
* gender
* profile_picture_url
* about_me
* is_complete

### interests

Stores the catalog of available interests.

Fields:

* id
* name
* category

### user_interests

Stores the interests selected by each user.

Fields:

* id
* user_id
* interest_id
* importance

This is a many-to-many relation between users and interests, with an extra importance value.

## API endpoints

### Auth

`POST /api/auth/register`

Registers a new user and sets auth cookie.

`POST /api/auth/login`

Logs in existing user and sets auth cookie.

`GET /api/auth/me`

Returns current authenticated user.

`POST /api/auth/logout`

Clears auth cookie.

### Profile

`GET /api/profile`

Returns current user profile.

`PUT /api/profile`

Creates or updates current user profile. Sets `is_complete = true` when required fields are filled.

### Interests catalog

`GET /api/interests`

Returns all available interests.

`POST /api/interests`

Adds a new interest to the catalog.

### Current user interests

`GET /api/me/interests`

Returns interests selected by the current authenticated user.

`POST /api/me/interests`

Adds or updates one selected interest for the current user.

Expected body:

```json
{
  "interestId": 1,
  "importance": 5
}
```

`DELETE /api/me/interests/:interestId`

Deletes selected interest from the current user.

## How to run

### Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs on:

```txt
http://localhost:3000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

```txt
http://localhost:5173
```

## Environment variables

Backend needs `.env` file with database and JWT settings.

Example:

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

## Next tasks

Recommended next tasks:

* Finish `InterestsForm.tsx`

  * Load all available interests
  * Load current user interests
  * Add/update selected interest with importance
  * Delete selected interest
* Add recommendations endpoint

  * Find users with shared interests
  * Calculate score based on importance
  * Exclude current user
  * Exclude incomplete profiles
* Add connection requests
* Add accepted connections
* Add chat/messages
* Improve styling
* Add README screenshots later
