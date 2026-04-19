import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { Module } from '../../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  module?: Module;
}

export default function ProtectedRoute({ children, module }: ProtectedRouteProps) {
  const { user, canAccess, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center">
        <div className="animate-spin text-[#c9982a] rounded-full h-8 w-8 border-b-2 border-[#c9982a]"></div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (module && !canAccess(module)) return <Navigate to="/" replace />;

  return <>{children}</>;
}
