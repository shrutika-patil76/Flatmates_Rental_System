import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ListingsPage from './pages/ListingsPage';
import ListingDetail from './pages/ListingDetail';
import CreateListing from './pages/CreateListing';
import EditListing from './pages/EditListing';
import TenantDashboard from './pages/TenantDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import ChatPage from './pages/ChatPage';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex justify-center p-20">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen">
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 py-6">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/listings" element={<ListingsPage />} />
            <Route path="/listings/:id" element={<ListingDetail />} />
            <Route path="/listings/create" element={
              <PrivateRoute roles={['owner']}><CreateListing /></PrivateRoute>
            } />
            <Route path="/listings/:id/edit" element={
              <PrivateRoute roles={['owner']}><EditListing /></PrivateRoute>
            } />
            <Route path="/dashboard/tenant" element={
              <PrivateRoute roles={['tenant']}><TenantDashboard /></PrivateRoute>
            } />
            <Route path="/dashboard/owner" element={
              <PrivateRoute roles={['owner']}><OwnerDashboard /></PrivateRoute>
            } />
            <Route path="/chat/:interestId" element={
              <PrivateRoute><ChatPage /></PrivateRoute>
            } />
            <Route path="/admin" element={
              <PrivateRoute roles={['admin']}><AdminDashboard /></PrivateRoute>
            } />
            <Route path="/profile" element={
              <PrivateRoute><Profile /></PrivateRoute>
            } />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  );
}
