import { useState } from 'react'
import React from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { RouterProvider } from 'react-router-dom'
import Register from './pages/Registration/Registration'
import Login from './pages/Login/Login'
import './App.css'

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
    ]
  )
  return (
    <RouterProvider router={router} />
  );
}

export default App
