import React, { useState, useEffect } from 'react';
import api from '../services/api';
import ListingCard from '../components/ListingCard';
import toast from 'react-hot-toast';

export default function ListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ location: '', budgetMin: '', budgetMax: '' });
  const [total, setTotal] = useState(0);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.location) params.location = filters.location;
      if (filters.budgetMin) params.budgetMin = filters.budgetMin;
      if (filters.budgetMax) params.budgetMax = filters.budgetMax;
      const { data } = await api.get('/listings', { params });
      setListings(data.listings);
      setTotal(data.total);
    } catch {
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchListings(); }, []);

  const clearFilters = () => {
    setFilters({ location: '', budgetMin: '', budgetMax: '' });
    setTimeout(fetchListings, 0);
  };

  const hasFilters = filters.location || filters.budgetMin || filters.budgetMax;

  return (
    <div>
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Browse Rooms 🏠</h1>
        <p className="text-slate-500 mt-1">Find your perfect room with AI-powered compatibility matching</p>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-48">
            <label className="label text-xs">📍 Location</label>
            <input className="input" placeholder="e.g. London, Manchester..."
              value={filters.location}
              onChange={e => setFilters(p => ({ ...p, location: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && fetchListings()} />
          </div>
          <div className="w-36">
            <label className="label text-xs">💷 Min budget</label>
            <input className="input" placeholder="£500" type="number"
              value={filters.budgetMin}
              onChange={e => setFilters(p => ({ ...p, budgetMin: e.target.value }))} />
          </div>
          <div className="w-36">
            <label className="label text-xs">💷 Max budget</label>
            <input className="input" placeholder="£2000" type="number"
              value={filters.budgetMax}
              onChange={e => setFilters(p => ({ ...p, budgetMax: e.target.value }))} />
          </div>
          <button className="btn-primary" onClick={fetchListings}>Search</button>
          {hasFilters && (
            <button className="btn-secondary" onClick={clearFilters}>Clear</button>
          )}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="text-4xl mb-4 animate-pulse">🔍</div>
            <p className="text-slate-400">Loading listings...</p>
          </div>
        </div>
      ) : listings.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🏚️</div>
          <h3 className="text-lg font-semibold text-slate-700">No rooms found</h3>
          <p className="text-slate-400 mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-slate-500">
              <span className="font-semibold text-slate-700">{total}</span> rooms found
              {hasFilters && <span className="text-indigo-600 ml-1">— filtered</span>}
            </p>
            <p className="text-xs text-slate-400">Sorted by compatibility score</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map(l => <ListingCard key={l._id} listing={l} />)}
          </div>
        </>
      )}
    </div>
  );
}
