import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function OwnerDashboard() {
  const [listings, setListings] = useState([]);
  const [interests, setInterests] = useState([]);
  const [tab, setTab] = useState('listings');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.get('/listings/my'), api.get('/interests/owner/list')])
      .then(([lr, ir]) => { setListings(lr.data.listings); setInterests(ir.data.interests); })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const toggleFilled = async (listingId, current) => {
    try {
      await api.patch(`/listings/${listingId}`, { isFilled: !current });
      setListings(prev => prev.map(l => l._id === listingId ? { ...l, isFilled: !current } : l));
      toast.success(current ? 'Listing re-opened ✅' : 'Marked as filled');
    } catch { toast.error('Failed to update'); }
  };

  const respond = async (interestId, status) => {
    try {
      await api.patch(`/interests/${interestId}/respond`, { status });
      setInterests(prev => prev.map(i => i._id === interestId ? { ...i, status } : i));
      toast.success(status === 'accepted' ? 'Interest accepted ✅' : 'Interest declined');
    } catch { toast.error('Failed to respond'); }
  };

  const pendingCount = interests.filter(i => i.status === 'pending').length;

  const statusConfig = {
    pending: { color: 'bg-amber-100 text-amber-700', label: '⏳ Pending' },
    accepted: { color: 'bg-emerald-100 text-emerald-700', label: '✅ Accepted' },
    declined: { color: 'bg-red-100 text-red-600', label: '❌ Declined' },
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Owner Dashboard 🏠</h1>
          <p className="text-slate-500 mt-1">Manage your listings and tenant requests</p>
        </div>
        <Link to="/listings/create" className="btn-primary">+ New Listing</Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit mb-6">
        {['listings', 'interests'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`relative px-5 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
              tab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}>
            {t}
            {t === 'interests' && pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-600 text-white text-xs rounded-full flex items-center justify-center">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="text-4xl animate-pulse">⏳</div></div>
      ) : (
        <>
          {tab === 'listings' && (
            <div className="space-y-3">
              {listings.length === 0 ? (
                <div className="card p-12 text-center">
                  <div className="text-5xl mb-4">🏚️</div>
                  <p className="text-slate-500">No listings yet.</p>
                  <Link to="/listings/create" className="btn-primary mt-4">Create your first listing</Link>
                </div>
              ) : listings.map(l => (
                <div key={l._id} className="card p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">{l.title}</span>
                        {l.isFilled && <span className="badge bg-red-100 text-red-600">Filled</span>}
                      </div>
                      <p className="text-sm text-slate-500 mt-0.5">📍 {l.location} · £{l.rent}/mo</p>
                    </div>
                    <div className="flex gap-2 flex-wrap justify-end">
                      <Link to={`/listings/${l._id}`} className="btn-secondary text-sm">View</Link>
                      <Link to={`/listings/${l._id}/edit`} className="btn-secondary text-sm">Edit</Link>
                      <button
                        onClick={() => toggleFilled(l._id, l.isFilled)}
                        className={`btn text-sm ${l.isFilled ? 'btn-success' : 'bg-amber-100 text-amber-700 hover:bg-amber-200'}`}>
                        {l.isFilled ? 'Re-open' : 'Mark Filled'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'interests' && (
            <div className="space-y-3">
              {interests.length === 0 ? (
                <div className="card p-12 text-center">
                  <div className="text-5xl mb-4">📬</div>
                  <p className="text-slate-500">No interest requests yet.</p>
                </div>
              ) : interests.map(i => (
                <div key={i._id} className="card p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {i.tenant?.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{i.tenant?.name}</p>
                          <p className="text-xs text-slate-400">{i.tenant?.email}</p>
                        </div>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">🏠 {i.listing?.title}</p>
                      {i.tenant?.tenantProfile && (
                        <p className="text-xs text-slate-400 mt-1">
                          💷 £{i.tenant.tenantProfile.budgetMin}–£{i.tenant.tenantProfile.budgetMax} · 📍 {i.tenant.tenantProfile.preferredLocation}
                        </p>
                      )}
                    </div>

                    {i.compatibilityScore != null && (
                      <div className="text-center">
                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-lg ${
                          i.compatibilityScore >= 80 ? 'bg-gradient-to-br from-emerald-500 to-teal-500'
                          : i.compatibilityScore >= 55 ? 'bg-gradient-to-br from-amber-500 to-orange-500'
                          : 'bg-gradient-to-br from-slate-400 to-slate-500'
                        }`}>
                          {i.compatibilityScore}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">match</div>
                      </div>
                    )}

                    <div className="flex flex-col items-end gap-2">
                      <span className={`badge ${statusConfig[i.status].color}`}>{statusConfig[i.status].label}</span>
                      {i.status === 'pending' && (
                        <div className="flex gap-2">
                          <button className="btn-success text-sm" onClick={() => respond(i._id, 'accepted')}>Accept</button>
                          <button className="btn-danger text-sm" onClick={() => respond(i._id, 'declined')}>Decline</button>
                        </div>
                      )}
                      {i.status === 'accepted' && (
                        <button className="btn-primary text-sm" onClick={() => navigate(`/chat/${i._id}`)}>💬 Chat</button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
