import { useState } from 'react'
import React from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { RouterProvider, Navigate } from 'react-router-dom'
import Register from './pages/Registration/Registration'
import Login from './pages/Login/Login'
import './App.css'

import MeetingRoom from './pages/meeting_room/MeetingRoom'
import DashboardLayout from './layouts/DashboardLayout'
import Profile from './pages/Dashboard/Profile'
import EditProfile from './pages/Dashboard/EditProfile'
import FreeLearning from './pages/Dashboard/FreeLearning'
import Quizzes from './pages/Dashboard/Quizzes'
import History from './pages/Dashboard/History'
function App() {

  const router = createBrowserRouter(
    [
      {
        path: "/register",
        element: <Register />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/meeting",
        element: <MeetingRoom />,
      },
      {
        path: "/dashboard",
        element: <DashboardLayout />,
        children: [
          { index: true, element: <Navigate to="profile" replace /> },
          { path: "profile", element: <Profile /> },
          { path: "edit-profile", element: <EditProfile /> },
          { path: "free-learning", element: <FreeLearning /> },
          { path: "quizzes", element: <Quizzes /> },
          { path: "meetings", element: <MeetingRoom /> },
          { path: "history", element: <History /> },
        ],
      },
    ]
  )
  return (
    <RouterProvider router={router} />
  );
}

export default App
