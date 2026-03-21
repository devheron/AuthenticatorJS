# Node.js Authentication System (Session-Based)

## Overview
This project implements a **custom authentication system in Node.js** without using authentication frameworks or libraries such as JWT.
The goal is to demonstrate how authentication works internally by building the core mechanisms manually.
-  Authentication is the pillar of any application: hashes, sessions, tokens... No shortcuts.

### ⚠️ **PROJECT IMPORTANT RULES** ⚠️
- ⏱️ Total 4 hours of development;
- 🚫 No AI (code in the race!);
- 🔐 Focus on safety and functionality;
- 🛠️ Any development stack;
- 📚 No pre-built authentication libraries;
#### Without using a library, an authentication method built from scratch and a connection to mysql2

<img width="1491" height="771" alt="image" src="https://github.com/user-attachments/assets/71657c42-afd7-4496-8912-6463b94ed6de" />


The system uses:

* Node.js
* Express (HTTP server)
* MySQL2 (persistent storage)
* In-memory session management
* Password hashing using bcrypt
* Token-based session authentication

Instead of using JWT or ready-made authentication frameworks, this project implements a **manual session-based authentication layer**, where tokens are generated and stored in memory.

This allows a clear understanding of how authentication, sessions, and protected routes work internally.

---

## Architecture

The project follows a modular backend architecture:

```
AUTHENTICAO_NODEJS/
doc/
   └── Infogram-SistemaAuthenticação.png
screensfront/
   └── index.html
src/
   │
   ├── controller/
   │      AuthController.js
   │
   ├── db/
   │   └── database.js
   │   └── session.js
   │
   ├── middleware/
   │   └── authmiddleware.js
   │
   ├── models/
   │   └── User.js
   │
   ├── routes/
   │   └── router.js
   │
   └── utils/
       ├── auth.js
       └── http.js
.env
.gitignore
package.json
package-log.json
server.js
```
Each module has a clear responsibility.

(.env) - create and insert your database credentials

---

## Core Components

### server.js

The main entry point of the application.

**Responsibilities:**

* Initialize the Express server
* Configure middleware
* Serve static frontend files
* Route incoming HTTP requests to the custom router
* Initialize the database

Example responsibilities:

```
- Start HTTP server
- Initialize database
- Forward requests to router
```

---

### routes/router.js

The router handles **all API request routing manually**.

Instead of using Express routing methods directly (`app.post`, `app.get`), requests are inspected using:

* URL path
* HTTP method

Example flow:

```
Incoming Request
      │
      ▼
router.js
      │
      ├── /api/register
      ├── /api/login
      ├── /api/logout
      ├── /api/me
      └── /api/users
```

Each route forwards the request to the corresponding controller.

---

### controller/AuthController.js

Contains the **business logic for authentication**.

Main responsibilities:

* Register new users
* Login existing users
* Validate passwords
* Create user sessions
* Return authentication tokens

Example operations:

```
registerUser()
loginUser()
logoutUser()
getCurrentUser()
```

The controller **does not send HTTP responses directly**.
Instead, it returns data that the router sends to the client.

---

### db/database.js

Handles the database connection and initialization.

Features:

* Connects to MySQL
* Automatically creates the database if it does not exist
* Automatically creates required tables

Example table created:

```
users
 ├── id
 ├── email
 ├── passwordHash
 └── createdAt
```

This ensures the application can start without manual database setup.

---

### db/session.js

Implements the **session management system**.

Sessions are stored in memory using a JavaScript `Map`.

Structure:

```
Map<Token, SessionData>
```

Example:

```
{
  token: {
      userId: 1,
      expiresAt: timestamp
  }
}
```

Features:

* Session creation
* Session validation
* Session deletion
* Automatic cleanup of expired sessions

Sessions expire after **15 minutes**.

A background cleanup runs every **5 minutes**.

---

### models/User.js

Defines the user data structure used by the application.

The model provides a consistent format when returning user data.

---

### utils/http.js

Utility functions used for HTTP handling.

Functions include:

* JSON response formatting
* Token extraction from headers
* CORS headers
* Request body parsing (when not using Express body parsing)

---

## Authentication Flow

### 1. User Registration

Endpoint:

```
POST /api/register
```

Request body:

```
{
  "email": "user@email.com",
  "password": "password123"
}
```

Process:

1. Validate email format
2. Validate password length
3. Check if email already exists
4. Hash the password using bcrypt
5. Store user in database

Response:

```
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "email": "user@email.com"
  }
}
```

---

### 2. User Login

Endpoint:

```
POST /api/login
```

Request body:

```
{
  "email": "user@email.com",
  "password": "password123"
}
```

Process:

1. Retrieve user from database
2. Compare password with stored hash
3. Create a session token
4. Store session in memory
5. Return authentication token

Response:

```
{
  "token": "generated_session_token"
}
```

---

### 3. Access Protected Routes

Protected routes require a token.

Header:

```
Authorization: Bearer <token>
```

Example request:

```
GET /api/me
```

Response:

```
{
  "id": 1,
  "email": "user@email.com",
  "createdAt": "2026-03-20"
}
```

---

### 4. Logout

Endpoint:

```
POST /api/logout
```

Header:

```
Authorization: Bearer <token>
```

Process:

1. Extract token
2. Remove session from session store

Response:

```
{
  "message": "Logout successful"
}
```

---

## Protected Routes

Available protected endpoints:

```
GET /api/me
GET /api/users
```

These routes require a valid session token.

If no token is provided:

```
{
  "error": "No token provided"
}
```

If the session is invalid:

```
{
  "error": "Invalid session"
}
```

---

## Session System

Sessions are stored using an in-memory Map.

Example structure:

```
token → {
   userId: number
   expiresAt: timestamp
}
```

Advantages:

* Simple implementation
* Fast lookup
* Easy to understand

Limitations:

* Sessions are lost if the server restarts
* Not suitable for distributed systems without shared storage

Production systems typically use:

* Redis
* Database-backed sessions

---

## Frontend Test Interface

A simple frontend is provided in:

```
/screensfront/index.html
```

The interface allows testing all authentication features:

* Register
* Login
* Access protected routes
* Logout

The frontend stores tokens using `localStorage`.

---

## Running the Project

Install dependencies:

```
npm install
```

Start the server:

```
npm run dev
```

Server will start at:

```
http://localhost:3005
```

Open in browser:

```
http://localhost:3005
```

---

## Testing the API

The API can also be tested using:

* Postman
* Curl
* Insomnia

Example request:

```
POST http://localhost:3005/api/register
```
```
POST http://localhost:3005/api/login
```
```
GET http://localhost:3005/get/me
```
```
GET http://localhost:3005/get/users
```

---

## Security Features Implemented

The project includes several security measures:

* Password hashing using bcrypt
* Email format validation
* Minimum password length validation
* Session expiration
* Token-based protected routes
* Duplicate user prevention

---

## Purpose of the Project

This project demonstrates how authentication systems work internally without relying on external authentication frameworks.

It focuses on learning:

* Session-based authentication
* Password hashing
* Token management
* API security patterns
* Backend architecture in Node.js

---

## My Dedications
- **Codecon**


I came across Codecon’s video “AUTHENTICATION SYSTEM FROM SCRATCH – 1 Senior vs. 3 Juniors – Codecon” and was inspired to develop my own version of this idea, and to see how quickly I could finish it without using any libraries or artificial intelligence.

### Youtube Video -> https://www.youtube.com/watch?v=mJaPVDMzH2U

---

**copyright reservedgithub.com/devheron**
