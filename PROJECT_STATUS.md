# Match Me Project Status

## Current status

Match Me is an interest-based matching app where users create profiles, add interests, discover recommendations, send connection requests, and chat with accepted connections.

Users fill in two interest lists:

- own interests — interests the user has
- wanted interests — interests the user wants to see in another person

Recommendations compare current user's wanted interests with other users' own interests.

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
- Socket.IO

## Implemented features

### Auth

Implemented:

- user registration
- user login
- logout
- auth check with `GET /api/auth/me`
- JWT stored in httpOnly cookie
- protected routes with auth middleware

### Profile

Implemented:

- profile table
- current user profile endpoint
- profile completion flow
- dashboard is shown only after profile is complete

Required profile fields:

- display name
- age
- city
- gender

### Interests

Implemented:

- interests catalog
- user interests table
- support for two interest types:
    - `own`
    - `wanted`
- reusable frontend `InterestSection`
- interest categories
- expandable category cards
- star rating from 1 to 5
- add/update interest
- delete selected interest
- selected interests refresh after delete

### Recommendations

Implemented:

- `GET /api/recommendations`
- recommendation algorithm
- current user's `wanted` interests are compared with other users' `own` interests
- incomplete profiles are excluded
- current user is excluded
- dismissed users are excluded
- users are sorted by score
- recommendation cards on frontend
- recommendation card loads profile and interests data from:
    - `GET /api/recommendations/:userId/card`
- frontend mapper converts backend profile response to frontend `Profile` type

Still needs work:

- improve score formula
- add empty state when no recommendations exist
- add connect/dismiss buttons to recommendation cards
- improve card styling
- maybe add more profile info to cards

### Connections

Implemented:

- connection requests
- accept request
- decline request
- cancel sent request
- remove connection
- relationship status detection
- relationship actions integrated into profile modal
- only connected users can create/access chat

Still needs work:

- connection request UI polish
- pending requests view
- accepted connections view
- reject/cancel request flow polish

### Chats and messages

Implemented:

- chats table
- messages table
- get current user's chats
- create/open chat with connected user
- get chat messages with pagination
- send message to chat
- Socket.IO realtime message updates
- frontend chat list
- frontend open chat view
- chat input component
- open chat from profile (Start Chat flow)

Still needs work:

- preserve scroll position when loading older messages
- unread messages
- better loading/error states
- message grouping polish
- better chat styling

## Database tables

### users

Stores account data.

Main fields:

- id
- email
- password_hash
- created_at

### profiles

Stores public profile data.

Main fields:

- id
- user_id
- display_name
- age
- city
- gender
- profile_picture_url
- about_me
- is_complete

### interests

Stores the interest catalog.

Main fields:

- id
- name
- category

### user_interests

Stores selected user interests.

Main fields:

- id
- user_id
- interest_id
- importance
- interest_type
- created_at

`interest_type` can be:

- `own`
- `wanted`

Recommended unique constraint:

```sql
UNIQUE (user_id, interest_id, interest_type)
```

### dismissed_pairs

Stores pairs that should not appear in recommendations.

### user_dismiss_actions

Stores which user dismissed which recommended user.

### connection_requests

Stores pending/accepted/rejected connection requests.

### connections

Stores accepted user connections.

### chats

Stores chat conversations between connected users.

### messages

Stores chat messages.

## API endpoints

### Auth

```txt
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/logout
```

### Profile

```txt
GET /api/profile
PUT /api/profile
```

### Interests catalog

```txt
GET  /api/interests
POST /api/interests
```

### Current user interests

```txt
GET    /api/me/interests
GET    /api/me/interests?type=own
GET    /api/me/interests?type=wanted
POST   /api/me/interests
DELETE /api/me/interests/:interestId?type=own
DELETE /api/me/interests/:interestId?type=wanted
```

### Public users/profile

```txt
GET /api/users/:userId
GET /api/users/:userId/profile
GET /api/users/:userId/interests
```

### Recommendations

```txt
GET  /api/recommendations
GET  /api/recommendations/:userId/card
POST /api/recommendations/:userId/dismiss
GET  /api/recommendations/dismissed
```

### Connections

```txt
GET    /api/connections
GET    /api/connections/sent
GET    /api/connections/incoming
POST   /api/connections/request/:targetId
POST   /api/connections/accept/:userId
PATCH  /api/connections/:requestId
DELETE /api/connections/:requestId
DELETE /api/connections/:userId
```

Adjust this section if your real routes use slightly different names.

### Chats

```txt
GET  /api/chats
POST /api/chats/:userId
GET  /api/chats/chat/:chatId
GET  /api/chats/:chatId/messages
POST /api/chats/:chatId/messages
```

## Frontend structure

Main frontend areas:

- auth modal
- login form
- register form
- profile form
- dashboard
- interests pages
- recommendations page
- recommendation cards
- connections UI
- chats page
- open chat view
- messages list
- chat input
- profile modal
- reusable ProfileCard

Important shared types:

- `Profile`
- `ProfileResponse`
- `UserInterest`
- `Message`
- `Chat`
- `RelationshipStatus`

Important helpers:

- `mapProfileResponseToProfile`

## Current next tasks

### Recommendations

- show better empty state
- maybe show matched interests only instead of all own interests

### Connections

- polish request/accept/reject flow
- show pending requests clearly
- prevent duplicate requests

### Chat

- improve message pagination UX
- preserve scroll position when loading older messages
- add unread messages later
- improve styling

### Cleanup

- remove temporary console logs
- remove old temporary profile lookup if no longer needed
- remove unused imports
- remove temporary compatibility code from ProfileCard
- run Prettier before commits
- clean CSS

## Notes

README.md is short project overview.

PROJECT_STATUS.md contains detailed current status, endpoints, database notes and next tasks.
