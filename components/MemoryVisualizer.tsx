
import React from 'react';
import { MemoryPoint } from '../types';

interface Props {
  memories: MemoryPoint[];
}

const MemoryVisualizer: React.FC<Props> = ({ memories }) => {
  if (memories.length === 0) {
    return (
      <div className="bg-white border-2 border-dashed border-slate-200 rounded-xl p-12 text-center text-slate-400">
        No memories stored in vector space yet. 
        Start by entering your first experience.
      </div>
    );
  }

  // Sort by timestamp to show most recent memories first
  // Fix: Replaced non-existent 'strength' property with 'timestamp' comparison
  const sorted = [...memories].sort((a, b) => 
    new Date(b.payload.timestamp).getTime() - new Date(a.payload.timestamp).getTime()
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {sorted.map(m => {
        // Fix: Removed 'calculateDecay' and 'isStable' logic which required MemoryPattern properties
        // instead of the MemoryPayload properties actually present on individual memories.

        return (
          <div key={m.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow group">
            <div className="flex justify-between items-start mb-3">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ${
                m.payload.emotion === 'anxious' ? 'bg-red-50 text-red-600' :
                m.payload.emotion === 'confused' ? 'bg-orange-50 text-orange-600' :
                m.payload.emotion === 'overwhelmed' ? 'bg-purple-50 text-purple-600' :
                'bg-slate-100 text-slate-600'
              }`}>
                {m.payload.emotion}
              </span>
            </div>
            
            <p className="text-sm text-slate-700 line-clamp-2 mb-4 italic leading-relaxed">
              "{m.payload.text}"
            </p>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] text-slate-400">
                 {/* Fix: Replaced 'last_reinforced' with 'timestamp' */}
                 <span>Recorded: {new Date(m.payload.timestamp).toLocaleDateString()}</span>
                 <span>Topic: {m.payload.topic}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MemoryVisualizer;
