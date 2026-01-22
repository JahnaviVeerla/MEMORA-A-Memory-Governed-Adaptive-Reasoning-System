
import React from 'react';
import { ReasoningTrace } from '../types';

interface Props {
  trace: ReasoningTrace;
}

const ReasoningView: React.FC<Props> = ({ trace }) => {
  return (
    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 text-slate-100 flex flex-col h-full shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold uppercase tracking-widest text-indigo-400">Pattern-Gated Trace</h3>
        <span className="mono text-[10px] bg-slate-800 px-2 py-0.5 rounded border border-slate-700">Key: {trace.selected_pattern_key}</span>
      </div>

      <div className="space-y-6 flex-1">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-white/5 rounded-lg">
            <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Pattern Strength</p>
            <p className="mono text-lg text-indigo-300">{trace.pattern_strength.toFixed(1)}</p>
          </div>
          <div className="p-3 bg-white/5 rounded-lg">
            <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Last Seen</p>
            <p className="mono text-[11px] text-slate-300 mt-1">{new Date(trace.last_seen).toLocaleDateString()}</p>
          </div>
        </div>

        <div>
          <p className="text-[10px] text-slate-500 uppercase font-bold mb-2">Behavior Logic</p>
          <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-2">
             <p className="text-xs font-bold text-indigo-400">Mode: {trace.behavior_mode}</p>
             <p className="text-sm text-slate-300 leading-relaxed italic">
               "{trace.explanation}"
             </p>
          </div>
        </div>

        <div className="pt-4 mt-auto">
          <div className="flex items-center gap-2 text-[10px] text-slate-500">
             <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
             Deterministic State-Machine Logic Applied
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReasoningView;
