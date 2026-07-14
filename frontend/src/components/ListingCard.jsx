import React from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

export default function ListingCard({ listing }) {
  const score = listing.compatibilityScore;

  const scoreConfig = score >= 80
    ? { bg: 'bg-emerald-500', label: 'Great match', ring: 'ring-emerald-200' }
    : score >= 55
    ? { bg: 'bg-amber-500', label: 'Good match', ring: 'ring-amber-200' }
    : score != null
    ? { bg: 'bg-slate-400', label: 'Low match', ring: 'ring-slate-200' }
    : null;

  return (
    <div className="card-hover overflow-hidden group">
      {/* Photo */}
      <div className="relative h-48 overflow-hidden">
        {listing.photos?.[0] ? (
          <img src={listing.photos[0]} alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
            <span className="text-4xl">🏠</span>
          </div>
        )}

        {/* Score badge */}
        {scoreConfig && (
          <div className={`absolute top-3 right-3 ${scoreConfig.bg} ring-2 ${scoreConfig.ring} text-white text-xs font-bold px-2.5 py-1 rounded-full shadow`}>
            {score}% match
          </div>
        )}

        {listing.isFilled && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-red-500 text-white text-sm font-bold px-4 py-1.5 rounded-full">Filled</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-slate-900 truncate leading-snug">{listing.title}</h3>
        </div>

        <div className="flex items-center gap-1 text-slate-500 text-sm mb-3">
          <span>📍</span>
          <span className="truncate">{listing.location}</span>
        </div>

        <div className="flex items-center justify-between mb-3">
          <span className="text-xl font-bold text-indigo-600">£{listing.rent.toLocaleString()}
            <span className="text-sm font-normal text-slate-400">/mo</span>
          </span>
          <div className="flex gap-1.5">
            <span className="badge bg-slate-100 text-slate-600 capitalize">{listing.roomType}</span>
            <span className="badge bg-slate-100 text-slate-600 capitalize">{listing.furnishing.replace('-', ' ')}</span>
          </div>
        </div>

        <div className="text-xs text-slate-400 mb-3">
          📅 Available {format(new Date(listing.availableFrom), 'dd MMM yyyy')}
        </div>

        {listing.compatibilityExplanation && (
          <p className="text-xs text-slate-500 bg-slate-50 rounded-lg p-2.5 mb-3 line-clamp-2 italic border border-slate-100">
            "{listing.compatibilityExplanation}"
          </p>
        )}

        <Link to={`/listings/${listing._id}`}
          className="btn-primary w-full justify-center">
          View Details →
        </Link>
      </div>
    </div>
  );
}
