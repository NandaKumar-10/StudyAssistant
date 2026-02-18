import { useState } from 'react'
import React from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { RouterProvider } from 'react-router-dom'
import Register from './pages/Registration/Registration'
import Login from './pages/Login/Login'
import './App.css'

import MeetingRoom from './pages/meeting_room/MeetingRoom'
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
    ]
  )
  return (
    <RouterProvider router={router} />
  );
}

export default App
