import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import PasswordModal from './PasswordModal';

export default function AuthGuard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const isAuthed = sessionStorage.getItem('demo_auth') === 'true';
      setIsAuthenticated(isAuthed);
      setIsChecking(false);
    };
    checkAuth();
  }, []);

  if (isChecking) {
    return null; // Or a loading spinner
  }

  if (!isAuthenticated) {
    return <PasswordModal onAuthenticate={() => setIsAuthenticated(true)} />;
  }

  return <Outlet />;
}
