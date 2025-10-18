# TO-DO-WEB-APP-
# TaskFlow - Full Stack Todo App

A modern, responsive todo application built with HTML/CSS/JS frontend and Node.js/Express backend.

## 🚀 Features

- ✅ User authentication
- ✅ Task management (Create, Read, Update, Delete)
- ✅ Statistics dashboard
- ✅ Responsive design
- ✅ Local storage fallback

## 🛠️ Tech Stack

**Frontend:** HTML5, CSS3, JavaScript  
**Backend:** Node.js, Express.js  
**Database:** In-memory storage (can be extended to PostgreSQL)

## 📁 Project Structure
todo-app/
├── frontend/ # Frontend files
│ ├── index.html
│ ├── style.css
│ ├── script.js
│ └── netlify.toml
├── backend/ # Backend files
│ ├── server.js
│ ├── package.json
│ └── .env
└── README.md


## 🚀 Quick Start

### Frontend Development
1. Open `frontend/index.html` with Live Server
2. Or serve with any static file server

### Backend Development
1. Navigate to backend folder: `cd backend`
2. Install dependencies: `npm install`
3. Start server: `npm run dev`
4. Backend runs on: `http://localhost:5000`

## 🌐 Live Demo

- **Frontend:** [Netlify Link]
- **Backend:** [Render Link]

## 📝 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | User registration |
| POST | `/api/auth/login` | User login |
| GET | `/api/tasks/:userId` | Get user tasks |
| POST | `/api/tasks` | Create new task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

## 🤝 Contributing

1. Fork the project
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request
