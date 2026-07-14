import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/'); };

  const dashLink = user?.role === 'tenant' ? '/dashboard/tenant'
    : user?.role === 'owner' ? '/dashboard/owner'
    : user?.role === 'admin' ? '/admin' : '/';

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
            🏠
          </div>
          <span className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            RentMatch
          </span>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          <Link to="/listings"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive('/listings') ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50'
            }`}>
            Browse Rooms
          </Link>

          {user ? (
            <>
              {user.role === 'owner' && (
                <Link to="/listings/create" className="btn-primary ml-2 text-sm">
                  + List Room
                </Link>
              )}
              <Link to={dashLink}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname.includes('dashboard') || location.pathname === '/admin'
                    ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50'
                }`}>
                Dashboard
              </Link>
              <Link to="/profile"
                className="flex items-center gap-2 ml-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors">
                <div className="w-6 h-6 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-slate-700">{user.name.split(' ')[0]}</span>
              </Link>
              <button onClick={handleLogout} className="btn-secondary ml-1 text-sm">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary ml-1">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
