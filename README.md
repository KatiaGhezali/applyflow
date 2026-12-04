# ApplyFlow: Job Application Management Platform

ApplyFlow is a MERN-stack web application designed to help job seekers organize, manage, and track their job applications throughout the recruitment process.

It provides a centralized workspace where users can manage applications, monitor recruitment progress, schedule interviews, and review their job-search activity through a personalized dashboard.

## Features

### Authentication and User Accounts

- User registration and login.
- Secure password hashing using bcryptjs.
- JWT-based authentication and protected routes.
- Persistent user sessions.
- Profile management.

### Dashboard

- Overview of job application statistics.
- Application progress and status summaries.
- Recent job applications.
- Upcoming interviews.

### Application Management

- Create, view, edit, and delete job applications.
- Track application details and recruitment status.
- Search applications.
- Filter and sort application records.

### Kanban Board

- Visual representation of the recruitment process.
- Organize applications into status columns.
- Drag and drop applications between stages.
- Automatically synchronize status changes.

### Interview Management

- Schedule and manage interviews.
- Associate interviews with job applications.
- Update interview details and status.
- Search, filter, and sort interviews.

### User Settings

- Update profile information.
- Configure job-search preferences.
- Manage email notification preferences.
- Choose between Light, Dark, and System appearance themes.
- Save preferences to the database.

## Screenshots

### Dashboard

The dashboard provides an overview of application statistics, recent applications, and upcoming interviews.

![ApplyFlow Dashboard](docs/screenshots/dashboard.png)

### Applications

Manage job applications, track their statuses, and search, filter, or sort application records.

![ApplyFlow Applications](docs/screenshots/applications.png)

### Kanban Board

Visualize the recruitment process and move applications between stages using drag and drop.

![ApplyFlow Kanban Board](docs/screenshots/kanban-board.png)

### Dark Mode

ApplyFlow supports Light, Dark, and System appearance preferences.

![ApplyFlow Dark Mode](docs/screenshots/dark-mode.png)

## Technology Stack

| Layer                     | Technologies                             |
| ------------------------- | ---------------------------------------- |
| Frontend                  | React 19, React Router, Vite             |
| Styling                   | Tailwind CSS 4, CSS                      |
| UI and Animations         | Lucide React, React Icons, Framer Motion |
| Data Visualization        | Recharts                                 |
| Backend                   | Node.js, Express 5                       |
| Database                  | MongoDB Atlas, Mongoose                  |
| Authentication            | JSON Web Tokens (JWT), bcryptjs          |
| Environment Configuration | dotenv                                   |
| Cross-Origin Requests     | CORS                                     |

## Project Structure

```text
applyflow/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── applicationController.js
│   │   ├── authController.js
│   │   └── interviewController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Application.js
│   │   ├── Interview.js
│   │   └── User.js
│   ├── routes/
│   │   ├── applicationRoutes.js
│   │   ├── authRoutes.js
│   │   └── interviewRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── auth.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (a recent version compatible with the project dependencies).
- npm.
- MongoDB Atlas account or another MongoDB connection.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/KatiaGhezali/applyflow
cd applyflow
```

### 2. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create your environment file from the example:

```bash
cp .env.example .env
```

Open `backend/.env` and configure the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
```

**Environment variables:**

| Variable     | Description                                |
| ------------ | ------------------------------------------ |
| `PORT`       | Port used by the backend server.           |
| `MONGO_URI`  | MongoDB connection string.                 |
| `JWT_SECRET` | Secret used to sign and verify JWT tokens. |
| `CLIENT_URL` | Frontend origin allowed by CORS.           |

For MongoDB Atlas, create a database user, configure network access, and obtain your cluster connection string.

Generate a secure JWT secret rather than using the placeholder value.

### 3. Start the Backend

From the `backend` directory, run:

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:5000
```

The root endpoint can be used to check whether the API is running.

### 4. Configure the Frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd applyflow/frontend
npm install
```

### 5. Start the Frontend

Run:

```bash
npm run dev
```

Vite will provide a local development URL, normally:

```text
http://localhost:5173
```

Open that address in your browser to access ApplyFlow.

## Available Scripts

### Frontend

Run these commands from the `frontend` directory.

| Command           | Description                            |
| ----------------- | -------------------------------------- |
| `npm run dev`     | Starts the Vite development server.    |
| `npm run build`   | Builds the application for production. |
| `npm run preview` | Previews the production build locally. |
| `npm run lint`    | Runs ESLint to check the source code.  |

### Backend

Run these commands from the `backend` directory.

| Command       | Description                                 |
| ------------- | ------------------------------------------- |
| `npm run dev` | Starts the development server with Nodemon. |
| `npm start`   | Starts the backend server with Node.js.     |

## API Endpoints

The backend exposes RESTful API endpoints for authentication, job applications, and interviews.

### Authentication

Base path: `/api/auth`

| Method | Endpoint       | Description                                |
| ------ | -------------- | ------------------------------------------ |
| POST   | `/register`    | Register a new user.                       |
| POST   | `/login`       | Authenticate a user.                       |
| GET    | `/me`          | Retrieve the authenticated user's profile. |
| PUT    | `/me`          | Update profile information.                |
| PUT    | `/preferences` | Update user preferences.                   |

### Job Applications

Base path: `/api/applications`

| Method | Endpoint | Description                       |
| ------ | -------- | --------------------------------- |
| GET    | `/`      | Retrieve the user's applications. |
| POST   | `/`      | Create a new application.         |
| PUT    | `/:id`   | Update an application.            |
| DELETE | `/:id`   | Delete an application.            |

### Interviews

Base path: `/api/interviews`

| Method | Endpoint | Description                     |
| ------ | -------- | ------------------------------- |
| GET    | `/`      | Retrieve the user's interviews. |
| POST   | `/`      | Schedule a new interview.       |
| PUT    | `/:id`   | Update an interview.            |
| DELETE | `/:id`   | Delete an interview.            |

Protected endpoints require a valid JWT authentication token.

## Deployment

ApplyFlow can be deployed using **Netlify** for the frontend, **Render** for the backend, and **MongoDB Atlas** for database hosting.

### 1. Deploy the Backend with Render

1. Push the project to a GitHub repository.
2. Sign in to [Render](https://render.com/) and create a new **Web Service**.
3. Connect your GitHub repository.
4. Configure the service:

| Setting        | Value         |
| -------------- | ------------- |
| Root Directory | `backend`     |
| Runtime        | Node          |
| Build Command  | `npm install` |
| Start Command  | `npm start`   |

5. Add the following environment variables in Render:

| Variable     | Value                                |
| ------------ | ------------------------------------ |
| `MONGO_URI`  | Your MongoDB Atlas connection string |
| `JWT_SECRET` | A secure random secret               |
| `CLIENT_URL` | Your deployed Netlify frontend URL   |

Render automatically provides the `PORT` environment variable.

6. Deploy the service and copy its public URL.

The backend health-check endpoint should return a success message when the service is running:

```text
https://YOUR-RENDER-URL/
```

### 2. Deploy the Frontend with Netlify

1. Sign in to [Netlify](https://www.netlify.com/).
2. Select **Add new project** and import your GitHub repository.
3. Configure the build settings:

| Setting           | Value           |
| ----------------- | --------------- |
| Base Directory    | `frontend`      |
| Build Command     | `npm run build` |
| Publish Directory | `dist`          |

4. Add the following environment variable:

| Variable       | Value                         |
| -------------- | ----------------------------- |
| `VITE_API_URL` | `https://YOUR-RENDER-URL/api` |

Replace the placeholder with your actual Render backend URL.

5. Deploy the site and copy its public URL.

### 3. Configure the Backend CORS Origin

After obtaining the Netlify URL, update the `CLIENT_URL` environment variable in Render to match the deployed frontend URL.

This allows the frontend to communicate with the backend through the configured CORS policy.

Redeploy or restart the backend after changing the environment variable.

### 4. Verify the Deployment

Once both services are deployed:

- Open the Netlify application URL.
- Register a new account and log in.
- Verify that job applications and interviews can be created and managed.
- Check that dashboard information loads correctly.
- Test the Kanban board and user preferences.
- Refresh application pages to verify that client-side routing works.
- Test the Light, Dark, and System appearance settings.

**Important:** Keep database credentials and JWT secrets in the hosting provider's environment-variable settings. Never commit them to the repository.

### Deployment Resources

- [Netlify Documentation](https://docs.netlify.com/)
- [Netlify Redirects and Rewrites](https://docs.netlify.com/manage/routing/redirects/)
- [Render Documentation](https://render.com/docs)
- [Render: Deploy a Node.js Express Application](https://render.com/docs/deploy-node-express-app)

## Security

ApplyFlow includes several security-related measures:

- Passwords are hashed using bcryptjs before being stored.
- JWT tokens are used to authenticate users.
- Protected API routes require authentication.
- User-specific records are associated with their respective accounts.
- Environment variables are used for sensitive configuration.
- CORS restricts frontend access to the configured client origin.

Never commit your `.env` file or expose your MongoDB credentials or JWT secret.

## Development and Validation

The frontend includes ESLint for code-quality checks and Vite for production builds.

To check the frontend:

```bash
cd frontend
npm run lint
npm run build
```

## Project Information

- **Project:** ApplyFlow: Job Application Management Platform
- **Architecture:** MERN Stack
- **Project Phase:** Lab Phase
