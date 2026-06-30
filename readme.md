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

## Project idea

Match Me is an interest-based matching app.

The main idea is that users fill in two different questionnaires:

1. **Your interests**

   The user's own interests and how important they are to the user.

   Example:

   * Board games — 4
   * Walking — 3
   * Programming — 5

   Based on this questionnaire, the user can be recommended to other users.

2. **Partner preferences**

   Interests the user wants to see in another person.

   Example:

   * Walking — 5
   * Cooking — 4
   * Gaming — 2

   Based on this questionnaire, other users will be recommended to the current user.

This allows two-sided matching:

* User A's partner preferences are compared with User B's own interests.
* User B's partner preferences can also be compared with User A's own interests.
* Later this can be used to calculate a match score.

## Current status

Implemented:

* Backend Express setup
* PostgreSQL connection
* User registration
* User login
* JWT authentication via httpOnly cookie
* `/api/auth/me`
* Logout
* Profile table and profile completion flow
* Required profile fields:

  * name
  * age
  * city
  * gender
* Dashboard shown after profile is complete
* Interests catalog table
* User interests table
* `interest_type` support for two questionnaire types:

  * `own`
  * `wanted`
* Interests API:

  * `GET /api/interests`
  * `POST /api/interests`
* Current user interests API:

  * `GET /api/me/interests`
  * `GET /api/me/interests?type=own`
  * `GET /api/me/interests?type=wanted`
  * `POST /api/me/interests`
  * `DELETE /api/me/interests/:interestId?type=own`
  * `DELETE /api/me/interests/:interestId?type=wanted`
* Basic React frontend structure:

  * Header
  * Auth modal
  * Login form
  * Register form
  * Profile form
  * Dashboard
  * Reusable `InterestSection` component
  * Interest categories
  * Expandable category cards
  * Interest rating modal
  * Star rating from 1 to 5
  * Saving interests with importance
  * Started delete-interest UI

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

Stores interests selected by each user.

Fields:

* id
* user_id
* interest_id
* importance
* interest_type
* created_at

`interest_type` can be:

* `own` — user's own interests
* `wanted` — interests the user wants to see in a partner

This is a many-to-many relation between users and interests, with extra fields:

* `importance`
* `interest_type`

Recommended unique constraint:

```sql
UNIQUE (user_id, interest_id, interest_type)
```

This allows the same interest to exist twice for one user:

* once as `own`
* once as `wanted`

Example:

| user_id | interest_id | importance | interest_type |
| ------: | ----------: | ---------: | ------------- |
|       1 |           3 |          4 | own           |
|       1 |           3 |          5 | wanted        |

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

Creates or updates current user profile.

Sets `is_complete = true` when required fields are filled.

Required profile fields:

* display_name
* age
* city
* gender

### Interests catalog

`GET /api/interests`

Returns all available interests.

`POST /api/interests`

Adds a new interest to the catalog.

### Current user interests

`GET /api/me/interests`

Returns all interests selected by the current authenticated user.

This may include both:

* `own`
* `wanted`

`GET /api/me/interests?type=own`

Returns only the current user's own interests.

`GET /api/me/interests?type=wanted`

Returns only the current user's partner preferences.

`POST /api/me/interests`

Adds or updates one selected interest for the current user.

Expected body:

```json
{
  "interestId": 1,
  "importance": 5,
  "interestType": "own"
}
```

or:

```json
{
  "interestId": 1,
  "importance": 5,
  "interestType": "wanted"
}
```

Backend should validate:

* `interestId` is required
* `importance` must be between 1 and 5
* `interestType` must be either `own` or `wanted`

The insert/update logic should use:

```sql
ON CONFLICT (user_id, interest_id, interest_type)
DO UPDATE SET importance = EXCLUDED.importance
```

`DELETE /api/me/interests/:interestId?type=own`

Deletes selected own interest from the current user.

`DELETE /api/me/interests/:interestId?type=wanted`

Deletes selected partner preference from the current user.

Delete should use both:

* `interest_id`
* `interest_type`

Otherwise deleting one interest could accidentally delete both `own` and `wanted`.

## Frontend structure

Current main frontend areas:

* Auth modal
* Login form
* Register form
* Profile form
* Dashboard
* Interests UI

The interests UI is being refactored into a reusable component:

```tsx
<InterestSection
    title="Your interests"
    description="Based on this questionnaire, you will be recommended to other users."
    interestType="own"
    submitText="Add Interest"
/>
```

and:

```tsx
<InterestSection
    title="Partner preferences"
    description="Based on this questionnaire, we will recommend other users to you."
    interestType="wanted"
    submitText="Add Preference"
/>
```

This allows the same component to be reused for both questionnaires without duplicating code.

Possible future UI options:

* show both sections on the same page
* use tabs to switch between sections
* use separate pages:

```txt
/profile/interests
/profile/preferences
```

This is mostly a frontend/UI decision and can be changed later.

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

## Code formatting

This project uses Prettier for shared code formatting.

Please use the project Prettier config before committing, so we do not get random formatting changes from different editor settings.


## Current next tasks

### Backend

* Finish and test `DELETE /api/me/interests/:interestId?type=own/wanted`
* Make sure `GET /api/me/interests?type=own/wanted` works correctly
* Make sure `POST /api/me/interests` saves `interestType`
* Make sure database has correct unique constraint:

```sql
UNIQUE (user_id, interest_id, interest_type)
```

* Remove unused imports and console logs
* Improve error messages where needed

### Frontend

* Finish reusable `InterestSection`
* Remove duplicated interest form code
* Add delete button to selected interests
* Show delete button only on hover
* Call delete endpoint with correct `interestType`
* Refresh selected interests after delete
* Improve selected-interest display
* Decide later whether to use:

  * tabs
  * separate pages
  * or both sections on one page

### Recommendations

Still needs to be implemented.

Basic idea:

* Compare current user's `wanted` interests with other users' `own` interests
* Calculate score based on matching interest IDs and importance
* Exclude current user
* Exclude incomplete profiles
* Return recommended users sorted by score

Possible endpoint:

```txt
GET /api/recommendations
```

### Connections

Still needs to be implemented.

Possible features:

* send connection request
* accept connection request
* reject connection request
* show pending requests
* show accepted connections

### Chat/messages

Still needs to be implemented.

Possible features:

* chat only between accepted connections
* conversations table
* messages table
* send message
* load message history
* show unread messages later

### Styling and cleanup

Still needs work:

* improve layout
* improve profile/dashboard UI
* improve interests UI
* clean CSS
* remove temporary logs
* add better loading/error states
* add README screenshots later

## Suggested task split

One person can continue:

* backend
* database
* recommendations
* connection logic

Another person can help with:

* frontend cleanup
* interest delete UI
* partner preferences UI
* tabs/pages
* chat UI
* styling
* testing
