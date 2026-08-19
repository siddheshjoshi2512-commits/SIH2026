import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import CitizenLogin from './pages/CitizenLogin.jsx';
import OfficerLogin from './pages/OfficerLogin.jsx';
import CitizenDashboard from './pages/CitizenDashboard';
import OfficerDashboard from './pages/OfficerDashboard.jsx';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login/citizen" element={<CitizenLogin />} />
      <Route path="/login/officer" element={<OfficerLogin />} />
      <Route path="/dashboard/citizen" element={<CitizenDashboard />} />
      <Route path="/dashboard/officer" element={<OfficerDashboard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
