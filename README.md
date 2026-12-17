# Study Tracker

**Web Programming – Fall 2026 – Bonus Assignment**

| Student Information | |
| --- | --- |
| Student | Hüma Berra Kolukısa |
| Student Number | 230408056 |

## 1. Project Overview

Study Tracker is a full-stack web application for organising courses and study tasks. Users can manage their courses, create tasks, track their progress and filter tasks according to their course and status.

The application uses a React frontend, an Express REST API and a MongoDB database. Docker Compose manages the three services, while nginx serves the frontend and forwards API requests to the backend.

## 2. Features

- Create, view, update and delete courses.
- Create, view, update and delete study tasks.
- Track task status: To do, In progress and Done.
- Assign optional due dates to tasks.
- Filter tasks by course and status.
- View tasks belonging to a specific course.
- Server-side task pagination.
- Responsive desktop and mobile layouts.
- Input validation and centralised API error handling.
- Protection against deleting courses that contain tasks.
- Persistent database storage using a Docker named volume.
- Repeatable database seeding.

## 3. Technology Stack

| Technology | Purpose |
| --- | --- |
| React | Frontend user interface |
| React Router | Client-side navigation |
| Vite | Frontend development and build |
| Node.js 22 | JavaScript runtime |
| Express 5 | REST API |
| Mongoose | MongoDB models and validation |
| MongoDB 7.0 | Database |
| nginx | Static file serving and reverse proxy |
| Docker Compose | Multi-container orchestration |
| ESLint | Frontend code quality |
| Git and GitHub | Version control |

## 4. Project Structure

```text
study-tracker/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile
│   ├── app.js
│   ├── config.js
│   ├── seed.js
│   ├── server.js
│   └── package.json
├── .gitignore
├── compose.yaml
└── README.md
```

## 5. Running with Docker Compose

### Prerequisites

- Git
- Docker Desktop or Docker Engine
- Docker Compose

### Installation and Startup

Clone the repository:

```bash
git clone https://github.com/humaberra/study-tracker-230408056.git
cd study-tracker-230408056
```

Create the root environment file:

```bash
cp .env.example .env
```

Edit `.env` and set your MongoDB username and password.

MongoDB authentication is enabled. The real `.env` file is excluded from Git.

MongoDB credentials are initialized when the database volume is first created. Changing `.env` alone does not change existing database credentials.

Build and start the application:

```bash
docker compose up -d --build
```

Check the service status:

```bash
docker compose ps
```

Open the application:

```text
http://localhost:8080
```

Check the API health endpoint:

```bash
curl -i http://localhost:8080/api/health
```

Expected response: HTTP 200 OK.

```json
{"status":"ok"}
```

### Database Seeding

Insert sample courses and tasks:

```bash
docker compose exec api node seed.js
```

The seed script provides three courses and seven sample tasks. It uses upsert operations to avoid inserting duplicate seed records when run repeatedly.

### Stopping the Application

```bash
docker compose down
```

Restart the application:

```bash
docker compose up -d
```

Database records are preserved between these operations.

## 6. Application Architecture

```text
Browser
   |
   | localhost:8080
   v
nginx + React (client)
   |
   | /api/*
   v
Express API (api:3000)
   |
   v
MongoDB (mongo:27017)
   |
   v
Named volume (mongo_auth_data)
```

The client uses a multi-stage Docker build. Node.js builds the React application, and nginx serves the generated static files.

Requests beginning with `/api/` are forwarded to the Express server. Other application routes use the React entry point through the nginx SPA fallback configuration.

MongoDB and Express communicate through the internal Docker Compose network. Only the nginx service publishes a host port.

## 7. Local Development

For development without the complete Docker Compose stack, install Node.js 22.9 or later and provide a running MongoDB instance.

### Backend

```bash
cd server
npm ci
cp .env.example .env
```

Edit `.env` and provide a valid MongoDB connection string.

Start the backend:

```bash
npm run dev
```

Optionally populate the database:

```bash
npm run seed
```

The backend runs on port 3000 by default.

### Frontend

Open another terminal from the project root:

```bash
cd client
npm ci
npm run dev
```

Open:

```text
http://localhost:5173
```

Vite forwards `/api` requests to the local backend on port 3000.

### Frontend Build and Lint

From the project root:

```bash
npm --prefix client run build
npm --prefix client run lint
```

## 8. Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| MONGODB_URI | Required | MongoDB connection string |
| PORT | 3000 | API listening port |
| NODE_ENV | development | Application environment |
| DB_CONNECT_RETRIES | 10 | Maximum initial connection attempts |
| DB_RETRY_DELAY_MS | 3000 | Delay between connection attempts in milliseconds |

The server reads and validates environment variables through `config.js`.

Docker Compose supplies the environment variables required for the containerised application.

Real `.env` files are excluded from version control. The `.env.example` file provides a configuration template.

## 9. REST API Reference

All API paths are relative to the application origin.

### Health

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Check API availability |

### Courses

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/courses` | List courses |
| GET | `/api/courses/:id` | Retrieve a course |
| POST | `/api/courses` | Create a course |
| PATCH | `/api/courses/:id` | Update a course |
| DELETE | `/api/courses/:id` | Delete a course without tasks |

Example course creation body:

```json
{
  "name": "Computer Networks",
  "code": "NET101"
}
```

### Tasks

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/tasks` | List tasks with filtering and pagination |
| GET | `/api/tasks/:id` | Retrieve a task |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

Example task creation body:

```json
{
  "title": "Review lecture notes",
  "course": "COURSE_OBJECT_ID",
  "status": "todo",
  "dueDate": "2026-12-25"
}
```

Replace `COURSE_OBJECT_ID` with the ID of an existing course.

Supported task statuses:

- `todo`
- `doing`
- `done`

Task updates support `title`, `status` and `dueDate`. Setting `dueDate` to `null` removes the due date.

### Filtering and Pagination

Example:

```text
GET /api/tasks?status=todo&page=1&limit=10
```

| Parameter | Description |
| --- | --- |
| status | Filter by task status |
| course | Filter by course ID |
| page | Page number, default 1 |
| limit | Items per page, default 10, maximum 50 |

Paginated response structure:

```json
{
  "items": [],
  "page": 1,
  "limit": 10,
  "total": 0
}
```

### HTTP Status Codes

| Status | Meaning |
| --- | --- |
| 200 | Successful retrieval or update |
| 201 | Resource created |
| 204 | Resource deleted |
| 400 | Invalid input |
| 404 | Resource not found |
| 409 | Resource conflict |
| 500 | Internal server error |

## 10. Data Persistence

MongoDB stores its data in the named Docker volume `mongo_auth_data`, mounted at `/data/db`.

Stopping and recreating containers does not remove this volume.

Data persistence was manually tested by creating and updating a task, changing its status to Done, stopping the Compose stack and starting it again. The updated task remained available after restarting.

To intentionally remove the containers and database volume:

```bash
docker compose down -v
```

**Warning:** This command permanently removes the database volume and its stored records.

## 11. Self-Study

### Why use express.Router?

Express Router separates course and task endpoints into independent modules. This improves organisation, readability and maintainability.

### Why use a central error handler?

A central error handler provides consistent error responses and avoids duplicating error-handling logic across route handlers. Express 5 forwards rejected promises from asynchronous route handlers to the error-handling middleware.

### Why separate app.js and server.js?

The Express application is configured in `app.js`, while database connection and server startup are handled in `server.js`. This separates application configuration from runtime initialisation.

### Why use environment variables?

Environment variables separate configuration from source code. They allow the same application to run in different environments without hardcoding database credentials or runtime settings.

### Why retry the initial database connection?

MongoDB may require additional time to become available during startup. Connection retries allow the backend to wait before terminating after a failed initial connection.

### Why use nginx?

Nginx serves the production React build and forwards API requests to Express. This allows the frontend and backend API to be accessed through the same origin.

### Why use a multi-stage Docker build?

The build stage installs dependencies and compiles the frontend. The final stage contains nginx and the compiled static files, without requiring the frontend build tools at runtime.

### Why use a named Docker volume?

A named volume separates database storage from the container lifecycle, allowing data to survive container removal and recreation.

### Why use a MongoDB healthcheck?

The healthcheck verifies database readiness. Docker Compose waits for MongoDB to become healthy before starting the backend.

## 12. MongoDB Compatibility Note

During development, the MongoDB 8 image failed to start because of a reported incompatibility with the Linux kernel used by Docker Desktop.

The Compose configuration uses MongoDB 7.0, which successfully started in the tested development environment.

Related issue:

https://jira.mongodb.org/browse/SERVER-121912

## 13. Verification

The following checks were completed during development:

- Frontend production build.
- ESLint checks.
- Docker Compose configuration validation.
- Successful client and server image builds.
- MongoDB container healthcheck.
- API health endpoint returning HTTP 200.
- Database seeding.
- Task creation and editing through the Docker deployment.
- Task status updates.
- Course page navigation.
- Responsive layout checks.
- Database persistence after container recreation.

## 14. Author

Hüma Berra Kolukısa — 230408056

Web Programming — Fall 2026