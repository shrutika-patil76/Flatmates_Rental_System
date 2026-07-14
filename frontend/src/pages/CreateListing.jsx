import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function CreateListing() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', location: '', rent: '', availableFrom: '',
    roomType: 'single', furnishing: 'unfurnished', description: '',
  });
  const [photos, setPhotos] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm(p => ({ ...p, [key]: e.target.value }));

  const handlePhotos = (e) => {
    const files = Array.from(e.target.files).slice(0, 8);
    setPhotos(files);
    setPreviews(files.map(f => URL.createObjectURL(f)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      photos.forEach(f => fd.append('photos', f));
      const { data } = await api.post('/listings', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Listing published! 🎉');
      navigate(`/listings/${data.listing._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">List a Room 🏠</h1>
        <p className="text-slate-500 mt-1">Publish your room to start receiving compatible tenant matches</p>
      </div>

      <div className="card p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label">Listing Title</label>
            <input className="input" required value={form.title} onChange={set('title')}
              placeholder="e.g. Bright double room in Shoreditch" />
          </div>

          <div>
            <label className="label">📍 Location</label>
            <input className="input" required value={form.location} onChange={set('location')}
              placeholder="e.g. Shoreditch, East London" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">💷 Monthly Rent (£)</label>
              <input className="input" type="number" required min="1"
                value={form.rent} onChange={set('rent')} placeholder="1200" />
            </div>
            <div>
              <label className="label">📅 Available From</label>
              <input className="input" type="date" required
                value={form.availableFrom} onChange={set('availableFrom')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Room Type</label>
              <select className="input" value={form.roomType} onChange={set('roomType')}>
                <option value="single">Single</option>
                <option value="double">Double</option>
                <option value="studio">Studio</option>
                <option value="shared">Shared</option>
              </select>
            </div>
            <div>
              <label className="label">Furnishing</label>
              <select className="input" value={form.furnishing} onChange={set('furnishing')}>
                <option value="furnished">Furnished</option>
                <option value="unfurnished">Unfurnished</option>
                <option value="semi-furnished">Semi-furnished</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea className="input h-28 resize-none" value={form.description}
              onChange={set('description')}
              placeholder="Describe the room, nearby transport, house rules..." />
          </div>

          <div>
            <label className="label">📸 Photos (up to 8)</label>
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 hover:border-indigo-300 transition-colors">
              <input type="file" accept="image/*" multiple onChange={handlePhotos}
                className="w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
              {previews.length > 0 && (
                <div className="grid grid-cols-4 gap-2 mt-3">
                  {previews.map((p, i) => (
                    <img key={i} src={p} alt="" className="h-16 w-full object-cover rounded-lg" />
                  ))}
                </div>
              )}
            </div>
          </div>

          <button type="submit" className="btn-primary w-full py-3 text-base shadow-lg shadow-indigo-200" disabled={loading}>
            {loading ? 'Publishing...' : '🚀 Publish Listing'}
          </button>
        </form>
      </div>
    </div>
  );
}
