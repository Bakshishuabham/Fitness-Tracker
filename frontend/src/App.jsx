import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Pages
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Register from './pages/Register';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import WorkoutLog from './pages/WorkoutLog';
import Nutrition from './pages/Nutrition';

// --- HELPER COMPONENT: PROTECTED ROUTE ---
// Handles both Authentication and Onboarding checks
const ProtectedRoute = ({ isAuthenticated, user, children, checkProfile = true }) => {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If checkProfile is true, ensure user has finished onboarding
  if (checkProfile && !user?.healthProfile?.weight) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [user, setUser] = useState(null);

  // App.jsx
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setIsChecking(false);
        return;
      }

      try {
        const res = await fetch('http://localhost:5000/api/auth/status', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        const data = await res.json();

        if (res.ok) {
          setIsAuthenticated(true);
          setUser(data.user);
        } else {
          localStorage.removeItem('token'); // Clear invalid token
        }
      } catch (err) {
        setIsAuthenticated(false);
      } finally {
        setIsChecking(false);
      }
    };
    checkAuth();
  }, []);

  if (isChecking) {
    return (
      <div className="bg-slate-950 h-screen flex items-center justify-center text-emerald-500 font-bold">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
          <p className="tracking-widest uppercase text-xs">Loading FitPulse...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<LandingPage isAuthenticated={isAuthenticated} />} />
        <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} setUser={setUser} />} />
        <Route path="/register" element={<Register setIsAuthenticated={setIsAuthenticated} setUser={setUser} />} />

        {/* ONBOARDING (Requires Auth, but skips Profile check) */}
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated} user={user} checkProfile={false}>
              <Onboarding user={user} setUser={setUser} isAuthenticated={isAuthenticated} />
            </ProtectedRoute>
          }
        />

        {/* PRIVATE ROUTES (Require Auth & Profile) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated} user={user}>
              <Dashboard isAuthenticated={isAuthenticated} user={user} />
            </ProtectedRoute>
          }
        />

        {/* FIXED PATH: Matches Dashboard.jsx navigation */}
        <Route
          path="/workout-logs"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated} user={user}>
              <WorkoutLog user={user} setUser={setUser} isAuthenticated={isAuthenticated} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/nutrition"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated} user={user}>
              <Nutrition user={user} setUser={setUser} isAuthenticated={isAuthenticated} />
            </ProtectedRoute>
          }
        />

        {/* CATCH-ALL */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;