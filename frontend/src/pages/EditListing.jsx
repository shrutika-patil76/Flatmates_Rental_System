import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/listings/${id}`).then(({ data }) => {
      const l = data.listing;
      setForm({
        title: l.title, location: l.location, rent: l.rent,
        availableFrom: l.availableFrom?.slice(0, 10),
        roomType: l.roomType, furnishing: l.furnishing,
        description: l.description || '', isFilled: l.isFilled,
      });
    });
  }, [id]);

  const set = (key) => (e) => setForm(p => ({ ...p, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.patch(`/listings/${id}`, form);
      toast.success('Listing updated!');
      navigate(`/listings/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  if (!form) return <div className="text-center py-20 text-gray-400">Loading...</div>;

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Listing</h1>
      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input className="input" required value={form.title} onChange={set('title')} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Location</label>
            <input className="input" required value={form.location} onChange={set('location')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Rent (£/mo)</label>
              <input className="input" type="number" required value={form.rent} onChange={set('rent')} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Available From</label>
              <input className="input" type="date" required value={form.availableFrom} onChange={set('availableFrom')} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Room Type</label>
              <select className="input" value={form.roomType} onChange={set('roomType')}>
                <option value="single">Single</option>
                <option value="double">Double</option>
                <option value="studio">Studio</option>
                <option value="shared">Shared</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Furnishing</label>
              <select className="input" value={form.furnishing} onChange={set('furnishing')}>
                <option value="furnished">Furnished</option>
                <option value="unfurnished">Unfurnished</option>
                <option value="semi-furnished">Semi-furnished</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea className="input h-24 resize-none" value={form.description} onChange={set('description')} />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="filled" checked={form.isFilled}
              onChange={e => setForm(p => ({ ...p, isFilled: e.target.checked }))} />
            <label htmlFor="filled" className="text-sm">Mark as filled (hides from search)</label>
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
