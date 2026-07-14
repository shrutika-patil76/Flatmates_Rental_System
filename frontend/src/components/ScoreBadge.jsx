import React from 'react';

export default function ScoreBadge({ score, explanation }) {
  if (score === null || score === undefined) return null;

  const isGreat = score >= 80;
  const isGood = score >= 55;

  const config = isGreat
    ? { gradient: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', label: 'Great Match 🎉' }
    : isGood
    ? { gradient: 'from-amber-500 to-orange-500', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', label: 'Good Match 👍' }
    : { gradient: 'from-slate-400 to-slate-500', bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-600', label: 'Low Match' };

  return (
    <div className={`${config.bg} border ${config.border} rounded-2xl p-5`}>
      <div className="flex items-center gap-4">
        {/* Score circle */}
        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${config.gradient} flex items-center justify-center shadow-sm flex-shrink-0`}>
          <span className="text-2xl font-extrabold text-white">{score}</span>
        </div>
        <div>
          <div className={`text-sm font-semibold ${config.text}`}>{config.label}</div>
          <div className="text-slate-900 font-bold">Compatibility Score</div>
          <div className="text-xs text-slate-500 mt-0.5">out of 100 — AI powered</div>
        </div>
      </div>
      {explanation && (
        <p className={`mt-4 text-sm ${config.text} leading-relaxed border-t ${config.border} pt-3`}>
          {explanation}
        </p>
      )}
    </div>
  );
}
