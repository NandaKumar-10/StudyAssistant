import { useState } from 'react'
import React from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { RouterProvider, Navigate } from 'react-router-dom'
import Register from './pages/Registration/Registration'
import ProfileSetup from './pages/Registration/ProfileSetup'
import Login from './pages/Login/Login'
import LandingPage from './pages/Landing/LandingPage'
import './App.css'

import MeetingRoom from './pages/meeting_room/MeetingRoom'
import DashboardLayout from './layouts/DashboardLayout'
import Profile from './pages/Dashboard/Profile'
import EditProfile from './pages/Dashboard/EditProfile'
import FreeLearning from './pages/Dashboard/FreeLearning'
import Quizzes from './pages/Dashboard/Quizzes'
import History from './pages/Dashboard/History'
import Chats from './pages/Dashboard/Chats'
import Connect from './pages/Dashboard/Connect'
import AdminDashboard from './pages/Admin/AdminDashboard'
import AdminLayout from './layouts/AdminLayout'
import AdminProfile from './pages/Admin/AdminProfile'
import AdminEditProfile from './pages/Admin/AdminEditProfile'
import AdminSchedule from './pages/Admin/AdminSchedule'
import MentorChats from './pages/Admin/MentorChats'
import ProtectedRoute from './components/ProtectedRoute'
import StudentSchedule from './pages/Dashboard/StudentSchedule'

function App() {

  const router = createBrowserRouter(
    [
      {
        path: "/admin",
        element: (
          <ProtectedRoute requiredRole="mentor">
            <AdminLayout />
          </ProtectedRoute>
        ),
        children: [
          { index: true, element: <Navigate to="profile" replace /> },
          { path: "dashboard", element: <AdminDashboard /> },
          { path: "profile", element: <AdminProfile /> },
          { path: "edit-profile", element: <AdminEditProfile /> },
          { path: "schedule", element: <AdminSchedule /> },
          { path: "meetings", element: <MeetingRoom /> },
          { path: "meetings/:meetingId", element: <MeetingRoom /> },
          { path: "chats", element: <MentorChats /> },
        ],
      },
      {
        path: "/",
        element: <LandingPage />,
      },
      {
        path: "/register",
        element: <Register />,
      },
      {
        path: "/setup",
        element: <ProfileSetup />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/meeting/:meetingId",
        element: <MeetingRoom />,
      },
      {
        path: "/dashboard",
        element: (
          <ProtectedRoute requiredRole="student">
            <DashboardLayout />
          </ProtectedRoute>
        ),
        children: [
          { index: true, element: <Navigate to="profile" replace /> },
          { path: "profile", element: <Profile /> },
          { path: "edit-profile", element: <EditProfile /> },
          { path: "free-learning", element: <FreeLearning /> },
          { path: "quizzes", element: <Quizzes /> },
          { path: "schedule", element: <StudentSchedule /> },
          { path: "meetings", element: <MeetingRoom /> },
          { path: "meetings/:meetingId", element: <MeetingRoom /> },
          { path: "history", element: <History /> },
          { path: "chats", element: <Chats /> },
          { path: "connect", element: <Connect /> },
        ],
      },
    ]
  )
  return (
    <RouterProvider router={router} />
  );
}

export default App

