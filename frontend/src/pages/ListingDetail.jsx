import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ScoreBadge from '../components/ScoreBadge';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [interest, setInterest] = useState(null); // { _id, status }
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        // getListing already injects compatibilityScore for tenants (optional auth)
        const { data } = await api.get(`/listings/${id}`);
        setListing(data.listing);

        if (user?.role === 'tenant') {
          const { data: iData } = await api.get('/interests/tenant/list');
          const found = iData.interests.find(i => i.listing._id === id);
          if (found) setInterest({ _id: found._id, status: found.status });
        }
      } catch {
        toast.error('Failed to load listing');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, user]);

  const handleInterest = async () => {
    setSubmitting(true);
    try {
      const { data } = await api.post(`/interests/${id}`);
      toast.success('Interest expressed! Owner has been notified.');
      // Store the returned interest _id so "Open Chat" works immediately after acceptance
      setInterest({ _id: data.interest._id, status: data.interest.status });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to express interest');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-400">Loading...</div>;
  if (!listing) return <div className="text-center py-20">Listing not found</div>;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Photos */}
      {listing.photos?.length > 0 && (
        <div className="grid grid-cols-2 gap-2 mb-6">
          <img src={listing.photos[0]} alt={listing.title}
            className="col-span-2 w-full h-64 object-cover rounded-xl" />
          {listing.photos.slice(1, 3).map((p, i) => (
            <img key={i} src={p} alt="" className="w-full h-32 object-cover rounded-xl" />
          ))}
        </div>
      )}

      <div className="card p-6 mb-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{listing.title}</h1>
            <p className="text-gray-500 mt-1">{listing.location}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-indigo-600">£{listing.rent.toLocaleString()}/mo</div>
            {listing.isFilled && (
              <span className="text-red-500 text-sm font-medium">Filled</span>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <span className="bg-gray-100 px-3 py-1 rounded-full capitalize">{listing.roomType}</span>
          <span className="bg-gray-100 px-3 py-1 rounded-full capitalize">{listing.furnishing}</span>
          <span className="bg-gray-100 px-3 py-1 rounded-full">
            Available {format(new Date(listing.availableFrom), 'dd MMM yyyy')}
          </span>
        </div>

        {listing.description && (
          <p className="mt-4 text-gray-600">{listing.description}</p>
        )}

        <div className="mt-4 text-sm text-gray-500">
          Listed by <span className="font-medium">{listing.owner?.name}</span>
        </div>
      </div>

      {/* Score badge — directly from getListing response */}
      {user?.role === 'tenant' && listing.compatibilityScore != null && (
        <div className="mb-4">
          <ScoreBadge score={listing.compatibilityScore} explanation={listing.compatibilityExplanation} />
        </div>
      )}

      {/* Owner action buttons */}
      {user?.role === 'owner' && listing.owner?._id === user._id && (
        <div className="card p-4 flex gap-3">
          <button className="btn-secondary" onClick={() => navigate(`/listings/${id}/edit`)}>Edit Listing</button>
        </div>
      )}

      {/* Tenant interest action */}
      {user?.role === 'tenant' && !listing.isFilled && (
        <div className="card p-4">
          {interest ? (
            <div className="flex items-center justify-between">
              <span className={`font-semibold capitalize ${
                interest.status === 'accepted' ? 'text-green-600' :
                interest.status === 'declined' ? 'text-red-500' : 'text-yellow-600'
              }`}>
                Interest {interest.status}
              </span>
              {interest.status === 'accepted' && interest._id && (
                <button className="btn-primary" onClick={() => navigate(`/chat/${interest._id}`)}>
                  Open Chat
                </button>
              )}
            </div>
          ) : (
            <button className="btn-primary w-full" onClick={handleInterest} disabled={submitting}>
              {submitting ? 'Sending...' : 'Express Interest'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
