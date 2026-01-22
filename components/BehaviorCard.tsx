
import React from 'react';
import { SystemResponse, BehaviorMode } from '../types';

interface Props {
  response: SystemResponse;
}

const BehaviorCard: React.FC<Props> = ({ response }) => {
  const getModeStyles = () => {
    switch (response.mode) {
      case BehaviorMode.REFLECTIVE:
        return {
          icon: '🪞',
          title: 'Reflective Mode',
          desc: response.suggestions.length === 0 
            ? 'First occurrence of this pattern. Reflect on the situation.' 
            : 'New or infrequent experience. Exploring triggers.',
          bg: 'bg-blue-50',
          border: 'border-blue-100',
          accent: 'text-blue-600',
          pill: 'bg-blue-600 text-white'
        };
      case BehaviorMode.GUIDED:
        return {
          icon: '🧭',
          title: 'Guided Mode',
          desc: 'Pattern emerging. Providing soft interventions based on history.',
          bg: 'bg-orange-50',
          border: 'border-orange-100',
          accent: 'text-orange-600',
          pill: 'bg-orange-600 text-white'
        };
      case BehaviorMode.STRUCTURED:
        return {
          icon: '📋',
          title: 'Structured Mode',
          desc: 'Stable pattern detected. Switching to deterministic intervention plans.',
          bg: 'bg-indigo-50',
          border: 'border-indigo-100',
          accent: 'text-indigo-600',
          pill: 'bg-indigo-600 text-white'
        };
    }
  };

  const styles = getModeStyles();

  return (
    <div className={`rounded-2xl border ${styles.border} ${styles.bg} p-6 shadow-sm flex flex-col h-full transition-all`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{styles.icon}</span>
          <div>
            <h3 className={`font-bold ${styles.accent}`}>{styles.title}</h3>
            <p className="text-[10px] text-slate-500 uppercase tracking-wide font-semibold">Consolidated State</p>
          </div>
        </div>
        <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase ${styles.pill}`}>
          {response.mode}
        </span>
      </div>

      <p className="text-sm text-slate-700 mb-6 leading-relaxed">
        {styles.desc}
      </p>

      {response.suggestions.length > 0 && (
        <div className="space-y-3 flex-1">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            System Suggestions
          </p>
          <ul className="space-y-2">
            {response.suggestions.map((s, idx) => (
              <li key={idx} className="bg-white/60 p-3 rounded-xl border border-white text-sm text-slate-700 flex items-start gap-3 shadow-sm hover:translate-x-1 transition-transform cursor-default">
                <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${styles.accent.replace('text-', 'bg-')}`}></span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {response.suggestions.length === 0 && response.mode === BehaviorMode.REFLECTIVE && (
        <div className="bg-white/40 border border-slate-200 rounded-xl p-4 mt-auto">
          <p className="text-xs text-slate-500 italic">Advice is deferred until this pattern stabilizes (Strength &ge; 2.0).</p>
        </div>
      )}
    </div>
  );
};

export default BehaviorCard;
