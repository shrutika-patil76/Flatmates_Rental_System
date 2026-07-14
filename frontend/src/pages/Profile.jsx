import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    preferredLocation: user?.tenantProfile?.preferredLocation || '',
    budgetMin: user?.tenantProfile?.budgetMin || '',
    budgetMax: user?.tenantProfile?.budgetMax || '',
    moveInDate: user?.tenantProfile?.moveInDate?.slice(0, 10) || '',
    bio: user?.tenantProfile?.bio || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { name: form.name };
      if (user.role === 'tenant') {
        payload.tenantProfile = {
          preferredLocation: form.preferredLocation,
          budgetMin: Number(form.budgetMin),
          budgetMax: Number(form.budgetMax),
          moveInDate: form.moveInDate,
          bio: form.bio,
        };
      }
      await updateProfile(payload);
      toast.success('Profile saved! ✅');
    } catch { toast.error('Update failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">My Profile 👤</h1>
        <p className="text-slate-500 mt-1">
          {user?.role === 'tenant' ? 'Keep your preferences up to date for better AI matches' : 'Manage your account details'}
        </p>
      </div>

      {/* Role badge */}
      <div className="flex items-center gap-3 card p-4 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center text-white text-xl font-bold">
          {user?.name?.charAt(0)?.toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-slate-900">{user?.name}</p>
          <span className="badge bg-indigo-100 text-indigo-700 capitalize">
            {user?.role === 'tenant' ? '🔍 Tenant' : user?.role === 'owner' ? '🏠 Owner' : '⚙️ Admin'}
          </span>
        </div>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label">Full Name</label>
            <input className="input" value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          </div>

          {user?.role === 'tenant' && (
            <>
              <div className="border-t border-slate-100 pt-4">
                <p className="text-sm font-semibold text-slate-700 mb-4">🎯 Matching Preferences</p>
                <p className="text-xs text-slate-400 mb-4">These are used to compute your AI compatibility scores</p>
              </div>
              <div>
                <label className="label">📍 Preferred Location</label>
                <input className="input" placeholder="e.g. East London, Manchester City Centre"
                  value={form.preferredLocation}
                  onChange={e => setForm(p => ({ ...p, preferredLocation: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">💷 Min Budget (£/mo)</label>
                  <input className="input" type="number" placeholder="500"
                    value={form.budgetMin}
                    onChange={e => setForm(p => ({ ...p, budgetMin: e.target.value }))} />
                </div>
                <div>
                  <label className="label">💷 Max Budget (£/mo)</label>
                  <input className="input" type="number" placeholder="1500"
                    value={form.budgetMax}
                    onChange={e => setForm(p => ({ ...p, budgetMax: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="label">📅 Move-in Date</label>
                <input className="input" type="date"
                  value={form.moveInDate}
                  onChange={e => setForm(p => ({ ...p, moveInDate: e.target.value }))} />
              </div>
              <div>
                <label className="label">Bio</label>
                <textarea className="input h-24 resize-none"
                  placeholder="Tell owners a bit about yourself..."
                  value={form.bio}
                  onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} />
              </div>
            </>
          )}

          <button type="submit" className="btn-primary w-full py-3 shadow-lg shadow-indigo-200" disabled={loading}>
            {loading ? 'Saving...' : '💾 Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
