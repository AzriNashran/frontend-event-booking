import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import EventListing from './components/EventListing';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import EventRegistrations from './components/EventRegistrations';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import './App.css';

function App() {
  return (
    <div className="App">
      <Routes>
        {/* Public route - Event Listing */}
        <Route
          path="/"
          element={
            <>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                <Link
                  to="/login"
                  style={{
                    display: 'inline-block',
                    background: 'rgba(255, 255, 255, 0.2)',
                    color: 'white',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    textDecoration: 'none',
                    fontSize: '0.9rem',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'rgba(255, 255, 255, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                  }}
                >
                  Admin Login
                </Link>
              </div>
              <EventListing />
            </>
          }
        />

        {/* Public route - Admin Login (redirects if already logged in) */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <AdminLogin />
            </PublicRoute>
          }
        />

        {/* Protected route - Admin Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Protected route - Event Registrations */}
        <Route
          path="/dashboard/events/:eventId/registrations"
          element={
            <ProtectedRoute>
              <EventRegistrations />
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route
          path="*"
          element={
            <div style={{ textAlign: 'center', padding: '3rem', color: 'white' }}>
              <h1>404 - Page Not Found</h1>
              <p>The page you're looking for doesn't exist.</p>
              <Link
                to="/"
                style={{
                  display: 'inline-block',
                  marginTop: '1rem',
                  color: 'white',
                  textDecoration: 'underline',
                }}
              >
                Go to Home
              </Link>
            </div>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
