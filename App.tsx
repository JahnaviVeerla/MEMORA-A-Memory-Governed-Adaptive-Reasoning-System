
import React, { useState, useEffect } from 'react';
import { MemoryPattern, SystemResponse, BehaviorMode } from './types';
import { parseCognitiveFeatures } from './services/geminiService';
import { processExperience, getAllPatterns } from './services/memoryService';
import PatternVisualizer from './components/PatternVisualizer';
import ReasoningView from './components/ReasoningView';
import BehaviorCard from './components/BehaviorCard';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [response, setResponse] = useState<SystemResponse | null>(null);
  const [patterns, setPatterns] = useState<MemoryPattern[]>([]);

  useEffect(() => {
    setPatterns(getAllPatterns());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isProcessing) return;

    setIsProcessing(true);
    try {
      // Step 1: Cognitive Extraction
      const features = await parseCognitiveFeatures(inputText);
      
      // Step 2: Memory Consolidation & Behavior Control
      const result = await processExperience(
        inputText,
        features.emotion,
        features.topic,
        features.vector,
        features.summary
      );

      setResponse(result);
      setPatterns(getAllPatterns());
      setInputText('');
    } catch (error) {
      console.error("Processing failed", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">M</div>
            <h1 className="text-xl font-bold tracking-tight">Memora <span className="text-slate-400 font-normal text-sm ml-2">v2.2 Normalization Layer</span></h1>
          </div>
          <div className="text-xs text-slate-500 uppercase tracking-widest font-semibold flex items-center gap-4">
             <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500"></div> Pattern Storage Active</span>
             <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Behavioral Controller</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Input Section */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
              Input Experience
            </h2>
            <form onSubmit={handleSubmit}>
              <textarea
                className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none text-slate-700 leading-relaxed"
                placeholder="Share what's happening. Similar themes (like work/anxiety) will be normalized and consolidated..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              ></textarea>
              <div className="mt-4 flex justify-between items-center">
                <p className="text-xs text-slate-400">Behavior evolves from Reflective → Guided → Structured based on consolidated patterns.</p>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className={`px-6 py-2.5 rounded-lg font-semibold text-white transition-all shadow-md ${isProcessing ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 active:scale-95'}`}
                >
                  {isProcessing ? 'Consolidating Domain...' : 'Submit to Memory'}
                </button>
              </div>
            </form>
          </section>

          {/* Reasoning & Behavior Output */}
          {response && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <BehaviorCard response={response} />
              <ReasoningView trace={response.reasoning} />
            </div>
          )}

          {/* Pattern Visualizer */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
               <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
               Consolidated Theme Patterns (Normalized)
            </h2>
            <PatternVisualizer patterns={patterns} />
          </section>
        </div>

        {/* Right Column: System Status */}
        <div className="lg:col-span-4 space-y-8">
          <aside className="bg-slate-900 text-slate-100 rounded-2xl p-6 shadow-xl sticky top-24 border border-slate-800">
            <h3 className="text-indigo-400 font-bold uppercase tracking-wider text-xs mb-4">Consolidation Engine</h3>
            <div className="space-y-6">
              <div className="p-3 bg-white/5 rounded-lg border border-white/10">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-slate-400">Normalized Domains Learned</span>
                  <span className="mono text-indigo-400 font-bold">{patterns.length}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1">
                   <div className="bg-indigo-500 h-1 rounded-full transition-all duration-1000" style={{ width: `${Math.min(patterns.length * 10, 100)}%` }}></div>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-400 flex items-center gap-2">
                  Abstraction Layer Logic
                </p>
                <ul className="text-[11px] space-y-2 text-slate-300 font-mono">
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-500">→</span>
                    <span>Gemini extracts core topic + emotion</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-500">→</span>
                    <span>Normalizer maps to stable domain buckets</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-500">→</span>
                    <span>Qdrant consolidates by key-value identity</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-500">→</span>
                    <span>Recency-weighted Strength Evolution</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-white/10">
                 <p className="text-[10px] leading-relaxed text-slate-500">
                   Memora v2.2 uses Domain Normalization. Multiple distinct inputs like "nervous for math" and "anxious for study" are mapped to the same "Education-Stress" pattern for deeper learning.
                 </p>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default App;
