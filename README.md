# TaskStack

A full-stack todo and authentication web application built with Node.js, Express, TypeScript, MySQL, and vanilla HTML/CSS/JavaScript.

Live URL: https://dmyooievjdspk.cloudfront.net
Swagger Docs: https://dmyooievjdspk.cloudfront.net/api-docs (or http://localhost:3000/api-docs when running locally)

## Overview

TaskStack handles user registration, login, and personal task management. Authentication uses short-lived JWT access tokens in the Authorization header along with an httpOnly refresh token cookie (`refresh_token`) for issuing new access tokens. Tasks are scoped per user, validated with Zod, and stored in MySQL.

## Tech Stack

- Backend: Node.js, Express 5, TypeScript (tsx)
- Database: MySQL 8 (`mysql2/promise`)
- Auth & Security: jsonwebtoken, bcryptjs / bcrypt, cookie-parser, cors
- Validation & Logging: Zod, Winston
- API Docs: Swagger UI (`swagger-ui-express`, `swagger-jsdoc`)
- Frontend: HTML, CSS, Vanilla JavaScript
- Infrastructure: Docker, Docker Compose, AWS EC2, AWS CloudFront

## Features

- User registration and login with bcrypt password hashing
- JWT access tokens and httpOnly cookie-based token refresh (`/auth/refresh`)
- Role-based access control for user and admin routes
- Todo CRUD operations scoped to the authenticated user
- Pagination, keyword search, filtering by category/status/date, and sorting
- Request validation using Zod schemas and centralized error handling
- Structured logging to `logs/combined.log` and `logs/error.log`
- Interactive OpenAPI 3.0 documentation at `/api-docs`

## API Endpoints

### Authentication (`/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| POST | `/auth/register` | Public | Register a new user (`username`, `email`, `password`). |
| POST | `/auth/login` | Public | Authenticate user, return `accessToken`, and set `refresh_token` cookie. |
| POST | `/auth/refresh` | Cookie | Issue a new access token using the `refresh_token` cookie. |
| GET | `/auth/admin` | Admin | Return the list of registered users (`id`, `email`, `role`). |

### Todos (`/todo`)

All `/todo` routes require `Authorization: Bearer <accessToken>`.

| Method | Endpoint | Description | Parameters |
| :--- | :--- | :--- | :--- |
| GET | `/todo` | Get paginated todos for the current user | Query: `page`, `limit`, `search`, `category`, `status`, `created_at`, `sortBy` (e.g. `status:DESC`) |
| POST | `/todo` | Create a new todo | Body: `{ task, category, status? }` |
| PUT | `/todo/:id` | Update an existing todo | Body: `{ task, category, status }` |
| DELETE | `/todo/:id` | Delete a todo by ID | Param: `id` |
| GET | `/todo/health` | Todos router health check | - |

### General

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| GET | `/health` | Public | Server health check (`{ "status": "ok" }`). |
| GET | `/user` | Authenticated | Verify token and return current server timestamp. |
| GET | `/api-docs` | Public | Swagger UI documentation. |

## Getting Started

### Using Docker Compose

Make sure Docker and Docker Compose are installed, then run:

```bash
git clone https://github.com/Akash0086/ToDo-App.git
cd ToDo-App
docker compose up --build
```

Services started:
- Backend API: `http://localhost:3000`
- Swagger UI: `http://localhost:3000/api-docs`
- MySQL: `localhost:3307` (mapped to container port `3306`)

### Local Development Setup

Prerequisites:
- Node.js (v18+ or v20+)
- MySQL Server running locally

1. Install backend dependencies:

```bash
cd backend
npm install
```

2. Create the environment file:

```bash
cp .env.example .env
```

Update `backend/.env` with your local MySQL credentials and JWT secrets.

3. Initialize the database:

Run the SQL script at `backend/db/init.sql` against your MySQL instance to create the `users` and `tasks` tables.

4. Start the backend server:

```bash
npm run dev
```

The API will listen on `http://localhost:3000`.

5. Open the frontend:

Open `frontend/index.html` in your browser or serve it with a static file server (such as VS Code Live Server on port 5500).

## Environment Variables

Configured in `backend/.env` (see `backend/.env.example`):

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Port for the Express server | `3000` |
| `NODE_ENV` | Runtime environment (`development` or `production`) | `development` |
| `DB_HOST` | MySQL host | `localhost` (or `mysql` in Docker) |
| `DB_USER` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | `your_mysql_password` |
| `DB_NAME` | MySQL database name | `todo` |
| `ACCESS_TOKEN` | Secret used to sign access tokens | `your_super_secret_access_key` |
| `REFRESH_TOKEN` | Secret used to sign refresh tokens | `your_super_secret_refresh_key` |
| `SALT_ROUNDS` | Bcrypt salt rounds | `12` |

## Database Schema

From `backend/db/init.sql`:

```sql
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  task VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  status VARCHAR(50) DEFAULT 'pending',
  user_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## Project Structure

```text
todoWeb/
├── docker-compose.yaml
├── index.html
├── README.md
├── logs/
├── backend/
│   ├── .env.example
│   ├── dockerfile
│   ├── package.json
│   ├── server.ts
│   ├── router.ts
│   ├── swagger.ts
│   ├── tsconfig.json
│   ├── auth/
│   │   ├── login.ts
│   │   └── register.ts
│   ├── db/
│   │   ├── connection.ts
│   │   └── init.sql
│   ├── middleware/
│   │   ├── asyncHandler.ts
│   │   ├── authorizeRole.ts
│   │   ├── errorHandling.ts
│   │   ├── validation.ts
│   │   └── validationSchema/
│   ├── models/
│   ├── routes/
│   │   ├── adminRoute.ts
│   │   └── refresh.ts
│   └── utils/
└── frontend/
    ├── index.html
    ├── images/
    ├── pages/
    ├── scripts/
    ├── services/
    └── style/
```

## Author

Akash - https://github.com/Akash0086
