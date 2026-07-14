import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [tab, setTab] = useState('stats');

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data));
    api.get('/admin/users').then(r => setUsers(r.data.users));
    api.get('/admin/listings').then(r => setListings(r.data.listings));
  }, []);

  const toggleUser = async (id) => {
    try {
      const { data } = await api.patch(`/admin/users/${id}/toggle`);
      setUsers(prev => prev.map(u => u._id === id ? data.user : u));
      toast.success('User status updated');
    } catch { toast.error('Failed'); }
  };

  const statCards = stats ? [
    { label: 'Total Users', value: stats.users, emoji: '👥', color: 'from-blue-500 to-indigo-600' },
    { label: 'Total Listings', value: stats.listings, emoji: '🏠', color: 'from-violet-500 to-purple-600' },
    { label: 'Total Interests', value: stats.interests, emoji: '❤️', color: 'from-pink-500 to-rose-600' },
    { label: 'Filled Listings', value: stats.filledListings, emoji: '✅', color: 'from-emerald-500 to-teal-600' },
  ] : [];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard ⚙️</h1>
        <p className="text-slate-500 mt-1">Platform overview and management</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit mb-6">
        {['stats', 'users', 'listings'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
              tab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'stats' && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statCards.map(s => (
            <div key={s.label} className="card p-6">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-2xl mb-4`}>
                {s.emoji}
              </div>
              <div className="text-3xl font-bold text-slate-900">{s.value}</div>
              <div className="text-sm text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-3">
          {users.map(u => (
            <div key={u._id} className="card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-xl flex items-center justify-center text-white font-bold">
                  {u.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-slate-900">{u.name}</p>
                  <p className="text-sm text-slate-500">{u.email} · <span className="capitalize">{u.role}</span></p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`badge ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                  {u.isActive ? 'Active' : 'Disabled'}
                </span>
                <button onClick={() => toggleUser(u._id)}
                  className={u.isActive ? 'btn-danger text-sm' : 'btn-success text-sm'}>
                  {u.isActive ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'listings' && (
        <div className="space-y-3">
          {listings.map(l => (
            <div key={l._id} className="card p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">{l.title}</p>
                <p className="text-sm text-slate-500">📍 {l.location} · £{l.rent}/mo · by {l.owner?.name}</p>
              </div>
              <span className={`badge ${l.isFilled ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-700'}`}>
                {l.isFilled ? 'Filled' : 'Active'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
