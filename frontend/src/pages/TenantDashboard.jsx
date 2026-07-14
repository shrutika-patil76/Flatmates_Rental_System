import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function TenantDashboard() {
  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/interests/tenant/list')
      .then(r => setInterests(r.data.interests))
      .catch(() => toast.error('Failed to load interests'))
      .finally(() => setLoading(false));
  }, []);

  const statusConfig = {
    pending: { color: 'bg-amber-100 text-amber-700', label: '⏳ Pending' },
    accepted: { color: 'bg-emerald-100 text-emerald-700', label: '✅ Accepted' },
    declined: { color: 'bg-red-100 text-red-600', label: '❌ Declined' },
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Interests 🔍</h1>
          <p className="text-slate-500 mt-1">Track all your room interest requests</p>
        </div>
        <Link to="/listings" className="btn-primary">Browse Rooms</Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-4xl animate-pulse">🔍</div>
        </div>
      ) : interests.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">🏠</div>
          <h3 className="text-lg font-semibold text-slate-700">No interests yet</h3>
          <p className="text-slate-400 mt-1 mb-6">Start browsing to find your perfect room</p>
          <Link to="/listings" className="btn-primary">Browse Rooms</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {interests.map(i => {
            const sc = statusConfig[i.status];
            return (
              <div key={i._id} className="card p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4">
                  {/* Photo */}
                  <div className="w-20 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100">
                    {i.listing.photos?.[0]
                      ? <img src={i.listing.photos[0]} alt="" className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-xl">🏠</div>
                    }
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <Link to={`/listings/${i.listing._id}`}
                      className="font-semibold text-slate-900 hover:text-indigo-600 transition-colors">
                      {i.listing.title}
                    </Link>
                    <p className="text-sm text-slate-500 mt-0.5">📍 {i.listing.location} · £{i.listing.rent}/mo</p>
                    {i.compatibilityExplanation && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1 italic">{i.compatibilityExplanation}</p>
                    )}
                    <p className="text-xs text-slate-400 mt-1">{format(new Date(i.createdAt), 'dd MMM yyyy')}</p>
                  </div>

                  {/* Score */}
                  {i.compatibilityScore != null && (
                    <div className="text-center flex-shrink-0 hidden sm:block">
                      <div className="text-2xl font-bold text-indigo-600">{i.compatibilityScore}</div>
                      <div className="text-xs text-slate-400">match</div>
                    </div>
                  )}

                  {/* Status + action */}
                  <div className="flex-shrink-0 text-right space-y-2">
                    <span className={`badge ${sc.color}`}>{sc.label}</span>
                    {i.status === 'accepted' && (
                      <div>
                        <button className="btn-primary text-sm"
                          onClick={() => navigate(`/chat/${i._id}`)}>
                          💬 Chat
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
