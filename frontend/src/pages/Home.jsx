import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero */}
      <div className="relative text-center py-24 px-4 overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-violet-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 translate-x-1/2 -translate-y-1/2 pointer-events-none" />

        <div className="relative">
          <span className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6 border border-indigo-100">
            🤖 AI-Powered Matching
          </span>
          <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 mb-5 leading-tight">
            Find Your Perfect Room<br />
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              with Smart Matching
            </span>
          </h1>
          <p className="text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">
            Our AI computes a compatibility score between your preferences and every listing —
            so you always know which rooms are the best fit before reaching out.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/listings" className="btn-primary px-8 py-3 text-base shadow-lg shadow-indigo-200">
              🔍 Browse Rooms
            </Link>
            {!user && (
              <Link to="/register" className="btn-secondary px-8 py-3 text-base">
                Create Free Account
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-4xl mx-auto px-4 mb-16">
        <div className="grid grid-cols-3 gap-4">
          {[
            { value: 'AI Scored', label: 'Every listing match' },
            { value: 'Real-time', label: 'Chat with owners' },
            { value: 'Instant', label: 'Email notifications' },
          ].map(s => (
            <div key={s.label} className="text-center py-6 px-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div className="text-2xl font-bold text-indigo-600">{s.value}</div>
              <div className="text-sm text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto px-4 pb-20">
        <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">
          Everything you need to find your next home
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              emoji: '🏠',
              title: 'Quality Listings',
              desc: 'Verified rooms with photos, pricing, availability, and all the details you need.',
              color: 'from-blue-50 to-indigo-50',
              border: 'border-blue-100',
            },
            {
              emoji: '🤖',
              title: 'AI Compatibility',
              desc: 'GPT-powered scores explain exactly why a room is a good or poor match for you.',
              color: 'from-violet-50 to-purple-50',
              border: 'border-violet-100',
            },
            {
              emoji: '💬',
              title: 'Real-time Chat',
              desc: 'Message owners directly once they accept your interest — no third-party apps needed.',
              color: 'from-emerald-50 to-teal-50',
              border: 'border-emerald-100',
            },
          ].map(f => (
            <div key={f.title} className={`p-6 rounded-2xl bg-gradient-to-br ${f.color} border ${f.border}`}>
              <div className="text-4xl mb-4">{f.emoji}</div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* How it works */}
        <div className="mt-16 card p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: '1', emoji: '📝', title: 'Create profile', desc: 'Set your location, budget, and move-in date' },
              { step: '2', emoji: '🔍', title: 'Browse & score', desc: 'AI scores every listing against your preferences' },
              { step: '3', emoji: '❤️', title: 'Express interest', desc: 'Send interest to owners of your top matches' },
              { step: '4', emoji: '💬', title: 'Chat & move in', desc: 'Chat directly once the owner accepts' },
            ].map(s => (
              <div key={s.step} className="text-center">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-full flex items-center justify-center text-white font-bold text-sm mx-auto mb-3">
                  {s.step}
                </div>
                <div className="text-2xl mb-2">{s.emoji}</div>
                <div className="font-semibold text-slate-900 text-sm">{s.title}</div>
                <div className="text-slate-500 text-xs mt-1">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
