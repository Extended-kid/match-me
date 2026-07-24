# Match Me Project Status

## Current status

Match Me is an interest-based matching application where users create profiles, add interests, discover recommendations, send connection requests and chat with accepted connections.

Users fill in two interest lists:

- **own interests** — interests the user has
- **wanted interests** — interests the user wants to see in another person

Recommendations compare the current user's wanted interests with other users' own interests.

The main application flow is implemented:

1. register or log in
2. complete profile and location
3. add own interests
4. add partner preferences
5. receive recommendations
6. send and manage connection requests
7. open profiles
8. start chats with connected users
9. exchange realtime messages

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

## Implemented features

### Authentication

Implemented:

- user registration
- user login
- logout
- authentication check
- JWT generation
- JWT stored in an httpOnly cookie
- 30-day authentication cookie
- protected routes with authentication middleware
- email normalization during registration
- password hashing with bcrypt
- basic email and password validation

### Profiles

Implemented:

- profile database table
- current-user profile endpoint
- public-user endpoints
- profile completion flow
- profile editing
- dashboard shown after profile completion
- display name
- age
- city
- gender
- profile picture URL
- about-me field
- preferred genders
- reusable `ProfileCard`
- reusable `ProfileAvatar`
- public-user profile modal
- relationship actions in the profile modal
- profile opening from recommendations
- profile opening from dashboard cards
- profile opening from sent requests
- profile opening from incoming requests
- profile opening from connected users
- profile opening from chat previews
- profile opening from chat messages
- clickable user avatars that open the corresponding profile

The public profile is split into several API responses:

- basic user information
- profile text
- bio information
- interests
- complete card data

### User location

Implemented:

- `user_locations` database table
- location name
- latitude
- longitude
- loading current-user location
- creating or updating current-user location
- latitude validation
- longitude validation
- manual coordinate input
- browser Geolocation API support
- automatic insertion of detected coordinates into profile form fields
- generated locations for seed users

Coordinate validation:

- latitude must be between `-90` and `90`
- longitude must be between `-180` and `180`

The browser requests location permission before returning coordinates.

### Interests

Implemented:

- interests catalog
- default interest data
- user interests table
- two interest types:
    - `own`
    - `wanted`
- interest categories
- reusable frontend interest section
- expandable category cards
- importance rating from 1 to 5
- add interest
- update interest importance
- delete interest
- separate own-interest and wanted-interest views
- unique interest selection by user, interest and type

Interest type values:

```txt
own
wanted
```

Importance values:

```txt
1–5
```

### Recommendations

Implemented:

- recommendation endpoint
- recommendation algorithm based on shared interests
- current user's `wanted` interests compared with another user's `own` interests
- importance values included in recommendation score
- incomplete profiles excluded
- current user excluded
- dismissed users excluded
- connected users excluded
- gender preferences considered
- minimum score condition
- recommendations sorted by score
- distance filtering
- recommendation result limit
- distance calculation from latitude and longitude
- recommendation cards
- matched interests
- profile data in recommendation cards
- relationship status in card response
- connection request ID in card response
- dismiss recommendation action
- dismissed-user history
- profile access validation

Default recommendation query values:

```txt
distance=50
limit=20
```

Recommendation distance is calculated using the users' saved latitude and longitude.

Possible improvements:

- improve the score formula
- expose score and distance to the frontend
- highlight matched interests more clearly
- improve recommendation empty states
- improve recommendation card styling
- add more recommendation filters
- add configurable distance and limit controls to the frontend

### Connections

Implemented:

- send connection request
- incoming connection request list
- sent connection request list
- accept connection request
- decline connection request
- cancel or delete connection request
- remove accepted connection
- accepted connections list
- relationship status detection
- request ID lookup
- prevention of connecting to yourself
- prevention of duplicate accepted connections
- connection request realtime update event
- relationship actions in profile modal
- only connected users can create chats
- profile opening from connection-related components

Relationship states include:

```txt
own
none
recommended
request_sent
request_received
connected
```

Possible improvements:

- improve action success and error feedback
- improve request-list styling
- add confirmation before removing a connection
- review declined-request cleanup behaviour
- improve loading states

### Chats and messages

Implemented:

- chats table
- messages table
- chat read-status table
- get current user's chats
- get a specific chat
- create a chat with a connected user
- return an existing chat when the pair already has one
- prevent unrelated users from creating chats
- prevent unrelated users from reading chats
- get chat participants
- get messages with pagination
- send a message
- validate empty messages
- realtime message delivery with Socket.IO
- chat-specific Socket.IO rooms
- user-specific Socket.IO rooms
- chat preview updates
- unread-message updates
- unread-message count
- mark chat messages as read
- last-read message tracking
- typing indicators
- online and offline presence
- presence subscriptions
- frontend chat list
- active chat preview
- last-message preview
- open-chat view
- chat input component
- automatic first-chat selection
- automatic next-chat selection after chat deletion
- duplicate realtime-message prevention
- profile opening from active chat preview
- profile opening from message avatars
- message timestamp formatting

Message pagination supports:

```txt
limit
offset
```

The maximum backend message limit is:

```txt
50
```

Still needs work:

- preserve scroll position when older messages are prepended
- prevent repeated loading requests near the top
- improve message grouping
- hide repeated sender data in grouped messages
- improve chat empty states
- improve chat loading states
- improve chat error states
- improve mobile chat layout
- improve typing-indicator styling
- improve general chat styling

## Database tables

### `users`

Stores account data.

Main fields:

- `id`
- `email`
- `password_hash`
- `created_at`

### `profiles`

Stores public profile information.

Main fields:

- `id`
- `user_id`
- `display_name`
- `age`
- `city`
- `gender`
- `profile_picture_url`
- `about_me`
- `is_complete`
- `preferred_genders`

Each user can have one profile.

### `interests`

Stores the interest catalog.

Main fields:

- `id`
- `name`
- `category`

Interest names are unique.

### `user_interests`

Stores interests selected by users.

Main fields:

- `id`
- `user_id`
- `interest_id`
- `importance`
- `interest_type`
- `created_at`

Constraints:

```sql
CHECK (importance BETWEEN 1 AND 5)
```

```sql
CHECK (interest_type IN ('own', 'wanted'))
```

```sql
UNIQUE (user_id, interest_id, interest_type)
```

### `dismissed_pairs`

Stores user pairs that should not appear in recommendations.

Main fields:

- `id`
- `user_one_id`
- `user_two_id`
- `created_at`

The lower user ID is stored as `user_one_id`.

### `user_dismiss_actions`

Stores which recommended user was dismissed by another user.

Main fields:

- `id`
- `user_id`
- `dismissed_user_id`
- `created_at`

### `connection_requests`

Stores connection requests.

Main fields:

- `id`
- `sender_id`
- `receiver_id`
- `declined`
- `created_at`

A user cannot send a connection request to themselves.

### `connected_pairs`

Stores accepted connections.

Main fields:

- `id`
- `user_one_id`
- `user_two_id`
- `created_at`

The lower user ID is stored as `user_one_id`.

Only one accepted connection can exist for the same pair.

### `chats`

Stores conversations between connected users.

Main fields:

- `id`
- `user_one_id`
- `user_two_id`
- `created_at`

Only one chat can exist for the same pair.

### `messages`

Stores chat messages.

Main fields:

- `id`
- `chat_id`
- `sender_id`
- `text`
- `created_at`

### `chat_read_status`

Stores the last message read by each chat participant.

Main fields:

- `chat_id`
- `user_id`
- `last_read_message_id`

Primary key:

```sql
PRIMARY KEY (chat_id, user_id)
```

### `user_locations`

Stores user location data.

Main fields:

- `user_id`
- `name`
- `latitude`
- `longitude`

Each user can have one saved location.

## API endpoints

The routes below assume the routers are mounted with the prefixes shown.

### Authentication

```txt
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/logout
```

### Current-user profile

```txt
GET /api/profile
PUT /api/profile
```

### Current-user information

```txt
GET /api/me
GET /api/me/profile
GET /api/me/bio
```

### Public users

```txt
GET /api/users/:userId
GET /api/users/:userId/profile
GET /api/users/:userId/bio
GET /api/users/:userId/interests
GET /api/users/:userId/card
```

The card endpoint returns:

- profile
- interests
- matching interests
- relationship status
- connection request ID when relevant

### Current-user location

```txt
GET /api/locations
PUT /api/locations
```

### Interest catalog

```txt
GET  /api/interests
POST /api/interests
```

### Current-user interests

```txt
GET    /api/me/interests
POST   /api/me/interests
DELETE /api/me/interests/:interestId?type=own
DELETE /api/me/interests/:interestId?type=wanted
```

The GET endpoint returns both `own` and `wanted` interests. The frontend can separate them using `interest_type`.

### Recommendations

```txt
GET  /api/recommendations
GET  /api/recommendations?distance=50&limit=20
POST /api/recommendations/:userId/dismiss
GET  /api/recommendations/dismissed
```

The recommendations endpoint currently returns recommended user IDs.

### Connections

```txt
GET    /api/connections
GET    /api/connections/sent
GET    /api/connections/incoming
POST   /api/connections/request/:targetId
POST   /api/connections/accept/:userId
PATCH  /api/connections/request/:requestId
DELETE /api/connections/request/:requestId
DELETE /api/connections/:userId
```

### Chats

```txt
GET   /api/chats
GET   /api/chats/chat/:chatId
POST  /api/chats/:userId
GET   /api/chats/:chatId/messages
POST  /api/chats/:chatId/messages
PATCH /api/chats/:chatId/read
GET   /api/chats/:chatId/users
```

## Socket.IO events

### User room

```txt
join_user
```

### Chat rooms

```txt
join_chat
leave_chat
```

### Messages

```txt
new_message
chat_preview_updated
unread_messages_update
```

### Typing

```txt
typing_start
typing_stop
```

### Presence

```txt
subscribe_presence
unsubscribe_presence
presence_update
```

### Connection updates

```txt
connection_requests_updated
```

### Chat updates

```txt
chat_deleted
```

## Recommendation algorithm

The recommendation algorithm performs these main steps:

1. loads users whose `own` interests match the current user's `wanted` interests
2. excludes the current user
3. excludes incomplete profiles
4. excludes dismissed pairs
5. excludes accepted connections
6. applies preferred-gender filtering
7. calculates a score from both users' interest importance values
8. keeps candidates above the minimum score
9. loads saved locations
10. calculates distance between users
11. filters candidates by maximum distance
12. limits the number of returned candidates

Current score expression:

```sql
SUM(me.importance + other.importance)
```

Current minimum score condition:

```sql
HAVING SUM(me.importance + other.importance) > 5
```

## Profile access

A user can view another user's profile when at least one of these conditions is true:

- the target is the current user
- the target is recommended
- the users are connected
- there is an incoming connection request
- there is an outgoing connection request

Development mode currently contains temporary access behaviour for some public profile endpoints.

## Frontend structure

Main frontend areas:

- authentication modal
- login form
- registration form
- profile form
- profile page
- dashboard
- interests page
- partner-preferences page
- recommendations page
- recommendation cards
- incoming request list
- incoming request preview
- sent request list
- sent request preview
- connected users
- chats page
- chats list
- chat preview card
- open-chat view
- messages list
- chat message
- chat input
- public-user profile modal
- reusable `ProfileCard`
- reusable `ProfileAvatar`

Important shared types include:

- `Profile`
- `ProfileResponse`
- `ProfileFormData`
- `UserLocation`
- `UserInterest`
- `ConnectionRequest`
- `RelationshipStatus`
- `Message`
- `MessageData`
- `Chat`
- `ChatData`
- `ChatUserData`

Important helpers include:

- `mapProfileResponseToProfile`
- `timeToHHMMOptionalDDMM`

## User-profile modal flow

Profile modals are controlled by a selected user ID stored in a common parent component.

Example state:

```tsx
const [profileUserId, setProfileUserId] = useState<number | null>(null);
```

A child component that already knows the user ID can pass a ready callback:

```tsx
onSelectUser={() => onSelectUser(userId)}
```

The child preview then receives:

```ts
onSelectUser: () => void;
```

This allows one shared modal to be opened from:

- recommendations
- dashboard cards
- connection requests
- connected users
- chat previews
- chat messages

## Chat-preview behaviour

Chat previews use different behaviour based on whether the chat is active.

When the preview is not active:

```txt
click → open chat
```

When the preview is already active:

```txt
click → open the other user's profile
```

## Seed data

The project includes:

```txt
backend/sql/seed.js
```

The script:

- deletes previously generated users with `@example.com` addresses
- creates 100 generated users
- hashes generated-user passwords
- creates profiles
- creates locations
- adds three to five own interests per user
- generates approximate coordinates near Estonian cities
- wraps database operations in a transaction

All generated users use this password:

```txt
password1234
```

Generated email addresses end with:

```txt
@example.com
```

Example generated email:

```txt
karl.tamm0@example.com
```

Before running the seed script:

- create the PostgreSQL database
- execute the SQL schema
- create the backend `.env`
- verify database credentials
- verify that default interests exist

Run the seed script from the backend folder:

```bash
node sql/seed.js
```

Each execution removes old generated users before inserting a new set.

Do not run the seed script against important production data.

## Environment variables

Create a `.env` file in the `backend` folder:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=match_me
DB_USER=postgres
DB_PASSWORD=your_postgres_password

JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

Do not commit `.env`.

The correct frontend URL variable is:

```env
CLIENT_URL
```

Not:

```env
CLIENT.URL
```

## Notes

`README.md` contains:

- project overview
- installation instructions
- environment variables
- database setup
- application startup
- seed instructions

`PROJECT_STATUS.md` contains:

- detailed implementation status
- database structure
- API endpoints
- Socket.IO events
- recommendation logic
- known technical notes
- future tasks
