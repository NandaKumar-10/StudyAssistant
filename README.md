# StudyAssistant

StudyAssistant is a comprehensive ed-tech platform designed to help students learn, track their progress, connect with mentors, and collaborate. Built with the MERN stack (MongoDB, Express, React, Node.js) and enhanced with real-time communication and AI, it provides a seamless learning experience.

## Features

- **Role-Based Access**: Specialized dashboards and functionalities for Students, Mentors, and Administrators.
- **AI Chatbot (StudyBot)**: Built-in AI assistant powered by Google Gemini to help students with career guidance, study advice, and technical concepts.
- **Virtual Classrooms & Meetings**: Integrated video conferencing using Jitsi and scheduled meetings for mentor-student sessions.
- **Real-Time Chat**: Live messaging powered by Socket.io for immediate communication.
- **Quizzes & Assessments**: Evaluate knowledge and track student performance dynamically.
- **Responsive UI**: Modern, clean, and responsive frontend built with React, Vite, and Tailwind CSS.

## Tech Stack

### Frontend
- **React** (v19) + **Vite**
- **Tailwind CSS** (v4) for styling
- **React Router** for navigation
- **Lucide React** for icons
- **Jitsi React SDK** for video meetings
- **Socket.io-client** for real-time chat

### Backend
- **Node.js** + **Express.js**
- **MongoDB** with **Mongoose**
- **Socket.io** for WebSockets and real-time messaging
- **JSON Web Tokens (JWT)** & **bcrypt** for secure authentication
- **Google Gemini API** (`@google/generative-ai`) for the StudyBot AI features

## Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (Local or Atlas cluster)

## Environment Variables

### Backend (`backend/.env`)
Create a `.env` file in the `backend` directory and configure the following variables:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_google_gemini_api_key
```

### Frontend (`frontend/.env`)
Create a `.env` file in the `frontend` directory if necessary, to configure the backend API URL (the default usually assumes localhost:5000 if not specified):
```env
VITE_API_URL=http://localhost:5000
```

## Running the Project Locally

### 1. Start the Backend

```bash
cd backend
npm install
npm run dev
```

### 2. Start the Frontend

Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```

The frontend should now be running on `http://localhost:5173` (or the port specified by Vite) and connected to the backend.

## Project Structure

```text
StudyAssistant/
├── backend/            # Express.js server, MongoDB models, APIs, and Socket.io handlers
└── frontend/           # Vite + React application, TailwindCSS, components, and pages
```
