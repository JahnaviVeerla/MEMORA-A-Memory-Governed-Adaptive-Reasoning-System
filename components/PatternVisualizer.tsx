
import React from 'react';
import { MemoryPattern } from '../types';
import { calculateDecay } from '../services/memoryService';

interface Props {
  patterns: MemoryPattern[];
}

const PatternVisualizer: React.FC<Props> = ({ patterns }) => {
  if (patterns.length === 0) {
    return (
      <div className="bg-white border-2 border-dashed border-slate-200 rounded-xl p-12 text-center text-slate-400">
        No patterns consolidated in memory yet. 
        Patterns emerge after your first experience is processed.
      </div>
    );
  }

  // Sort by strength
  const sorted = [...patterns].sort((a, b) => b.strength - a.strength);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {sorted.map(p => {
        const effective = calculateDecay(p);
        const isStructured = effective >= 5;
        const isGuided = effective >= 2.5 && effective < 5;

        return (
          <div key={p.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            {/* Status bar */}
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${
              isStructured ? 'bg-indigo-600' : isGuided ? 'bg-orange-500' : 'bg-blue-400'
            }`}></div>

            <div className="flex justify-between items-start mb-3 pl-2">
              {/* Fix: Comparing EmotionBucket type members correctly ('stress', 'confusion' instead of 'anxious', 'confused') */}
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ${
                p.emotion === 'stress' ? 'bg-red-50 text-red-600' :
                p.emotion === 'confusion' ? 'bg-orange-50 text-orange-600' :
                p.emotion === 'overwhelmed' ? 'bg-purple-50 text-purple-600' :
                p.emotion === 'positive' ? 'bg-green-50 text-green-600' :
                'bg-slate-100 text-slate-600'
              }`}>
                {p.emotion}
              </span>
              <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                 {/* Fix: Replaced 'occurrences' with 'member_count' from MemoryPattern type */}
                 {p.member_count} {p.member_count === 1 ? 'Event' : 'Events'}
              </div>
            </div>
            
            <h4 className="text-sm font-bold text-slate-800 mb-1 pl-2 line-clamp-1">
              {p.label}
            </h4>
            <p className="text-[11px] text-slate-500 pl-2 mb-4">Topic: {p.topic}</p>

            <div className="space-y-2 pl-2">
              <div className="flex justify-between text-[10px] text-slate-500 uppercase tracking-tighter">
                <span>Pattern Stability</span>
                <span className="font-bold text-indigo-600">{effective.toFixed(1)}</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 rounded-full ${
                    isStructured ? 'bg-indigo-600' : isGuided ? 'bg-orange-500' : 'bg-blue-400'
                  }`} 
                  style={{ width: `${Math.min(effective * 15, 100)}%` }}
                ></div>
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400">
                 {/* Fix: Replaced 'last_reinforced' with 'last_seen' from MemoryPattern type */}
                 <span>Active since: {new Date(p.last_seen).toLocaleDateString()}</span>
                 <span className="font-bold">{isStructured ? 'STRUCTURED' : isGuided ? 'GUIDED' : 'REFLECTIVE'}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PatternVisualizer;
